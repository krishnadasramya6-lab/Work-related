import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadPlanningConfig, parsePlanningConfig, type PlanningConfig } from '../src/config/load.js';
import { startItemsFromChange, windchillStructureSource } from '../src/connectors/windchill/structure.js';
import { planTasksFromChangeTasks } from '../src/connectors/windchill/tasks.js';
import { planFields, type PlanningDecision } from '../src/core/planning.js';
import { findMarked } from '../src/core/routing.js';
import { exampleProduct } from '../practice/pretend-windchill.js';
import { exampleTasks, hlaTask, otherTask } from '../practice/pretend-change.js';

const root = join(import.meta.dirname, '..');
const configPath = join(root, 'config/flows/hla-tasks-to-planning-fields.yaml');
const config = loadPlanningConfig(configPath);
type Row = Record<string, unknown>;
type Current = Record<string, string | null>;

const DESIGN_U1 = '1.1 Do you wish to initiate a new Design Plan for U-System (4K White Configuration)?';
const DESIGN_U2 = '1.2 Do you wish to initiate a new Design Plan for U-System (4K NIR/ICG Configuration)?';
const VERIFY_U1 = '1.1 Do you wish to initiate a new Verification Plan for U-System (4K White Configuration)?';
const VERIFY_U2 = '1.2 Do you wish to initiate a new Verification Plan for U-System (4K NIR/ICG Configuration)?';
const DESIGN_T = '2.6 Do you wish to initiate a new Design Plan for Trolley?';
const VERIFY_T = '2.6 Do you wish to initiate a new Verification Plan for Trolley?';

function run(tasks: Row[], current: Current = {}, walked: { displayId: string; name: string }[] = [], cfg: PlanningConfig = config): PlanningDecision {
  return planFields(planTasksFromChangeTasks(tasks, cfg.source.attributes), current, walked, cfg);
}
function set(decision: PlanningDecision) {
  if (decision.outcome !== 'set') throw new Error(`Expected fields to set, but the change was held: ${decision.reasons.map((r) => r.message).join(' ')}`);
  return decision;
}
function held(decision: PlanningDecision) {
  if (decision.outcome !== 'held') throw new Error('Expected the change to be held, but fields were produced.');
  return decision;
}
const fields = (decision: PlanningDecision) => set(decision).toSet.map((f) => f.field);
function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sourceFiles(join(dir, e.name)) : e.name.endsWith('.ts') ? [join(dir, e.name)] : [],
  );
}

