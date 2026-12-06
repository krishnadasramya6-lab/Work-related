import type { CanonicalEntity } from './types.js';

function lookup(entity: CanonicalEntity, key: string): string {
  if (key === 'displayId') return entity.displayId;
  if (key === 'externalId') return entity.externalId;
  if (key === 'nativeType') return entity.nativeType;
  if (key === 'modifiedAt') return entity.modifiedAt ?? '';
  if (key === 'state') return entity.state?.label ?? entity.state?.v ?? '';
  const field = entity.fields[key];
  if (!field) return '';
  return field.t === 'enum' ? (field.label ?? field.v) : field.v;
}

export function render(template: string, entity: CanonicalEntity): string {
  return template.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, key: string) => lookup(entity, key));
}

export function truncate(text: string, maxLength: number): string {
  const chars = Array.from(text);
  if (chars.length <= maxLength) return text;
  return chars.slice(0, maxLength - 1).join('') + '…';
}

// A line made only of labels and empty values says nothing, so it is left out.
export function renderLine(template: string, entity: CanonicalEntity): string | undefined {
  const keys = [...template.matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)].map((m) => m[1] as string);
  if (keys.length > 0 && keys.every((key) => lookup(entity, key) === '')) return undefined;
  return render(template, entity);
}
