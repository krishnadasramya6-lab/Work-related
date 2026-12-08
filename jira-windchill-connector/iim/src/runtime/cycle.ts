import { createHash } from 'node:crypto';
import type { PlanningConfig } from '../config/load.js';
import { normalizeWindchillEntity } from '../connectors/windchill/normalize.js';
import { planTasksFromChangeTasks } from '../connectors/windchill/tasks.js';
import { decide } from '../core/mapping.js';
import { planFields } from '../core/planning.js';
import { NEW_RECORD, planActions, type Action, type Desired, type ExistingRecord, type ManagedBlock } from '../core/sync.js';
import type { FlowConfig } from '../core/types.js';
import type { Store } from './store.js';

type Row = Record<string, unknown>;

export type CycleDeps = {
  source: { listChanges(): Promise<Row[]>; tasksOf(change: Row): Promise<Row[] | undefined> };
  target: { find(tracking: string): Promise<string | null>; read(id: string, fields: string[]): Promise<ExistingRecord>; apply(action: Action): Promise<string>; checkFields(fields: string[]): Promise<void> };
  store: Store;
};

export type CycleSettings = { flow: FlowConfig; planning?: PlanningConfig; trackingField: string; dryRun: boolean };

export type ChangeResult = {
  source: string;
  record?: string;
  outcome: 'in step' | 'done' | 'planned' | 'held' | 'failed';
  actions: Action[];
  notes: string[];
};

const fingerprint = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16);

// One look at the source: for each change, work out what the target record
// should be, compare with what is there, and do only what is missing.
export async function runCycle(deps: CycleDeps, settings: CycleSettings): Promise<ChangeResult[]> {
  const { source, target, store } = deps;
  const lines = settings.flow.managedBlock?.lines ?? [];
  const managed: ManagedBlock | undefined =
    settings.flow.managedBlock && lines.length >= 2
      ? { field: settings.flow.managedBlock.target, start: lines[0] as string, end: lines[lines.length - 1] as string }
      : undefined;
  const planningFields = settings.planning ? [...new Set(settings.planning.matches.flatMap((m) => Object.values(m.groups).flat()))] : [];
  const results: ChangeResult[] = [];

  // The same hold or failure is written to the history once, not on every look.
  const recordOnce = (sourceId: string, kind: string, data: unknown) => {
    const mark = `${kind}:${fingerprint(data)}`;
    if (store.linkOf(`last:${sourceId}`) === mark) return;
    store.remember(`last:${sourceId}`, mark);
    if (!settings.dryRun) store.record(kind, data);
  };

  for (const row of await source.listChanges()) {
    const number = String(row['Number'] ?? '?');
    const result: ChangeResult = { source: number, outcome: 'in step', actions: [], notes: [] };
    results.push(result);
    try {
      const entity = normalizeWindchillEntity(row);
      const decision = decide(entity, settings.flow);
      if (decision.outcome === 'held') {
        result.outcome = 'held';
        result.notes.push(`${decision.reason}: ${decision.message}`);
        recordOnce(entity.externalId, 'held', { source: number, reason: decision.reason, message: decision.message });
        continue;
      }

      let id = store.linkOf(entity.externalId);
      if (!id) {
        const found = await target.find(decision.target.fields[settings.trackingField] ?? number);
        if (found) {
          id = found;
          result.notes.push(`Found the existing record ${found} by its tracking number; no second record was made.`);
          if (!settings.dryRun) {
            store.remember(entity.externalId, found);
            store.record('relinked', { source: number, record: found });
          }
        }
      }
      result.record = id;
      const existing = id ? await target.read(id, [...Object.keys(decision.target.fields), ...planningFields]) : null;

      const desired: Desired = { type: decision.target.type, status: decision.target.status, fields: decision.target.fields, flags: [] };
      const tasks = settings.planning ? await source.tasksOf(row) : undefined;
      if (settings.planning && tasks !== undefined) {
        const plan = planFields(planTasksFromChangeTasks(tasks, settings.planning.source.attributes), existing?.fields ?? {}, [], settings.planning);
        if (plan.outcome === 'held') {
          for (const reason of plan.reasons) result.notes.push(`Planning boxes held, ${reason.reason}: ${reason.message}`);
          recordOnce(`${entity.externalId}#planning`, 'held', { source: number, reasons: plan.reasons });
        } else {
          desired.flags = plan.toSet.map(({ field, value }) => ({ field, value }));
          for (const left of plan.leftAlone) result.notes.push(`Left alone, already answered "${left.current}": ${left.field}`);
        }
      }

      result.actions = planActions(desired, existing, managed);
      if (result.actions.length === 0) continue;
      await target.checkFields([...new Set(result.actions.flatMap((a) => ('fields' in a ? Object.keys(a.fields) : [])))]);
      if (settings.dryRun) {
        result.outcome = 'planned';
        continue;
      }
      for (const action of result.actions) {
        const real = action.kind !== 'create' && action.id === NEW_RECORD ? { ...action, id: id as string } : action;
        id = await target.apply(real);
        if (action.kind === 'create') store.remember(entity.externalId, id);
        result.record = id;
        store.record('done', { source: number, record: id, action: real });
      }
      result.outcome = 'done';
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      result.outcome = 'failed';
      result.notes.push(message);
      recordOnce(String(row['ID'] ?? number), 'failed', { source: number, message });
    }
  }
  return results;
}
