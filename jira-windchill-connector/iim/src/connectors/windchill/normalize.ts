import type { CanonicalEntity, FieldValue } from '../../core/types.js';

type ODataEnum = { Value: string; Display?: string };
type ODataEntity = Record<string, unknown>;

const KIND_BY_BASE_TYPE: Record<string, string> = {
  'wt.change2.WTChangeRequest2': 'change_request',
};

const NOT_FIELDS = new Set(['ID', 'Number', 'State', 'LastModified', 'TypeIcon', 'ChangeAdminI']);

function isEnum(value: unknown): value is ODataEnum {
  return typeof value === 'object' && value !== null && typeof (value as ODataEnum).Value === 'string';
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}(T|$)/;

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };

// Rich-text attributes arrive as HTML; the canonical model carries plain text.
function htmlToText(value: string): string {
  if (!/<[a-z!/][^>]*>/i.test(value)) return value;
  return value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity] ?? entity)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function toField(value: unknown): FieldValue | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  if (isEnum(value)) return { t: 'enum', v: value.Value, label: value.Display };
  if (typeof value === 'string') {
    if (ISO_DATE.test(value)) return { t: 'date', v: value };
    const text = htmlToText(value);
    return text === '' ? undefined : { t: 'string', v: text };
  }
  return undefined;
}

export function normalizeWindchillEntity(raw: ODataEntity): CanonicalEntity {
  const id = raw['ID'];
  const number = raw['Number'];
  if (typeof id !== 'string' || typeof number !== 'string') throw new Error('Windchill record has no ID or Number.');
  const baseType = /^OR:([\w.]+):\d+$/.exec(id)?.[1] ?? '';
  const odataType = typeof raw['@odata.type'] === 'string' ? raw['@odata.type'] : '';
  const nativeType = odataType.split('.').pop() || String(raw['ObjectType'] ?? '');
  const fields: Record<string, FieldValue> = {};
  for (const [name, value] of Object.entries(raw)) {
    if (name.startsWith('@') || NOT_FIELDS.has(name)) continue;
    const field = toField(value);
    if (field) fields[name] = field;
  }
  const state = raw['State'];
  const modified = raw['LastModified'];
  return {
    externalId: id,
    displayId: number,
    kind: KIND_BY_BASE_TYPE[baseType] ?? 'unknown',
    nativeType,
    state: isEnum(state) ? { v: state.Value, label: state.Display } : undefined,
    modifiedAt: typeof modified === 'string' ? new Date(modified).toISOString() : undefined,
    fields,
  };
}

export function entitiesFromResponse(response: unknown): ODataEntity[] {
  const value = (response as { value?: unknown })?.value;
  if (!Array.isArray(value)) throw new Error('Windchill response has no list of records.');
  return value as ODataEntity[];
}
