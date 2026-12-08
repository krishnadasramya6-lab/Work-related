import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { safetyProblems } from './helpers/safety.js';
import { loadFlowConfig, loadPlanningConfig } from '../src/config/load.js';
import { JiraClient } from '../src/connectors/jira/client.js';
import { WindchillReader } from '../src/connectors/windchill/client.js';
import { entitiesFromResponse } from '../src/connectors/windchill/normalize.js';
import { verifyHistory } from '../src/core/history.js';
import { runCycle, type CycleSettings } from '../src/runtime/cycle.js';
import { fileStore, memoryStore, type Store } from '../src/runtime/store.js';
import { basicAuth } from '../src/runtime/transport.js';
import { hlaTask, otherTask } from '../practice/pretend-change.js';
import { PretendJiraServer, PretendWindchillServer } from '../practice/pretend-http.js';

const root = join(import.meta.dirname, '..');
const flow = loadFlowConfig(join(root, 'config/flows/change-request-to-change-record.yaml'));
const planning = loadPlanningConfig(join(root, 'config/flows/hla-tasks-to-planning-fields.yaml'));
const planningFields = planning.matches.flatMap((m) => Object.values(m.groups).flat());
const SECRET = 'TOKEN-THAT-MUST-NEVER-BE-WRITTEN-DOWN';
type Row = Record<string, any>;

const DESIGN_T = '2.6 Do you wish to initiate a new Design Plan for Trolley?';
const VERIFY_T = '2.6 Do you wish to initiate a new Verification Plan for Trolley?';
const DESIGN_U1 = '1.1 Do you wish to initiate a new Design Plan for U-System (4K White Configuration)?';

// Three real change requests from the test system, as the starting point.
function realChanges(): Row[] {
  const list = entitiesFromResponse(JSON.parse(readFileSync(join(root, 'test/fixtures/change-requests-list.json'), 'utf8')));
  return list.filter((r) => ['ECR-RND-00028', 'ECR-RND-00025', '00008'].includes(String(r['Number']))).map((r) => ({ ...r }));
}

function world(options: { dryRun?: boolean; store?: Store } = {}) {
  const changes = realChanges();
  const cr28 = changes.find((c) => c['Number'] === 'ECR-RND-00028') as Row;
  const windchill = new PretendWindchillServer(changes, {
    [cr28['ID']]: [hlaTask('10087', 'Trolley update for ECR 28', 'TROLLEY', 'Yes', 'No'), otherTask('10088', 'Risk Change Task', 'Risk Change Task')],
  });
  const jira = new PretendJiraServer(planningFields);
  const store = options.store ?? memoryStore(() => '2026-12-07T10:00:00.000Z');
  const deps = {
    source: new WindchillReader(windchill.transport, 'https://windchill.example/odata', basicAuth('reader', SECRET), {
      changes: 'ChangeMgmt/ChangeRequests',
      tasks: 'ChangeMgmt/ChangeTasks',
      changesOfNotice: "ChangeMgmt/ChangeNotices('{id}')/ProcessObjects",
    }),
    target: new JiraClient(jira.transport, 'https://jira.example', basicAuth('iim', SECRET), { project: 'ECR', type: flow.target.type, trackingField: 'QMS Tracking Number' }),
    store,
  };
  const settings: CycleSettings = { flow, planning, trackingField: 'QMS Tracking Number', dryRun: options.dryRun ?? false };
  const issue = (number: string) => [...jira.issues.values()].find((i) => i.fields[jira.idOf('QMS Tracking Number')] === number);
  const writes = () => jira.requests.filter((r) => r.method !== 'GET' && !r.url.endsWith('/search/jql')).length;
  return { windchill, jira, store, deps, settings, cr28, changes, issue, writes, run: () => runCycle(deps, settings) };
}

