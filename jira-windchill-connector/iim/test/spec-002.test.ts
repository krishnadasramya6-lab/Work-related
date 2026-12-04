import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadRoutingConfig, type RoutingConfig } from '../src/config/load.js';
import { startItemsFromChange, windchillStructureSource, type PartReader } from '../src/connectors/windchill/structure.js';
import { routeChange, type RoutingDecision } from '../src/core/routing.js';
import { PretendWindchill, document, exampleProduct, type PretendPart } from '../practice/pretend-windchill.js';

const root = join(import.meta.dirname, '..');
const config = loadRoutingConfig(join(root, 'config/flows/change-to-assembly-epics.yaml'));
const change = { displayId: '00013', name: 'Testing Change Request' };

const TROLLEY = 900040, USYSTEM = 900064, POWERBOX = 900083, CHILD = 900110, WIRE = 900120, SOCKET = 900130;

function run(reader: PartReader, affected: Record<string, unknown>[], settings: Partial<RoutingConfig> = {}): Promise<RoutingDecision> {
  const cfg = { ...config, ...settings };
  return routeChange(
    change,
    startItemsFromChange({ AffectedObjects: affected }, cfg.source.walkPrefixes),
    windchillStructureSource(reader, cfg.source.markerAttribute),
    cfg,
  );
}
function routed(decision: RoutingDecision) {
  if (decision.outcome !== 'route') throw new Error(`Expected Epics, but the change was held: ${decision.reasons.map((r) => r.message).join(' ')}`);
  return decision;
}
function held(decision: RoutingDecision) {
  if (decision.outcome !== 'held') throw new Error('Expected the change to be held, but Epics were produced.');
  return decision;
}
const titles = (decision: RoutingDecision) => routed(decision).targets.map((t) => t.fields['summary']);
const key = (master: number) => `OR:wt.part.WTPartMaster:${master}`;
function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sourceFiles(join(dir, e.name)) : e.name.endsWith('.ts') ? [join(dir, e.name)] : [],
  );
}
// A straight line of parts: part 1 is used by part 2, which is used by part 3, and so on.
function chain(length: number, markedTop: boolean): PretendPart[] {
  return Array.from({ length }, (_, i): PretendPart => ({
    master: 910001 + i,
    number: `CHAIN-${i + 1}`,
    name: `Chain part ${i + 1}`,
    marked: markedTop && i === length - 1 ? true : undefined,
    uses: i === 0 ? [] : [910000 + i],
  }));
}