describe('Spec 003: set the planning Yes/No boxes from the HLA tasks', () => {
  it('C1 A task saying requirements are impacted sets the Step 4 boxes for its HLA', () => {
    expect(fields(run([hlaTask('1', 'T', 'TROLLEY', 'Yes', 'No')]))).toEqual([DESIGN_T]);
  });

  it('C2 A task saying verification is impacted sets the Step 5 boxes for its HLA', () => {
    expect(fields(run([hlaTask('1', 'T', 'TROLLEY', 'No', 'Yes')]))).toEqual([VERIFY_T]);
    expect(fields(run([hlaTask('1', 'T', 'TROLLEY', 'Yes', 'Yes')]))).toEqual([DESIGN_T, VERIFY_T]);
  });

  it('C3 A "No" answer, or no answer, leaves the boxes of that step alone', () => {
    expect(fields(run([hlaTask('1', 'T', 'TROLLEY', 'No', 'No')]))).toEqual([]);
    expect(fields(run([hlaTask('1', 'T', 'TROLLEY', null, null)]))).toEqual([]);
    expect(fields(run([hlaTask('1', 'T', 'TROLLEY', true, false)]))).toEqual([DESIGN_T]);
  });

  it('C4 An HLA matched to several boxes (U-System has two configurations) sets all of them', () => {
    expect(fields(run([hlaTask('1', 'U', 'U SYSTEM', 'Yes', 'Yes')]))).toEqual([DESIGN_U1, DESIGN_U2, VERIFY_U1, VERIFY_U2]);
    expect(fields(run([hlaTask('1', 'U', ' u system ', 'Yes', 'No')]))).toEqual([DESIGN_U1, DESIGN_U2]); // spacing and capitals do not matter
  });

  it('C5 Two tasks naming the same HLA give each box once', () => {
    const decision = set(run([hlaTask('1', 'A', 'TROLLEY', 'Yes', 'No'), hlaTask('2', 'B', 'TROLLEY', 'Yes', 'Yes')]));
    expect(decision.toSet.map((f) => f.field)).toEqual([DESIGN_T, VERIFY_T]);
    expect(decision.toSet[0]?.because).toEqual(['1', '2']);
  });

  it('C6 A box that already holds a person\'s Yes or No is not touched, and the result says so', () => {
    const decision = set(run([hlaTask('1', 'T', 'TROLLEY', 'Yes', 'Yes')], { [DESIGN_T]: 'No', [VERIFY_T]: 'Yes' }));
    expect(decision.toSet).toEqual([]);
    expect(decision.leftAlone.map((f) => `${f.field} = ${f.current}`)).toEqual([`${DESIGN_T} = No`, `${VERIFY_T} = Yes`]);
    // an unanswered box (shown as "None" in Jira) is free to set
    expect(fields(run([hlaTask('1', 'T', 'TROLLEY', 'Yes', 'No')], { [DESIGN_T]: null }))).toEqual([DESIGN_T]);
  });

  it('C7 No box is ever set to No, and none is emptied', () => {
    const tasks = [...exampleTasks(), hlaTask('3', 'X', 'TROLLEY', 'No', 'No'), hlaTask('4', 'Y', 'U SYSTEM', null, 'No')];
    for (const current of [{}, { [DESIGN_T]: 'No' }, { [VERIFY_U1]: 'Yes' }] as Current[]) {
      for (const entry of set(run(tasks, current)).toSet) expect(entry.value).toBe('Yes');
    }
  });

  it('C8 A task naming an HLA that is not in the matching table holds the whole change, naming the HLA', () => {
    const decision = held(run([hlaTask('1', 'T', 'TROLLEY', 'Yes', 'Yes'), hlaTask('2', 'C', 'CAMERA HEAD', 'Yes', 'Yes')]));
    expect(decision.reasons.map((r) => r.reason)).toEqual(['NO_MATCH']);
    expect(decision.reasons[0]?.message).toContain('CAMERA HEAD');
    expect('toSet' in decision).toBe(false);
  });

  it('C9 An HLA task with no HLA filled in holds the change', () => {
    const decision = held(run([hlaTask('7', 'Empty one', null, 'Yes', 'Yes')]));
    expect(decision.reasons.map((r) => r.reason)).toEqual(['NO_SUBJECT']);
    expect(decision.reasons[0]?.message).toContain('7');
  });

  it('C10 Tasks of another type are ignored and listed as "not used"', () => {
    const decision = set(run(exampleTasks()));
    expect(decision.notUsed.map((t) => t.displayId)).toEqual(['10088', '10089', '10090']);
    expect(fields(run([otherTask('1', 'Risk', 'Risk Change Task')]))).toEqual([]);
  });

  it('C11 A changed part inside a marked HLA that has no HLA task gives a warning naming that HLA', async () => {
    const w = exampleProduct();
    const source = windchillStructureSource(w, config.source.markerAttribute);
    const walk = (affected: Row[]) =>
      findMarked(startItemsFromChange({ AffectedObjects: affected }, config.source.walkPrefixes), source, config.walk);
    // Power Socket sits in the Power box assembly, which has no task
    const withGap = set(run(exampleTasks(), {}, await walk([w.affected(900110), w.affected(900130)])));
    expect(withGap.warnings).toHaveLength(1);
    expect(withGap.warnings[0]).toContain('Power box assembly');
    expect(withGap.toSet.some((f) => f.field.includes('Power'))).toBe(false);
    // parts inside the U-System, which has a task: no warning
    expect(set(run(exampleTasks(), {}, await walk([w.affected(900110), w.affected(900120)]))).warnings).toEqual([]);
  });

  it('C12 Processing twice gives identical results; once the boxes are set there is nothing left to do', () => {
    const first = run(exampleTasks());
    expect(run(exampleTasks())).toEqual(first);
    expect(JSON.stringify(run([...exampleTasks()].reverse()))).toBe(JSON.stringify(first));
    const after: Current = Object.fromEntries(set(first).toSet.map((f) => [f.field, f.value]));
    expect(set(run(exampleTasks(), after)).toSet).toEqual([]);
  });

  it('C13 Changing the matching table in settings changes the result without changing the software', () => {
    const changed = parsePlanningConfig(readFileSync(configPath, 'utf8').replace('subject: "TROLLEY"', 'subject: "ELM TROLLEY"'));
    expect(fields(run([hlaTask('1', 'T', 'ELM TROLLEY', 'Yes', 'No')], {}, [], changed))).toEqual([DESIGN_T]);
    expect(held(run([hlaTask('1', 'T', 'ELM TROLLEY', 'Yes', 'No')])).reasons[0]?.reason).toBe('NO_MATCH');
  });

  it('C14 Nothing can write to or delete from a real system, and the central part stays free of Windchill and Jira', () => {
    const forbidden = /\bfetch\s*\(|node:https?|node:net|XMLHttpRequest|writeFile|unlink|rmSync|\.delete\(/;
    for (const file of [...sourceFiles(join(root, 'src')), ...sourceFiles(join(root, 'practice'))]) {
      expect(forbidden.test(readFileSync(file, 'utf8')), file).toBe(false);
    }
    const core = readFileSync(join(root, 'src/core/planning.ts'), 'utf8');
    expect(/windchill|jira|xray|odata|irillic/i.test(core)).toBe(false);
    expect(/from '\.\.\/connectors/.test(core)).toBe(false);
  });

  it('The worked example: five tasks go in, four boxes to set come out, one is left alone', () => {
    const decision = set(run(exampleTasks(), { [DESIGN_U1]: 'Yes' }));
    expect(decision.toSet.map((f) => f.field)).toEqual([DESIGN_U2, DESIGN_T, VERIFY_U1, VERIFY_U2]);
    expect(decision.leftAlone.map((f) => f.field)).toEqual([DESIGN_U1]);
  });
});
