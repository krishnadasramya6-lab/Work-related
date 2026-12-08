import type { Action, ExistingRecord } from '../../core/sync.js';
import { CallFailed, type Transport } from '../../runtime/transport.js';

type FieldInfo = { id: string; name: string; schema?: { type?: string } };
type Json = Record<string, any>;

export type JiraTargetSettings = { project: string; type: string; trackingField: string };

// Creates and updates records. It has no way to delete one.
// VERIFY in Rehearsal: the search call and how each field type is written.
export class JiraClient {
  private fieldsByName?: Map<string, FieldInfo>;

  constructor(
    private transport: Transport,
    private baseUrl: string,
    private headers: Record<string, string>,
    private target: JiraTargetSettings,
  ) {}

  private async call(method: 'GET' | 'POST' | 'PUT', path: string, what: string, body?: unknown): Promise<Json> {
    const response = await this.transport({ method, url: `${this.baseUrl.replace(/\/$/, '')}${path}`, headers: this.headers, body });
    if (response.status < 200 || response.status >= 300) throw new CallFailed(response.status, what, response.json);
    return (response.json ?? {}) as Json;
  }

  private async field(name: string): Promise<FieldInfo> {
    if (!this.fieldsByName) {
      const list = (await this.call('GET', '/rest/api/2/field', 'Reading the list of Jira fields')) as unknown as FieldInfo[];
      this.fieldsByName = new Map();
      const twice = new Set<string>();
      for (const info of list) {
        if (this.fieldsByName.has(info.name)) twice.add(info.name);
        this.fieldsByName.set(info.name, info);
      }
      for (const name of twice) this.fieldsByName.set(name, { id: '', name });
    }
    const info = this.fieldsByName.get(name);
    const builtIn: Record<string, FieldInfo> = {
      summary: { id: 'summary', name: 'summary', schema: { type: 'string' } },
      description: { id: 'description', name: 'description', schema: { type: 'string' } },
      priority: { id: 'priority', name: 'priority', schema: { type: 'priority' } },
      duedate: { id: 'duedate', name: 'duedate', schema: { type: 'date' } },
    };
    const found = builtIn[name] ?? info;
    if (!found) throw new Error(`Jira has no field named "${name}".`);
    if (found.id === '') throw new Error(`Jira has more than one field named "${name}", so the software cannot tell which is meant.`);
    return found;
  }

  private async encode(fields: Record<string, string>): Promise<Json> {
    const out: Json = {};
    for (const [name, value] of Object.entries(fields)) {
      const info = await this.field(name);
      const type = info.schema?.type;
      out[info.id] = type === 'option' ? { value } : type === 'priority' ? { name: value } : value;
    }
    return out;
  }

  private decode(value: unknown): string | null {
    if (value === null || value === undefined) return null;
    if (typeof value === 'string') return value;
    if (typeof value === 'object') return ((value as Json)['value'] ?? (value as Json)['name'] ?? null) as string | null;
    return String(value);
  }

  // Called before anything is sent, so a missing box stops the change before it is half done.
  async checkFields(fieldNames: string[]): Promise<void> {
    for (const name of fieldNames) await this.field(name);
  }

  async read(id: string, fieldNames: string[]): Promise<ExistingRecord> {
    const infos = await Promise.all(fieldNames.map((name) => this.field(name)));
    const issue = await this.call('GET', `/rest/api/2/issue/${id}?fields=${['status', ...infos.map((i) => i.id)].join(',')}`, `Reading ${id}`);
    const fields: Record<string, string | null> = {};
    fieldNames.forEach((name, index) => (fields[name] = this.decode(issue['fields']?.[infos[index]!.id])));
    return { id, status: String(issue['fields']?.['status']?.['name'] ?? ''), fields };
  }

  // Finds the record carrying this tracking number, so a lost link never causes a second record.
  async find(tracking: string): Promise<string | null> {
    const info = await this.field(this.target.trackingField);
    const quoted = tracking.replace(/["\\]/g, '\\$&');
    const jql = `project = "${this.target.project}" AND issuetype = "${this.target.type}" AND "${this.target.trackingField}" ~ "\\"${quoted}\\""`;
    const result = await this.call('POST', '/rest/api/3/search/jql', 'Searching Jira', { jql, fields: [info.id], maxResults: 20 });
    const exact = ((result['issues'] ?? []) as Json[]).filter((issue) => this.decode(issue['fields']?.[info.id]) === tracking);
    if (exact.length > 1) throw new Error(`Jira has ${exact.length} records with tracking number ${tracking}. A person must decide which is right.`);
    return exact[0] ? String(exact[0]['key']) : null;
  }

  async apply(action: Action): Promise<string> {
    if (action.kind === 'create') {
      const fields = { project: { key: this.target.project }, issuetype: { name: action.type }, ...(await this.encode(action.fields)) };
      return String((await this.call('POST', '/rest/api/2/issue', 'Creating the record', { fields }))['key']);
    }
    if (action.kind === 'update' || action.kind === 'setFlags') {
      await this.call('PUT', `/rest/api/2/issue/${action.id}`, `Updating ${action.id}`, { fields: await this.encode(action.fields) });
      return action.id;
    }
    const offered = (await this.call('GET', `/rest/api/2/issue/${action.id}/transitions`, `Reading the moves open to ${action.id}`))['transitions'] as Json[];
    const step = (offered ?? []).find((t) => t['to']?.['name'] === action.to);
    if (!step) throw new Error(`Jira offers no direct move of ${action.id} to "${action.to}". A person must move it.`);
    await this.call('POST', `/rest/api/2/issue/${action.id}/transitions`, `Moving ${action.id}`, { transition: { id: step['id'] } });
    return action.id;
  }
}