describe('Spec 002: one Epic per High Level Assembly', () => {
  it('B1 An affected part that is itself a High Level Assembly gets one Epic', async () => {
    const w = exampleProduct();
    expect(titles(await run(w, [w.affected(USYSTEM)]))).toEqual(['[00013] U-System']);
  });

  it('B2 An affected part inside a High Level Assembly gives one Epic for that assembly', async () => {
    const w = exampleProduct();
    const decision = routed(await run(w, [w.affected(SOCKET)]));
    expect(decision.targets).toHaveLength(1);
    expect(decision.targets[0]?.fields['summary']).toBe('[00013] Power box assembly');
    expect(decision.targets[0]?.container).toBe('HT');
    // several levels up
    const deep = new PretendWindchill(chain(4, true));
    const result = await run(deep, [deep.affected(910001)], { routes: [{ key: key(910004), container: 'EWI' }] });
    expect(titles(result)).toEqual(['[00013] Chain part 4']);
  });

  it('B3 Several affected parts inside the same assembly give one Epic that lists them all', async () => {
    const w = exampleProduct();
    const decision = routed(await run(w, [w.affected(CHILD), w.affected(WIRE)]));
    expect(decision.targets).toHaveLength(1);
    expect(decision.targets[0]?.fields['description']).toContain('TESTING CHILD PART 1');
    expect(decision.targets[0]?.fields['description']).toContain('WIRE');
  });

  it('B4 A parent returned once per revision and per view is counted once, and only the set view is used', async () => {
    const w = exampleProduct();
    const rows = await w.usedBy(w.idOf(CHILD));
    expect(rows.length).toBe(3); // the same parent three times: two revisions, two views
    const decision = routed(await run(w, [w.affected(CHILD)]));
    expect(decision.targets).toHaveLength(1);
    expect(decision.targets[0]?.fields['Assembly revisions']).toBe('1, 2');
    // a parent that uses the part only in another view is not followed
    const otherView: PartReader = {
      getPart: async (id) => ({ ID: id, ComIrillicHighLevelAssemblyPartBoolean: id.endsWith(':2') ? true : null }),
      usedBy: async (id) =>
        id.endsWith(':1')
          ? [{ ID: 'OR:wt.part.WTPart:2', MasterID: 'OR:wt.part.WTPartMaster:20', Number: 'P', Name: 'Parent', Revision: '1', View: 'Manufacturing' }]
          : [],
    };
    const item = { ID: 'OR:wt.part.WTPart:1', MasterID: 'OR:wt.part.WTPartMaster:10', Number: 'C', Name: 'Child', Revision: '1' };
    expect(held(await run(otherView, [item])).reasons[0]?.reason).toBe('NO_MARKED_ANCESTOR');
  });

  it('B5 In "nearest" mode the walk stops at the first High Level Assembly', async () => {
    const w = exampleProduct();
    expect(titles(await run(w, [w.affected(CHILD)], { mode: 'nearest' }))).toEqual(['[00013] U-System']);
  });

  it('B6 In "all" mode every High Level Assembly up to the top gets an Epic', async () => {
    const w = exampleProduct();
    expect(titles(await run(w, [w.affected(CHILD)], { mode: 'all' }))).toEqual(['[00013] ELM-Trolley-Assembly', '[00013] U-System']);
  });

  it('B7 A part whose marker is "no" or empty is not a High Level Assembly, and the walk goes on upward', async () => {
    const w = exampleProduct();
    expect(titles(await run(w, [w.affected(CHILD)]))).toEqual(['[00013] U-System']); // marker "no"
    expect(titles(await run(w, [w.affected(WIRE)]))).toEqual(['[00013] U-System']); // marker empty
  });

  it('B8 If no High Level Assembly is found, nothing is produced and the change is held with a clear reason', async () => {
    const w = new PretendWindchill(chain(3, false));
    const decision = held(await run(w, [w.affected(910001)]));
    expect(decision.reasons.map((r) => r.reason)).toEqual(['NO_MARKED_ANCESTOR']);
    expect(decision.reasons[0]?.message).toContain('CHAIN-1');
    expect('targets' in decision).toBe(false);
  });

  it('B9 If an assembly has no Jira project set, the whole change is held and the reason names the assembly', async () => {
    const w = exampleProduct();
    const routes = config.routes.filter((r) => r.key !== key(POWERBOX));
    const decision = held(await run(w, [w.affected(CHILD), w.affected(SOCKET)], { routes }));
    expect(decision.reasons.map((r) => r.reason)).toEqual(['NO_ROUTE']);
    expect(decision.reasons[0]?.message).toContain('Power box assembly');
    expect('targets' in decision).toBe(false);
  });

  it('B10 A product structure that loops back on itself still ends', async () => {
    const loop = new PretendWindchill([
      { master: 920001, number: 'LOOP-A', name: 'Loop A', uses: [920002] },
      { master: 920002, number: 'LOOP-B', name: 'Loop B', uses: [920001] },
    ]);
    expect(held(await run(loop, [loop.affected(920001)])).reasons[0]?.reason).toBe('NO_MARKED_ANCESTOR');
    expect(held(await run(loop, [loop.affected(920001)], { mode: 'all' })).reasons[0]?.reason).toBe('NO_MARKED_ANCESTOR');
  });

  it('B11 A path longer than the level limit is held, saying the limit was reached', async () => {
    const w = new PretendWindchill(chain(9, true));
    const routes = [{ key: key(910009), container: 'EWI' }];
    const decision = held(await run(w, [w.affected(910001)], { routes }));
    expect(decision.reasons.map((r) => r.reason)).toEqual(['LEVEL_LIMIT']);
    expect(decision.reasons[0]?.message).toContain('6 levels');
    // the same structure is fine once the limit allows it
    expect(titles(await run(w, [w.affected(910001)], { routes, maxLevels: 8 }))).toEqual(['[00013] Chain part 9']);
  });

  it('B12 The Epic carries the title, category, change number, assembly number and revision, and the affected parts', async () => {
    const w = exampleProduct();
    const target = routed(await run(w, [w.affected(CHILD, '2'), w.affected(WIRE)])).targets[0];
    expect(target?.type).toBe('Epic');
    expect(target?.container).toBe('EWI');
    expect(target?.fields).toEqual({
      summary: '[00013] U-System',
      'Epic Category': 'Change',
      'Windchill ID': '00013',
      Assembly: 'ELM001-B-0064',
      'Assembly revisions': '1, 2',
      description:
        'Affected parts in this assembly:\n- TESTING CHILD PART 1 Testing Child Part 1 (revision 2)\n- WIRE WIRE (revision 1)',
    });
  });

  it('B13 Documents and CAD files are not walked, and are listed as "not routed"', async () => {
    const w = exampleProduct();
    const before = w.calls;
    const onlyDocument = await run(w, [document('MFG-0001', 'Assembly instruction')]);
    expect(w.calls).toBe(before); // nothing was looked up for the document
    expect(routed(onlyDocument).targets).toEqual([]);
    const decision = routed(await run(w, [w.affected(CHILD), document('MFG-0001', 'Assembly instruction')]));
    expect(decision.targets).toHaveLength(1);
    expect(decision.notRouted.map((i) => i.displayId)).toEqual(['MFG-0001']);
  });

  it('B14 Processing the same change twice gives identical results, in the same order', async () => {
    const w = exampleProduct();
    const affected = [w.affected(SOCKET), w.affected(WIRE), w.affected(CHILD), document('MFG-0001', 'Assembly instruction')];
    const first = await run(w, affected, { mode: 'all' });
    const second = await run(w, affected, { mode: 'all' });
    const shuffled = await run(w, [...affected].reverse(), { mode: 'all' });
    expect(second).toEqual(first);
    expect(JSON.stringify(shuffled)).toBe(JSON.stringify(first));
  });

  it('B15 Nothing can write to or delete from a real system, and the central part stays free of Windchill and Jira', () => {
    const forbidden = /\bfetch\s*\(|node:https?|node:net|XMLHttpRequest|writeFile|unlink|rmSync|\.delete\(/;
    for (const file of [...sourceFiles(join(root, 'src')), ...sourceFiles(join(root, 'practice'))]) {
      expect(forbidden.test(readFileSync(file, 'utf8')), file).toBe(false);
    }
    const core = readFileSync(join(root, 'src/core/routing.ts'), 'utf8');
    expect(/windchill|jira|xray|odata|irillic/i.test(core)).toBe(false);
    expect(/from '\.\.\/connectors/.test(core)).toBe(false);
  });

  it('The worked example: three parts and a document go in, two Epics come out', async () => {
    const w = exampleProduct();
    const decision = routed(await run(w, [w.affected(CHILD), w.affected(WIRE), w.affected(SOCKET), document('MFG-0001', 'Assembly instruction')]));
    expect(decision.targets.map((t) => `${t.container}: ${t.fields['summary']}`)).toEqual([
      'EWI: [00013] U-System',
      'HT: [00013] Power box assembly',
    ]);
  });
});
