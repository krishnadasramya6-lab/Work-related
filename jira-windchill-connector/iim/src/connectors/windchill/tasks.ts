import type { PlanTask } from '../../core/planning.js';

type ODataEntity = Record<string, unknown>;

// The attribute names are settings; the real ones were read on 2026-12-07.
export type TaskAttributeNames = { subject: string; answers: Record<string, string> };

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

function yesNo(value: unknown): boolean | null {
  if (value === true || (typeof value === 'string' && /^yes$/i.test(value.trim()))) return true;
  if (value === false || (typeof value === 'string' && /^no$/i.test(value.trim()))) return false;
  return null;
}

export function planTasksFromChangeTasks(raw: ODataEntity[], names: TaskAttributeNames): PlanTask[] {
  return raw.map((task) => ({
    displayId: text(task['Number']),
    name: text(task['Name']),
    type: text(task['ObjectType']),
    subject: text(task[names.subject]) || undefined,
    answers: Object.fromEntries(Object.entries(names.answers).map(([answer, attribute]) => [answer, yesNo(task[attribute])])),
  }));
}
