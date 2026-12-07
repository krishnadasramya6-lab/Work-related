import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { nextLine, verifyHistory, type HistoryLine } from '../core/history.js';

// What the software remembers between looks: which source record goes with
// which target record, and the history of everything it did. Files only grow.
export interface Store {
  linkOf(sourceId: string): string | undefined;
  remember(sourceId: string, targetId: string): void;
  record(kind: string, data: unknown): void;
  history(): HistoryLine[];
}

export function memoryStore(clock: () => string = () => new Date().toISOString()): Store {
  const links = new Map<string, string>();
  const lines: HistoryLine[] = [];
  return {
    linkOf: (id) => links.get(id),
    remember: (id, target) => void links.set(id, target),
    record: (kind, data) => void lines.push(nextLine(lines[lines.length - 1], clock(), kind, data)),
    history: () => lines,
  };
}

export function fileStore(dir: string, clock: () => string = () => new Date().toISOString()): Store {
  mkdirSync(dir, { recursive: true });
  const linksPath = join(dir, 'links.json');
  const historyPath = join(dir, 'history.jsonl');
  const links: Record<string, string> = existsSync(linksPath) ? JSON.parse(readFileSync(linksPath, 'utf8')) : {};
  const read = (): HistoryLine[] =>
    existsSync(historyPath)
      ? readFileSync(historyPath, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l) as HistoryLine)
      : [];
  const start = read();
  const check = verifyHistory(start);
  if (!check.ok) throw new Error(`The history file has been altered at line ${check.brokenAt}. The software stops until a person has looked.`);
  let last = start[start.length - 1];
  return {
    linkOf: (id) => links[id],
    remember(id, target) {
      links[id] = target;
      writeFileSync(linksPath, JSON.stringify(links, null, 2));
    },
    record(kind, data) {
      last = nextLine(last, clock(), kind, data);
      appendFileSync(historyPath, JSON.stringify(last) + '\n');
    },
    history: read,
  };
}
