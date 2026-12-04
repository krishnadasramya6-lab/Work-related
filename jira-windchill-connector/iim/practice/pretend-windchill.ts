import type { PartReader } from '../src/connectors/windchill/structure.js';

// A pretend Windchill for the Practice stage. It answers in the shapes recorded from the
// test system: each revision and view of a part is its own row, and "used by" returns
// every revision and view of each parent.
type Row = Record<string, unknown>;
export type PretendPart = { master: number; number: string; name: string; marked?: boolean | null; uses?: number[]; type?: string };

const MARKER = 'ComIrillicHighLevelAssemblyPartBoolean';
const VERSIONS: [string, string][] = [['1', 'Design'], ['1', 'Manufacturing'], ['2', 'Design']];

export class PretendWindchill implements PartReader {
  private rows = new Map<string, Row>();
  private rowsOfMaster = new Map<number, Row[]>();
  calls = 0;

  constructor(private parts: PretendPart[]) {
    for (const part of parts) {
      const rows = VERSIONS.map(([revision, view], index): Row => ({
        '@odata.type': `#PTC.ProdMgmt.${part.type ?? 'Mechanicalassembly'}`,
        ID: `OR:wt.part.WTPart:${part.master * 10 + index + 1}`,
        MasterID: `OR:wt.part.WTPartMaster:${part.master}`,
        VersionID: `VR:wt.part.WTPart:${part.master * 10 + index}`,
        Number: part.number,
        Name: part.name,
        Revision: revision,
        View: view,
        Version: `${revision}.1 (${view})`,
        Latest: true,
        State: { Value: 'RELEASED', Display: 'Released' },
        [MARKER]: part.marked ?? null,
      }));
      this.rowsOfMaster.set(part.master, rows);
      for (const row of rows) this.rows.set(row['ID'] as string, row);
    }
  }

  idOf(master: number, revision = '1', view = 'Design'): string {
    const row = (this.rowsOfMaster.get(master) ?? []).find((r) => r['Revision'] === revision && r['View'] === view);
    if (!row) throw new Error(`Pretend Windchill has no part ${master} at revision ${revision} in ${view}.`);
    return row['ID'] as string;
  }

  affected(master: number, revision = '1', view = 'Design'): Row {
    const row = this.rows.get(this.idOf(master, revision, view)) as Row;
    const { '@odata.type': _type, View: _view, [MARKER]: _marker, ...rest } = row;
    return { ...rest, ObjectType: 'Mechanical Part' };
  }

  async getPart(id: string): Promise<Row> {
    this.calls++;
    const row = this.rows.get(id);
    if (!row) throw new Error(`Pretend Windchill has no part with ID ${id}.`);
    return row;
  }

  async usedBy(id: string): Promise<Row[]> {
    this.calls++;
    const child = this.rows.get(id);
    if (!child) throw new Error(`Pretend Windchill has no part with ID ${id}.`);
    const childMaster = Number((child['MasterID'] as string).split(':').pop());
    return this.parts
      .filter((part) => (part.uses ?? []).includes(childMaster))
      .flatMap((part) => this.rowsOfMaster.get(part.master) ?? []);
  }
}

export const document = (number: string, name: string): Row => ({
  ID: `OR:wt.doc.WTDocument:${number.length}77`,
  MasterID: `OR:wt.doc.WTDocumentMaster:${number.length}70`,
  Number: number,
  Name: name,
  ObjectType: 'MFG Dataset',
  Revision: '1',
  Version: '1.1',
});

// A small product, using real names from the test system in a made-up structure.
export function exampleProduct(): PretendWindchill {
  return new PretendWindchill([
    { master: 900001, number: 'ELM001', name: 'ELM001 complete product', uses: [900040, 900083] },
    { master: 900040, number: 'ELM001-B-0040', name: 'ELM-Trolley-Assembly', marked: true, uses: [900064] },
    { master: 900064, number: 'ELM001-B-0064', name: 'U-System', marked: true, uses: [900110, 900120] },
    { master: 900083, number: 'ELM001-B-0083', name: 'Power box assembly', marked: true, uses: [900130] },
    { master: 900110, number: 'TESTING CHILD PART 1', name: 'Testing Child Part 1', marked: false },
    { master: 900120, number: 'WIRE', name: 'WIRE', type: 'Opticspart' },
    { master: 900130, number: 'BESH0002', name: 'Power Socket' },
  ]);
}
