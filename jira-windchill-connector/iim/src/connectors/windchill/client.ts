import { CallFailed, type Transport } from '../../runtime/transport.js';

type Row = Record<string, unknown>;

export type WindchillPaths = {
  // All three were seen working on the test system (2026-12-04 and 2026-12-07).
  changes: string;
  // The list of change tasks. Empty = skip the planning boxes.
  tasks?: string;
  // From a change notice to the change request(s) it carries out. "{id}" is the notice's ID.
  changesOfNotice?: string;
};

// Reads only. This client has no way to send anything to Windchill.
export class WindchillReader {
  constructor(
    private transport: Transport,
    private baseUrl: string,
    private headers: Record<string, string>,
    private paths: WindchillPaths,
  ) {}

  private async all(path: string): Promise<Row[]> {
    const rows: Row[] = [];
    let url: string | undefined = `${this.baseUrl.replace(/\/$/, '')}/${path}`;
    for (let page = 0; url && page < 200; page++) {
      const response = await this.transport({ method: 'GET', url, headers: this.headers });
      if (response.status !== 200) throw new CallFailed(response.status, 'Reading from Windchill', response.json);
      const body = response.json as { value?: Row[]; '@odata.nextLink'?: string };
      rows.push(...(body.value ?? []));
      url = body['@odata.nextLink'];
    }
    return rows;
  }

  private tasksByChange?: Map<string, Row[]>;

  // Each look starts here, so what was learned about tasks in the last look is dropped.
  listChanges(): Promise<Row[]> {
    this.tasksByChange = undefined;
    return this.all(this.paths.changes);
  }

  // A task names its change notice; the notice leads to its change request.
  async tasksOf(change: Row): Promise<Row[] | undefined> {
    if (!this.paths.tasks || !this.paths.changesOfNotice) return undefined;
    if (!this.tasksByChange) {
      const byNotice = new Map<string, Row[]>();
      for (const task of await this.all(this.paths.tasks)) {
        const reference = (task['ChangeNoticeReference'] ?? {}) as Row;
        const notice = /ChangeNotices\('([^']+)'\)/.exec(String(reference['ResourceID'] ?? ''))?.[1];
        if (notice) byNotice.set(notice, [...(byNotice.get(notice) ?? []), task]);
      }
      const index = new Map<string, Row[]>();
      for (const [notice, tasks] of byNotice) {
        for (const request of await this.all(this.paths.changesOfNotice.replace('{id}', notice))) {
          const id = String(request['ID']);
          index.set(id, [...(index.get(id) ?? []), ...tasks]);
        }
      }
      this.tasksByChange = index;
    }
    return this.tasksByChange.get(String(change['ID'])) ?? [];
  }
}
