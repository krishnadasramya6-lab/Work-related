import type { PlanTask } from '../../core/planning.js';

type ODataEntity = Record<string, unknown>;

// VERIFY: the internal names of these three attributes have only been seen by
// their labels on screen. They are settings so that the real names can be put in.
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