describe('Spec 004: one full look, from Windchill to Jira (Release 1)', () => {
  it('D1 A new change with no Jira record: the record is created, moved to its status, and its boxes are set', async () => {
    const w = world();
    const results = await w.run();
    const record = w.issue('ECR-RND-00028');
    expect(record?.type).toBe('High-Level Objective');
    expect(record?.fields['summary']).toBe(`ECR-RND-00028 - ${w.cr28['Name']}`);
    expect(record?.status).toBe(w.cr28['State'].Display);
    expect(record?.fields[w.jira.idOf(DESIGN_T)]).toEqual({ value: 'Yes' });
    expect(record?.fields[w.jira.idOf(VERIFY_T)]).toBeUndefined(); // the task said No to verification
    expect(results.find((r) => r.source === 'ECR-RND-00028')?.outcome).toBe('done');
    expect(w.issue('ECR-RND-00025')).toBeDefined();
  });

  it('D2 Looking again when nothing changed sends nothing to Jira', async () => {
    const w = world();
    await w.run();
    const before = w.writes();
    const again = await w.run();
    expect(w.writes()).toBe(before);
    expect(again.filter((r) => r.outcome === 'done')).toEqual([]);
    expect(w.jira.issues.size).toBe(2);
  });

  it('D3 When the Windchill state changes, the Jira status moves and the synced text shows the new state; nothing else changes', async () => {
    const w = world();
    await w.run();
    w.cr28['State'] = { Value: 'CANCELLED', Display: 'Canceled' };
    const result = (await w.run()).find((r) => r.source === 'ECR-RND-00028');
    expect(result?.actions.map((a) => a.kind)).toEqual(['update', 'move']);
    expect(Object.keys((result?.actions[0] as Row).fields)).toEqual(['description']);
    expect(w.issue('ECR-RND-00028')?.status).toBe('Canceled');
    expect(w.issue('ECR-RND-00028')?.fields['description']).toContain('State: Canceled');
  });

  it('D4 When the name changes, the title follows, and text a person wrote in the description is kept', async () => {
    const w = world();
    await w.run();
    const record = w.issue('ECR-RND-00028') as Row;
    record.fields['description'] = `My own notes, written in Jira.\n\n${record.fields['description']}\n\nMore notes below.`;
    w.cr28['Name'] = 'New changes, renamed';
    await w.run();
    expect(record.fields['summary']).toBe('ECR-RND-00028 - New changes, renamed');
    expect(record.fields['description']).toContain('My own notes, written in Jira.');
    expect(record.fields['description']).toContain('More notes below.');
    expect(record.fields['description']).toContain('Change request ECR-RND-00028: New changes, renamed');
    expect(record.fields['description'].match(/Synced from Windchill/g)).toHaveLength(1);
  });

  it('D5 A box a person already answered is never changed', async () => {
    const w = world();
    await w.run();
    const record = w.issue('ECR-RND-00028') as Row;
    record.fields[w.jira.idOf(DESIGN_T)] = { value: 'No' };
    w.windchill.tasks[w.cr28['ID']] = [hlaTask('10087', 'Trolley', 'TROLLEY', 'Yes', 'Yes')];
    const result = (await w.run()).find((r) => r.source === 'ECR-RND-00028');
    expect(record.fields[w.jira.idOf(DESIGN_T)]).toEqual({ value: 'No' });
    expect(record.fields[w.jira.idOf(VERIFY_T)]).toEqual({ value: 'Yes' });
    expect(result?.notes.join(' ')).toContain('Left alone');
  });

  it('D6 A new HLA task added later sets only the new boxes', async () => {
    const w = world();
    await w.run();
    w.windchill.tasks[w.cr28['ID']]?.push(hlaTask('10086', 'U system', 'U SYSTEM', 'Yes', 'No'));
    const result = (await w.run()).find((r) => r.source === 'ECR-RND-00028');
    expect(result?.actions).toHaveLength(1);
    expect(result?.actions[0]?.kind).toBe('setFlags');
    expect(Object.keys((result?.actions[0] as Row).fields)).toEqual([DESIGN_U1, DESIGN_U1.replace('1.1', '1.2').replace('White', 'NIR/ICG')]);
  });

  it('D7 A change that is held sends nothing to Jira, is written to the history once, and does not stop the others', async () => {
    const w = world();
    const first = await w.run();
    await w.run();
    expect(first.find((r) => r.source === '00008')?.outcome).toBe('held');
    expect(w.issue('00008')).toBeUndefined();
    expect(w.jira.issues.size).toBe(2);
    expect(w.store.history().filter((l) => l.kind === 'held')).toHaveLength(1);
    // a task naming an unknown assembly holds the boxes, but the record itself still follows Windchill
    w.windchill.tasks[w.cr28['ID']] = [hlaTask('10099', 'Camera', 'CAMERA HEAD', 'Yes', 'Yes')];
    const held = (await w.run()).find((r) => r.source === 'ECR-RND-00028');
    expect(held?.notes.join(' ')).toContain('CAMERA HEAD');
    expect(held?.actions.some((a) => a.kind === 'setFlags')).toBe(false);
  });

  it('D8 If the software forgets its links, it finds the Jira record by tracking number and makes no second one', async () => {
    const w = world();
    await w.run();
    const forgetful = world();
    forgetful.jira.issues = w.jira.issues;
    const results = await runCycle({ ...forgetful.deps, target: w.deps.target }, forgetful.settings);
    expect(w.jira.issues.size).toBe(2);
    expect(results.find((r) => r.source === 'ECR-RND-00028')?.notes.join(' ')).toContain('no second record');
    expect(forgetful.store.history().some((l) => l.kind === 'relinked')).toBe(true);
  });

  it('D9 A trial run shows what would be done and sends nothing', async () => {
    const w = world({ dryRun: true });
    const results = await w.run();
    expect(w.writes()).toBe(0);
    expect(w.jira.issues.size).toBe(0);
    expect(w.store.history()).toEqual([]);
    const planned = results.find((r) => r.source === 'ECR-RND-00028');
    expect(planned?.outcome).toBe('planned');
    expect(planned?.actions.map((a) => a.kind)).toEqual(['create', 'move', 'setFlags']);
  });

  it('D10 Everything done is written to a history that shows if it was altered', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'iim-'));
    const w = world({ store: fileStore(dir, () => '2026-12-07T10:00:00.000Z') });
    await w.run();
    const lines = fileStore(dir).history();
    expect(lines.filter((l) => l.kind === 'done').length).toBeGreaterThanOrEqual(5);
    expect(verifyHistory(lines)).toEqual({ ok: true });
    const altered = lines.map((l, i) => (i === 1 ? { ...l, data: { changed: true } } : l));
    expect(verifyHistory(altered)).toEqual({ ok: false, brokenAt: 2 });
    expect(verifyHistory(lines.filter((_, i) => i !== 1))).toEqual({ ok: false, brokenAt: 2 });
    // a new start picks up the links, so nothing is created twice
    const second = world({ store: fileStore(dir) });
    second.jira.issues = w.jira.issues;
    await runCycle({ ...second.deps, target: w.deps.target }, second.settings);
    expect(w.jira.issues.size).toBe(2);
  });

  it('D11 If Jira refuses one action, it is written down, the other changes still go through, and it is tried again next time', async () => {
    const w = world();
    w.jira.noDirectMoveTo.add(w.cr28['State'].Display);
    const first = await w.run();
    const failed = first.find((r) => r.source === 'ECR-RND-00028');
    expect(failed?.outcome).toBe('failed');
    expect(failed?.notes.join(' ')).toContain('A person must move it');
    expect(first.find((r) => r.source === 'ECR-RND-00025')?.outcome).toBe('done');
    expect(w.store.history().filter((l) => l.kind === 'failed')).toHaveLength(1);
    w.jira.noDirectMoveTo.clear();
    const second = (await w.run()).find((r) => r.source === 'ECR-RND-00028');
    expect(second?.outcome).toBe('done');
    expect(w.issue('ECR-RND-00028')?.status).toBe(w.cr28['State'].Display);
    expect(w.jira.issues.size).toBe(2);
  });

  it('D12 Windchill is only ever read; nothing can delete; the network has one door', async () => {
    const w = world();
    await w.run();
    expect(w.windchill.requests.length).toBeGreaterThan(0);
    expect(w.windchill.requests.every((r) => r.method === 'GET')).toBe(true);
    expect(w.jira.requests.every((r) => ['GET', 'POST', 'PUT'].includes(r.method))).toBe(true);
    expect(safetyProblems(root)).toEqual([]);
  });

  it('D13 The access keys never appear in the history or in any result', async () => {
    const w = world();
    w.jira.refuse = (r) => (r.method === 'PUT' ? { status: 403, json: { errorMessages: ['Forbidden'] } } : undefined);
    const results = await w.run();
    const everything = JSON.stringify([results, w.store.history()]);
    expect(everything).not.toContain(SECRET);
    expect(everything).not.toContain(Buffer.from(`iim:${SECRET}`).toString('base64'));
  });

  it('D14 If a Jira box no longer exists, or two boxes share a name, the software stops for that change and says which box', async () => {
    const gone = world();
    gone.jira.fields = gone.jira.fields.filter((f) => f.name !== DESIGN_T);
    const first = (await gone.run()).find((r) => r.source === 'ECR-RND-00028');
    expect(first?.outcome).toBe('failed');
    expect(first?.notes.join(' ')).toContain(`no field named "${DESIGN_T}"`);
    expect(gone.issue('ECR-RND-00028')).toBeUndefined(); // nothing half-done

    const twice = world();
    twice.jira.fields.push({ id: 'customfield_99999', name: 'QMS Tracking Number', schema: { type: 'string' } });
    const second = await twice.run();
    expect(second.find((r) => r.source === 'ECR-RND-00028')?.notes.join(' ')).toContain('more than one field named "QMS Tracking Number"');
    expect(twice.writes()).toBe(0);
  });
});
