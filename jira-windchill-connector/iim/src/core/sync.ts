// Decides what has to be done to a target record so that it matches what the
// source says. It never plans a removal, and never plans to overwrite an
// answer a person has given.

export type Desired = {
  type: string;
  status?: string;
  fields: Record<string, string>;
  flags: { field: string; value: string }[];
};

export type ExistingRecord = { id: string; status: string; fields: Record<string, string | null | undefined> };

export type Action =
  | { kind: 'create'; type: string; fields: Record<string, string> }
  | { kind: 'update'; id: string; fields: Record<string, string> }
  | { kind: 'move'; id: string; to: string }
  | { kind: 'setFlags'; id: string; fields: Record<string, string> };

export type ManagedBlock = { field: string; start: string; end: string };

// Until a record exists it has no id; the runner fills this in after creating it.
export const NEW_RECORD = '@new';

const tidy = (text: string | null | undefined) => (text ?? '').replace(/\r\n/g, '\n').trim();

// People may write above or below the block; only the block itself is replaced.
export function mergeManagedBlock(existing: string | null | undefined, block: string, managed: ManagedBlock): string {
  const current = tidy(existing);
  const from = current.indexOf(managed.start);
  const to = current.indexOf(managed.end);
  if (from === -1 || to === -1 || to < from) return current === '' ? block : `${current}\n\n${block}`;
  return `${current.slice(0, from)}${block}${current.slice(to + managed.end.length)}`.trim();
}

export function planActions(desired: Desired, existing: ExistingRecord | null, managed?: ManagedBlock): Action[] {
  const flags = Object.fromEntries(desired.flags.map((flag) => [flag.field, flag.value]));
  if (!existing) {
    const actions: Action[] = [{ kind: 'create', type: desired.type, fields: desired.fields }];
    if (desired.status) actions.push({ kind: 'move', id: NEW_RECORD, to: desired.status });
    if (desired.flags.length > 0) actions.push({ kind: 'setFlags', id: NEW_RECORD, fields: flags });
    return actions;
  }

  const actions: Action[] = [];
  const changed: Record<string, string> = {};
  for (const [field, value] of Object.entries(desired.fields)) {
    const wanted = managed && field === managed.field ? mergeManagedBlock(existing.fields[field], value, managed) : value;
    if (tidy(existing.fields[field]) !== tidy(wanted)) changed[field] = wanted;
  }
  if (Object.keys(changed).length > 0) actions.push({ kind: 'update', id: existing.id, fields: changed });
  if (desired.status && desired.status !== existing.status) actions.push({ kind: 'move', id: existing.id, to: desired.status });

  const open = Object.fromEntries(Object.entries(flags).filter(([field]) => tidy(existing.fields[field]) === ''));
  if (Object.keys(open).length > 0) actions.push({ kind: 'setFlags', id: existing.id, fields: open });
  return actions;
}
