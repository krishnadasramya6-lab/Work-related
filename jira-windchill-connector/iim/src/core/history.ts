import { createHash } from 'node:crypto';

// An append-only history. Each line carries the fingerprint of the line before
// it, so a line that is changed or removed later breaks the chain and is found.
export type HistoryLine = { seq: number; at: string; kind: string; data: unknown; prev: string; hash: string };

export const FIRST = '0'.repeat(64);

function fingerprint(seq: number, at: string, kind: string, data: unknown, prev: string): string {
  return createHash('sha256').update(JSON.stringify([seq, at, kind, data, prev])).digest('hex');
}

export function nextLine(last: HistoryLine | undefined, at: string, kind: string, data: unknown): HistoryLine {
  const seq = (last?.seq ?? 0) + 1;
  const prev = last?.hash ?? FIRST;
  return { seq, at, kind, data, prev, hash: fingerprint(seq, at, kind, data, prev) };
}

export function verifyHistory(lines: HistoryLine[]): { ok: true } | { ok: false; brokenAt: number } {
  let prev = FIRST;
  let seq = 0;
  for (const line of lines) {
    seq += 1;
    if (line.seq !== seq || line.prev !== prev || line.hash !== fingerprint(line.seq, line.at, line.kind, line.data, line.prev)) {
      return { ok: false, brokenAt: seq };
    }
    prev = line.hash;
  }
  return { ok: true };
}
