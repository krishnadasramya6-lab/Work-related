import { join } from 'node:path';
import { loadRoutingConfig } from './config/load.js';
import { startItemsFromChange, windchillStructureSource } from './connectors/windchill/structure.js';
import { routeChange } from './core/routing.js';
import { document, exampleProduct } from '../practice/pretend-windchill.js';

const config = loadRoutingConfig(join(import.meta.dirname, '..', 'config/flows/change-to-assembly-epics.yaml'));
const w = exampleProduct();
const affected = [w.affected(900110), w.affected(900120), w.affected(900130), document('MFG-0001', 'Assembly instruction')];
const items = startItemsFromChange({ AffectedObjects: affected }, config.source.walkPrefixes);

console.log('GOING IN: change request 00013 "Testing Change Request" (pretend product structure), affecting');
for (const item of items) console.log(`  - ${item.displayId} ${item.name}`);

for (const mode of ['nearest', 'all'] as const) {
  const decision = await routeChange(
    { displayId: '00013', name: 'Testing Change Request' },
    items,
    windchillStructureSource(w, config.source.markerAttribute),
    { ...config, mode },
  );
  console.log(`\nCOMING OUT with mode "${mode}":`);
  if (decision.outcome === 'held') {
    for (const reason of decision.reasons) console.log(`  HELD FOR A PERSON (${reason.reason}): ${reason.message}`);
  } else {
    for (const target of decision.targets) {
      console.log(`  ${target.type} in Jira project ${target.container}: ${target.fields['summary']}`);
      console.log(`    ${String(target.fields['description']).split('\n').join('\n    ')}`);
    }
  }
  console.log(`  Not routed (listed, nothing hidden): ${decision.notRouted.map((i) => `${i.displayId} ${i.name}`).join('; ') || 'none'}`);
}
