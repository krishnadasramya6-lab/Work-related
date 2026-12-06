import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadFlowConfig } from './config/load.js';
import { toJiraIssuePreview } from './connectors/jira/preview.js';
import { entitiesFromResponse, normalizeWindchillEntity } from './connectors/windchill/normalize.js';
import { decide } from './core/mapping.js';

const root = join(import.meta.dirname, '..');
const raw = entitiesFromResponse(JSON.parse(readFileSync(join(root, 'test/fixtures/change-requests-response.json'), 'utf8')))[0] as Record<string, any>;
const decision = decide(normalizeWindchillEntity(raw), loadFlowConfig(join(root, 'config/flows/change-request-to-change-record.yaml')));

console.log(`GOING IN: Windchill change request ${raw.Number} "${raw.Name}"`);
console.log(`  priority ${raw.RequestPriority.Display}, state ${raw.State.Display}, category ${raw.Category.Display}\n`);
if (decision.outcome === 'held') {
  console.log(`HELD FOR A PERSON (${decision.reason}): ${decision.message}`);
} else {
  const preview = toJiraIssuePreview(decision.target);
  console.log(`COMING OUT: a Jira ${preview.issueType}, to be moved to status "${preview.moveToStatus}"`);
  for (const [name, value] of Object.entries({ ...preview.standardFields, ...preview.customFields })) {
    console.log(`  ${name}: ${value.includes('\n') ? '\n    ' + value.split('\n').join('\n    ') : value}`);
  }
}
