import type { ParentRow, StartItem, StructureSource } from '../../core/routing.js';

type ODataEntity = Record<string, unknown>;

export interface PartReader {
  getPart(id: string): Promise<ODataEntity>;
  usedBy(id: string): Promise<ODataEntity[]>;
}

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

export function windchillStructureSource(reader: PartReader, markerAttribute: string): StructureSource {
  return {
    async isMarked(ref) {
      const value = (await reader.getPart(ref))[markerAttribute];
      return value === true ? true : value === false ? false : null;
    },
    async parentsOf(ref) {
      return (await reader.usedBy(ref)).map(
        (row): ParentRow => ({
          key: text(row['MasterID']),
          ref: text(row['ID']),
          displayId: text(row['Number']),
          name: text(row['Name']),
          revision: text(row['Revision']) || undefined,
          scope: text(row['View']) || undefined,
        }),
      );
    },
  };
}

// An affected object carries no type marker; its kind is told from the ID prefix.
export function startItemsFromChange(change: ODataEntity, walkPrefixes: string[]): StartItem[] {
  const affected = Array.isArray(change['AffectedObjects']) ? (change['AffectedObjects'] as ODataEntity[]) : [];
  return affected.map((item) => {
    const id = text(item['ID']);
    return {
      key: text(item['MasterID']),
      ref: id,
      displayId: text(item['Number']),
      name: text(item['Name']),
      revision: text(item['Revision']) || undefined,
      label: text(item['ObjectType']) || undefined,
      walkable: walkPrefixes.some((prefix) => id.startsWith(prefix)),
    };
  });
}
