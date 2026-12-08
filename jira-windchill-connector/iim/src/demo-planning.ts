import { join } from 'node:path';
import { loadPlanningConfig } from './config/load.js';
import { startItemsFromChange, windchillStructureSource } from './connectors/windchill/structure.js';
import { planTasksFromChangeTasks } from './connectors/windchill/tasks.js';
import { planFields } from './core/planning.js';
import { findMarked } from './core/routing.js';
import { exampleTasks } from '../practice/pretend-change.js';
import { exampleProduct } from '../practice/pretend-windchill.js';

const config = loadPlanningConfig(join(import.meta.dirname, '..', 'config/flows/hla-tasks-to-planning-fields.yaml'));
const tasks = planTasksFromChangeTasks(exampleTasks(), config.source.attributes);
const w = exampleProduct();
const affected = [w.affected(900110), w.affected(900120), w.affected(900130)];
const walked = await findMarked(
  startItemsFromChange({ AffectedObjects: affected }, config.source.walkPrefixes),
  windchillStructureSource(w, config.source.markerAttribute),
  config.walk,
);
const alreadyInJira = { '1.1 Do you wish to initiate a new Design Plan for U-System (4K White Configuration)?': 'Yes' };

console.log('GOING IN: the change tasks of a change shaped like ECR-RND-00028 (pretend data)');
for (const task of tasks) {
  const answers = task.subject ? ` | HLA: ${task.subject} | requirements: ${yn(task.answers['requirements'])} | verification: ${yn(task.answers['verification'])}` : '';
  console.log(`  - ${task.displayId} ${task.type}${answers}`);
}
console.log('  Already answered by a person in Jira: Design Plan for U-System (4K White Configuration) = Yes');

const decision = planFields(tasks, alreadyInJira, walked, config);
console.log('\nCOMING OUT:');
if (decision.outcome === 'held') {
  for (const reason of decision.reasons) console.log(`  HELD FOR A PERSON (${reason.reason}): ${reason.message}`);
} else {
  console.log('  Boxes to set to Yes on the Jira change record:');
  for (const entry of decision.toSet) console.log(`    ${entry.field}   (from task ${entry.because.join(', ')})`);
  console.log('  Left alone, because a person already answered:');
  for (const entry of decision.leftAlone) console.log(`    ${entry.field} = ${entry.current}`);
  console.log(`  Tasks not used: ${decision.notUsed.map((t) => `${t.displayId} ${t.type}`).join('; ')}`);
  console.log('  Warnings:');
  for (const warning of decision.warnings) console.log(`    ${warning}`);
  if (decision.warnings.length === 0) console.log('    none');
}

function yn(value: boolean | null | undefined): string {
  return value === true ? 'Yes' : value === false ? 'No' : 'not answered';
}
