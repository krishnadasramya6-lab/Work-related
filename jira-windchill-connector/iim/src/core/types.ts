export type FieldValue =
  | { t: 'string'; v: string }
  | { t: 'enum'; v: string; label?: string }
  | { t: 'date'; v: string };

export type CanonicalEntity = {
  externalId: string;
  displayId: string;
  kind: string;
  nativeType: string;
  state?: { v: string; label?: string };
  modifiedAt?: string;
  fields: Record<string, FieldValue>;
};

export type HoldReason = 'UNMAPPED_VALUE' | 'TYPE_NOT_ACCEPTED' | 'MAPPING_ERROR';

export type TargetRecord = {
  type: string;
  status?: string;
  fields: Record<string, string>;
};

export type Decision =
  | { outcome: 'create'; target: TargetRecord }
  | { outcome: 'held'; reason: HoldReason; message: string };

export type ValueMap = { map: Record<string, string>; onUnmapped: 'hold' };

export type FieldRule = {
  target: string;
  from?: string;
  const?: string;
  template?: string;
  valueMap?: string;
  as?: 'calendarDate' | 'label';
  maxLength?: number;
};

export type FlowConfig = {
  schemaVersion: number;
  flow: string;
  source: { kind: string; acceptTypes: string[] };
  target: { type: string };
  status?: { valueMap: string };
  fields: FieldRule[];
  managedBlock?: { target: string; lines: string[] };
  valueMaps: Record<string, ValueMap>;
};
