import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadFlowConfig, parseFlowConfig } from '../src/config/load.js';
import { toJiraIssuePreview } from '../src/connectors/jira/preview.js';
import { entitiesFromResponse, normalizeWindchillEntity } from '../src/connectors/windchill/normalize.js';
import { decide } from '../src/core/mapping.js';
import type { Decision } from '../src/core/types.js';

const root = join(import.meta.dirname, '..');
const configPath = join(root, 'config/flows/change-request-to-change-record.yaml');
const config = loadFlowConfig(configPath);
const raw = (): Record<string, unknown> => {
  const response = JSON.parse(readFileSync(join(root, 'test/fixtures/change-requests-response.json'), 'utf8'));
  const first = entitiesFromResponse(response)[0];
  if (!first) throw new Error('Fixture has no record.');
  return first;
};

function run(change: Record<string, unknown> = {}, cfg = config): Decision {
  return decide(normalizeWindchillEntity({ ...raw(), ...change }), cfg);
}
function created(decision: Decision) {
  if (decision.outcome !== 'create') throw new Error(`Expected a change record, but it was held: ${decision.message}`);
  return decision.target;
}
function held(decision: Decision) {
  if (decision.outcome !== 'held') throw new Error('Expected the record to be held, but a change record was produced.');
  return decision;
}
function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sourceFiles(join(dir, e.name)) : e.name.endsWith('.ts') ? [join(dir, e.name)] : [],
  );
}

