import type { TargetRecord } from './types.js';

export type StartItem = {
  key: string;
  ref: string;
  displayId: string;
  name: string;
  revision?: string;
  label?: string;
  walkable: boolean;
};

export type ParentRow = { key: string; ref: string; displayId: string; name: string; revision?: string; scope?: string };

export interface StructureSource {
  isMarked(ref: string): Promise<boolean | null>;
  parentsOf(ref: string): Promise<ParentRow[]>;
}

export type RoutingSettings = {
  mode: 'nearest' | 'all';
  scope?: string;
  maxLevels: number;
  target: { type: string };
  fields: { target: string; template: string }[];
  routes: { key: string; container: string; label?: string }[];
};

export type ChangeRef = { displayId: string; name: string };
export type RoutedTarget = TargetRecord & { container: string };
export type HoldReason = 'NO_MARKED_ANCESTOR' | 'LEVEL_LIMIT' | 'NO_ROUTE';

export type RoutingDecision =
  | { outcome: 'route'; targets: RoutedTarget[]; notRouted: StartItem[] }
  | { outcome: 'held'; reasons: { reason: HoldReason; message: string }[]; notRouted: StartItem[] };

type WalkNode = { key: string; refs: string[]; displayId: string; name: string; revisions: string[] };
type Found = { node: WalkNode; items: Map<string, StartItem> };

const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

async function anyMarked(source: StructureSource, refs: string[]): Promise<boolean> {
  for (const ref of refs) if ((await source.isMarked(ref)) === true) return true;
  return false;
}

// Parents arrive once per revision and per scope; one real parent is one key.
async function parentsByKey(source: StructureSource, node: WalkNode, scope?: string): Promise<WalkNode[]> {
  const grouped = new Map<string, WalkNode>();
  for (const ref of node.refs) {
    for (const row of await source.parentsOf(ref)) {
      if (scope !== undefined && row.scope !== scope) continue;
      const entry = grouped.get(row.key) ?? { key: row.key, refs: [], displayId: row.displayId, name: row.name, revisions: [] };
      if (!entry.refs.includes(row.ref)) entry.refs.push(row.ref);
      if (row.revision !== undefined && !entry.revisions.includes(row.revision)) entry.revisions.push(row.revision);
      grouped.set(row.key, entry);
    }
  }
  return [...grouped.values()].sort((a, b) => byText(a.key, b.key));
}

function fill(template: string, change: ChangeRef, found: Found): string {
  const items = [...found.items.values()].sort((a, b) => byText(a.displayId, b.displayId));
  const values: Record<string, string> = {
    'change.displayId': change.displayId,
    'change.name': change.name,
    'assembly.displayId': found.node.displayId,
    'assembly.name': found.node.name,
    'assembly.revisions': [...found.node.revisions].sort(byText).join(', '),
    affected: items.map((i) => `- ${i.displayId} ${i.name}${i.revision ? ` (revision ${i.revision})` : ''}`).join('\n'),
  };
  return template.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, key: string) => values[key] ?? '');
}

export type WalkSettings = { mode: 'nearest' | 'all'; scope?: string; maxLevels: number };
export type MarkedNode = { key: string; displayId: string; name: string };

async function walk(items: StartItem[], source: StructureSource, settings: WalkSettings) {
  const found = new Map<string, Found>();
  const without: StartItem[] = [];
  const limited: StartItem[] = [];

  for (const item of items.filter((i) => i.walkable).sort((a, b) => byText(a.key, b.key))) {
    let metAny = false;
    let hitLimit = false;
    const visited = new Set<string>([item.key]);
    let frontier: WalkNode[] = [
      { key: item.key, refs: [item.ref], displayId: item.displayId, name: item.name, revisions: item.revision ? [item.revision] : [] },
    ];
    for (let level = 0; frontier.length > 0; level++) {
      const next: WalkNode[] = [];
      for (const node of frontier) {
        if (await anyMarked(source, node.refs)) {
          metAny = true;
          const entry = found.get(node.key) ?? { node, items: new Map<string, StartItem>() };
          entry.items.set(item.key, item);
          found.set(node.key, entry);
          if (settings.mode === 'nearest') continue;
        }
        const parents = (await parentsByKey(source, node, settings.scope)).filter((p) => !visited.has(p.key));
        if (parents.length === 0) continue;
        if (level >= settings.maxLevels) {
          hitLimit = true;
          continue;
        }
        for (const parent of parents) {
          visited.add(parent.key);
          next.push(parent);
        }
      }
      frontier = next;
    }
    if (hitLimit) limited.push(item);
    else if (!metAny) without.push(item);
  }
  return { found, without, limited };
}

// The marked assemblies at or above the given items, in a stable order.
export async function findMarked(items: StartItem[], source: StructureSource, settings: WalkSettings): Promise<MarkedNode[]> {
  const { found } = await walk(items, source, settings);
  return [...found.values()]
    .map(({ node }) => ({ key: node.key, displayId: node.displayId, name: node.name }))
    .sort((a, b) => byText(a.displayId, b.displayId));
}

export async function routeChange(
  change: ChangeRef,
  items: StartItem[],
  source: StructureSource,
  settings: RoutingSettings,
): Promise<RoutingDecision> {
  const notRouted = items.filter((i) => !i.walkable).sort((a, b) => byText(a.displayId, b.displayId));
  const { found, without, limited } = await walk(items, source, settings);

  const reasons: { reason: HoldReason; message: string }[] = [];
  const names = (list: StartItem[]) => list.map((i) => `${i.displayId} ${i.name}`).join('; ');
  if (limited.length > 0) {
    reasons.push({
      reason: 'LEVEL_LIMIT',
      message: `The walk upward stopped after ${settings.maxLevels} levels before reaching the top for: ${names(limited)}.`,
    });
  }
  if (without.length > 0) {
    reasons.push({
      reason: 'NO_MARKED_ANCESTOR',
      message: `No marked assembly was found at or above: ${names(without)}. Nothing was guessed.`,
    });
  }
  const routes = new Map(settings.routes.map((r) => [r.key, r.container]));
  const assemblies = [...found.values()].sort((a, b) => byText(a.node.displayId, b.node.displayId));
  const unrouted = assemblies.filter((a) => !routes.has(a.node.key));
  if (unrouted.length > 0) {
    reasons.push({
      reason: 'NO_ROUTE',
      message: `No destination is set for: ${unrouted.map((a) => `${a.node.displayId} ${a.node.name}`).join('; ')}.`,
    });
  }
  if (reasons.length > 0) return { outcome: 'held', reasons, notRouted };

  const targets = assemblies.map((assembly): RoutedTarget => {
    const fields: Record<string, string> = {};
    for (const rule of settings.fields) {
      const value = fill(rule.template, change, assembly);
      if (value !== '') fields[rule.target] = value;
    }
    return { type: settings.target.type, container: routes.get(assembly.node.key) as string, fields };
  });
  return { outcome: 'route', targets, notRouted };
}
