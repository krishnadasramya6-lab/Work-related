import type { TargetRecord } from '../../core/types.js';

const STANDARD_FIELDS = new Set(['summary', 'description', 'priority', 'duedate']);

export type JiraIssuePreview = {
  issueType: string;
  moveToStatus?: string;
  standardFields: Record<string, string>;
  customFields: Record<string, string>;
};

export function toJiraIssuePreview(target: TargetRecord): JiraIssuePreview {
  const standardFields: Record<string, string> = {};
  const customFields: Record<string, string> = {};
  for (const [name, value] of Object.entries(target.fields)) {
    (STANDARD_FIELDS.has(name) ? standardFields : customFields)[name] = value;
  }
  return { issueType: target.type, moveToStatus: target.status, standardFields, customFields };
}