describe('Spec 001 (revision 2): change request to Jira change record', () => {
  it('R1 A change request becomes a High-Level Objective, not an Epic', () => {
    expect(created(run()).type).toBe('High-Level Objective');
  });

  it('R2 The title is "number - name", as people write it in Jira today', () => {
    expect(created(run()).fields['summary']).toBe('00006 - demo CR');
    expect(created(run({ Number: 'ECR-RND-00028', Name: 'New changes' })).fields['summary']).toBe('ECR-RND-00028 - New changes');
  });

  it('R5 "QMS Tracking Number" holds the Windchill number (replaces A2)', () => {
    const target = created(run());
    expect(target.fields['QMS Tracking Number']).toBe('00006');
    expect(target.fields['description']).toContain('Windchill ID: OR:wt.change2.WTChangeRequest2:2122362');
  });

  it('R6 Values with no confirmed box in Jira are kept in the description, not sent as fields (replaces A3, A9)', () => {
    const target = created(run());
    for (const name of ['Windchill ID', 'Windchill OID', 'Epic Category', 'Change Category', 'Complexity', 'Department']) {
      expect(name in target.fields, name).toBe(false);
    }
    expect(target.fields['description']).toContain('Category: Cost Reduction');
    expect(target.fields['description']).toContain('Complexity: Fast Track');
    expect(target.fields['description']).not.toContain('Department:');
    expect(created(run({ ComIrillicDepartment: 'R&D' })).fields['description']).toContain('Department: R&D');
  });

  it('R7 "Project Name" and "Model Number" are left empty; nothing is guessed', () => {
    const target = created(run());
    expect('Project Name' in target.fields).toBe(false);
    expect('Model Number' in target.fields).toBe(false);
  });

  it('A4 Priority Low, Medium or High becomes the matching Jira priority', () => {
    for (const [value, expected] of [['LOW', 'Low'], ['MEDIUM', 'Medium'], ['HIGH', 'High']] as const) {
      expect(created(run({ RequestPriority: { Value: value, Display: expected } })).fields['priority']).toBe(expected);
    }
  });

  it('A5 A priority the rules do not cover is held for a person, not guessed', () => {
    const result = held(run({ RequestPriority: { Value: 'EMERGENCY', Display: 'Emergency' } }));
    expect(result.reason).toBe('UNMAPPED_VALUE');
    expect(result.message).toContain('EMERGENCY');
  });

  it('R3 Under Review, Implementation, Resolved and Canceled keep the same name in Jira (replaces A6)', () => {
    expect(created(run()).status).toBe('Resolved');
    expect(created(run({ State: { Value: 'IMPLEMENTATION', Display: 'Implementation' } })).status).toBe('Implementation');
    expect(created(run({ State: { Value: 'UNDERREVIEW', Display: 'Under Review' } })).status).toBe('Under Review');
    expect(created(run({ State: { Value: 'CANCELLED', Display: 'Canceled' } })).status).toBe('Canceled');
  });

  it('R4 A rejected change is shown as Canceled in Jira', () => {
    expect(created(run({ State: { Value: 'REJECTED', Display: 'Rejected' } })).status).toBe('Canceled');
  });

  it('A7 A status the rules do not cover is held for a person, not guessed', () => {
    const result = held(run({ State: { Value: 'ONHOLD', Display: 'On Hold' } }));
    expect(result.reason).toBe('UNMAPPED_VALUE');
    expect(result.message).toContain('ONHOLD');
  });

  it('A8 An empty description still produces the record, with only the synced block', () => {
    const description = created(run()).fields['description'] ?? '';
    expect(description.startsWith('--- Synced from Windchill')).toBe(true);
    expect(description.trimEnd().endsWith('--- End of synced block ---')).toBe(true);
    expect(description).toContain('Change request 00006: demo CR');
  });

  it('A description formatted in Windchill arrives as plain text, without markup', () => {
    const description = created(run({ Description: '<p>Need more Documentation</p>' })).fields['description'] ?? '';
    expect(description).toContain('Need more Documentation');
    expect(description).not.toMatch(/<\/?p>/);
    const list = created(run({ Description: '<p>Fix &amp; test:</p><ul><li>one</li><li>two</li></ul>' })).fields['description'] ?? '';
    expect(list).toContain('Fix & test:');
    expect(list).toContain('- one');
    expect(list).toContain('- two');
  });

  it('A10 A needed-by date lands on the same calendar day in Jira', () => {
    expect(created(run({ NeedDate: '2026-03-17T00:00:00+05:30' })).fields['duedate']).toBe('2026-03-17');
    expect(created(run({ NeedDate: '2026-12-15' })).fields['duedate']).toBe('2026-12-15');
    expect('duedate' in created(run()).fields).toBe(false);
  });

  it('A11 Processing the same change request twice gives the same result', () => {
    expect(run()).toEqual(run());
    expect(JSON.stringify(run())).toBe(JSON.stringify(run()));
  });

  it('A12 A record that is not an IRILLIC Change Request is held', () => {
    const otherType = held(run({ '@odata.type': '#PTC.ChangeMgmt.ChangeRequest' }));
    expect(otherType.reason).toBe('TYPE_NOT_ACCEPTED');
    const otherKind = held(run({ ID: 'OR:wt.change2.WTChangeOrder2:99' }));
    expect(otherKind.reason).toBe('TYPE_NOT_ACCEPTED');
  });

  it('A13 Changing the matching table in settings changes the result without changing the software', () => {
    const text = readFileSync(configPath, 'utf8').replace('LOW: Low', 'LOW: Lowest');
    expect(created(run({}, parseFlowConfig(text))).fields['priority']).toBe('Lowest');
    expect(created(run()).fields['priority']).toBe('Low');
  });

  it('A14 Nothing in the software can write to or delete from a real system', () => {
    const forbidden = /\bfetch\s*\(|node:https?|node:net|XMLHttpRequest|writeFile|unlink|rmSync|\.delete\(/;
    for (const file of sourceFiles(join(root, 'src'))) {
      expect(forbidden.test(readFileSync(file, 'utf8')), file).toBe(false);
    }
  });

  it('A15 The central part contains nothing specific to Windchill or Jira', () => {
    const files = sourceFiles(join(root, 'src/core'));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      expect(/windchill|jira|xray|odata|irillic/i.test(text), file).toBe(false);
      expect(/from '\.\.\/connectors/.test(text), file).toBe(false);
    }
  });

  it('All 25 real change requests from the test system: 23 become change records, 2 of the standard type are held', () => {
    const response = JSON.parse(readFileSync(join(root, 'test/fixtures/change-requests-list.json'), 'utf8'));
    const decisions = entitiesFromResponse(response).map((record) => decide(normalizeWindchillEntity(record), config));
    expect(decisions).toHaveLength(25);
    const heldOnes = decisions.filter((d) => d.outcome === 'held');
    expect(heldOnes).toHaveLength(2);
    expect(heldOnes.every((d) => d.outcome === 'held' && d.reason === 'TYPE_NOT_ACCEPTED')).toBe(true);
    const epics = decisions.flatMap((d) => (d.outcome === 'create' ? [d.target] : []));
    expect(epics.map((t) => t.fields['summary'])).toContain('ECR-RND-00025 - Trolley Update');
    expect(new Set(epics.map((t) => t.status))).toEqual(new Set(['Under Review', 'Implementation', 'Resolved']));
    expect(new Set(epics.map((t) => t.fields['priority']))).toEqual(new Set(['Low', 'High']));
  });

  it('The Jira preview separates standard fields from extra fields', () => {
    const preview = toJiraIssuePreview(created(run()));
    expect(preview.issueType).toBe('High-Level Objective');
    expect(preview.moveToStatus).toBe('Resolved');
    expect(Object.keys(preview.standardFields).sort()).toEqual(['description', 'priority', 'summary']);
    expect(preview.customFields).toEqual({ 'QMS Tracking Number': '00006' });
  });
});
