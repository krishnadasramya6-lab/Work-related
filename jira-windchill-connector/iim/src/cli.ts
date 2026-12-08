import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { parse } from 'yaml';
import { loadFlowConfig, loadPlanningConfig } from './config/load.js';
import { JiraClient } from './connectors/jira/client.js';
import { WindchillReader } from './connectors/windchill/client.js';
import { runCycle } from './runtime/cycle.js';
import { fileStore } from './runtime/store.js';
import { basicAuth, realTransport } from './runtime/transport.js';

// One look. Usage: npm run cycle -- [--send] [path to settings file]
const args = process.argv.slice(2);
const settingsPath = resolve(args.find((a) => !a.startsWith('--')) ?? join(import.meta.dirname, '..', 'config/release-1.yaml'));
const config = parse(readFileSync(settingsPath, 'utf8'));
const here = dirname(settingsPath);

function fromEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`The setting ${name} is missing on this server. Nothing was read and nothing was sent.`);
    process.exit(2);
  }
  return value;
}

const flow = loadFlowConfig(join(here, config.flows.changeRecord));
const planning = config.windchill.paths.tasks ? loadPlanningConfig(join(here, config.flows.planning)) : undefined;
const dryRun = !(args.includes('--send') && config.dryRun === false);

const results = await runCycle(
  {
    source: new WindchillReader(realTransport, fromEnv(config.windchill.baseUrlEnv), basicAuth(fromEnv(config.windchill.userEnv), fromEnv(config.windchill.secretEnv)), config.windchill.paths),
    target: new JiraClient(realTransport, fromEnv(config.jira.baseUrlEnv), basicAuth(fromEnv(config.jira.userEnv), fromEnv(config.jira.secretEnv)), {
      project: config.jira.project,
      type: flow.target.type,
      trackingField: config.jira.trackingField,
    }),
    store: fileStore(resolve(here, '..', config.dataDir)),
  },
  { flow, planning, trackingField: config.jira.trackingField, dryRun },
);

console.log(dryRun ? 'TRIAL RUN: nothing was sent to Jira.\n' : 'REAL RUN: changes were sent to Jira.\n');
for (const result of results) {
  console.log(`${result.source}  ->  ${result.record ?? '(no Jira record yet)'}   ${result.outcome.toUpperCase()}`);
  for (const action of result.actions) console.log(`    ${action.kind}${'to' in action ? ` to "${action.to}"` : ''}${'fields' in action ? `: ${Object.keys(action.fields).join('; ')}` : ''}`);
  for (const note of result.notes) console.log(`    note: ${note}`);
}
const attention = results.filter((r) => r.outcome === 'held' || r.outcome === 'failed');
console.log(attention.length === 0 ? '\nNEEDS A PERSON: nothing.' : `\nNEEDS A PERSON: ${attention.length}`);
for (const result of attention) console.log(`    ${result.source} (${result.outcome}): ${result.notes.join(' | ')}`);
const count = (outcome: string) => results.filter((r) => r.outcome === outcome).length;
console.log(`\n${results.length} changes looked at: ${count('in step')} in step, ${count('done')} done, ${count('planned')} planned, ${count('held')} held, ${count('failed')} failed.`);
process.exit(count('failed') > 0 ? 1 : 0);
