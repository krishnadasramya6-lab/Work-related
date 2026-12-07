import { CallFailed, type Transport } from '../../runtime/transport.js';

type Row = Record<string, unknown>;

export type WindchillPaths = {
  // Seen working on the test system (2026-12-04).
  changes: string;
  // VERIFY: how the change tasks of a change are reached has not been read from
  // the real system yet. "{id}" is replaced by the change's ID. Empty = skip.
  tasksOfChange?: string;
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

  listChanges(): Promise<Row[]> {
    return this.all(this.paths.changes);
  }

  async tasksOf(change: Row): Promise<Row[] | undefined> {
    if (!this.paths.tasksOfChange) return undefined;
    return this.all(this.paths.tasksOfChange.replace('{id}', encodeURIComponent(String(change['ID']))));
  }
}
