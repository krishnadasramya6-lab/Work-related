// Works out which Yes/No planning fields on a change record should be set,
// from the planning tasks people created for the change.

export type PlanTask = {
  displayId: string;
  name: string;
  type: string;
  subject?: string;
  answers: Record<string, boolean | null>;
};

export type PlanningSettings = {
  taskType: string;
  value: string;
  drivers: { answer: string; group: string }[];
  matches: { subject: string; assembly?: string; groups: Record<string, string[]> }[];
};

export type PlanningHoldReason = 'NO_SUBJECT' | 'NO_MATCH';

export type PlanningDecision =
  | {
      outcome: 'set';
      toSet: { field: string; value: string; because: string[] }[];
      leftAlone: { field: string; current: string; because: string[] }[];
      notUsed: PlanTask[];
      warnings: string[];
    }
  | { outcome: 'held'; reasons: { reason: PlanningHoldReason; message: string }[]; notUsed: PlanTask[] };

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function planFields(
  tasks: PlanTask[],
  current: Record<string, string | null | undefined>,
  walked: { displayId: string; name: string }[],
  settings: PlanningSettings,
): PlanningDecision {
  const ordered = [...tasks].sort((a, b) => byText(a.displayId, b.displayId));
  const notUsed = ordered.filter((task) => task.type !== settings.taskType);
  const used = ordered.filter((task) => task.type === settings.taskType);

  const reasons: { reason: PlanningHoldReason; message: string }[] = [];
  const matched: { task: PlanTask; match: PlanningSettings['matches'][number] }[] = [];
  for (const task of used) {
    const subject = task.subject?.trim() ?? '';
    if (subject === '') {
      reasons.push({ reason: 'NO_SUBJECT', message: `Task ${task.displayId} "${task.name}" does not say which assembly it is for.` });
      continue;
    }
    const match = settings.matches.find((m) => same(m.subject, subject));
    if (!match) {
      reasons.push({ reason: 'NO_MATCH', message: `Task ${task.displayId} names "${subject}", which is not in the matching table. Nothing was guessed.` });
      continue;
    }
    matched.push({ task, match });
  }
  if (reasons.length > 0) return { outcome: 'held', reasons, notUsed };

  // Fields are collected in the order of the settings, so task order never matters.
  const because = new Map<string, string[]>();
  for (const driver of settings.drivers) {
    for (const entry of settings.matches) {
      for (const { task, match } of matched) {
        if (match !== entry || task.answers[driver.answer] !== true) continue;
        for (const field of entry.groups[driver.group] ?? []) {
          const list = because.get(field) ?? [];
          if (!list.includes(task.displayId)) list.push(task.displayId);
          because.set(field, list);
        }
      }
    }
  }

  const toSet: { field: string; value: string; because: string[] }[] = [];
  const leftAlone: { field: string; current: string; because: string[] }[] = [];
  for (const [field, tasksFor] of because) {
    const now = current[field];
    if (now !== null && now !== undefined && now.trim() !== '') leftAlone.push({ field, current: now, because: tasksFor });
    else toSet.push({ field, value: settings.value, because: tasksFor });
  }

  const covered = matched.map(({ match }) => match);
  const warnings = walked
    .filter((node) => !covered.some((m) => same(m.assembly ?? m.subject, node.displayId)))
    .sort((a, b) => byText(a.displayId, b.displayId))
    .map((node) => `A changed part sits inside ${node.displayId} ${node.name}, but no task was created for that assembly.`);

  return { outcome: 'set', toSet, leftAlone, notUsed, warnings };
}
