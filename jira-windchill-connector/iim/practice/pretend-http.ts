import type { Request, Response, Transport } from '../src/runtime/transport.js';

type Row = Record<string, any>;

// A pretend Windchill that answers the three read calls the software makes,
// in the shapes read from the test system.
export class PretendWindchillServer {
  requests: Request[] = [];
  constructor(public changes: Row[], public tasks: Record<string, Row[]> = {}) {}

  transport: Transport = async (request) => {
    this.requests.push(request);
    if (request.method !== 'GET') return { status: 405, json: { error: 'The pretend Windchill only answers reads.' } };
    const url = decodeURIComponent(request.url);
    // Each change request has one pretend change notice, numbered after it.
    const noticeOf = (changeId: string) => `OR:wt.change2.WTChangeOrder2:${changeId.split(':').pop()}`;
    const ofNotice = /ChangeNotices\('([^']+)'\)\/ProcessObjects/.exec(url);
    if (ofNotice) return { status: 200, json: { value: this.changes.filter((c) => noticeOf(c['ID']) === ofNotice[1]) } };
    if (url.includes('ChangeMgmt/ChangeTasks')) {
      const value = Object.entries(this.tasks).flatMap(([changeId, tasks]) =>
        tasks.map((task) => ({ ...task, ChangeNoticeReference: { ResourceID: `https://windchill.example/odata/v8/ChangeMgmt/ChangeNotices('${noticeOf(changeId)}')` } })),
      );
      return { status: 200, json: { value } };
    }
    if (url.includes('ChangeMgmt/ChangeRequests')) {
      // answer in two pages, as the real system does for long lists
      if (url.includes('page=2')) return { status: 200, json: { value: this.changes.slice(2) } };
      const more = this.changes.length > 2;
      return { status: 200, json: { value: this.changes.slice(0, 2), ...(more ? { '@odata.nextLink': `${request.url}${request.url.includes('?') ? '&' : '?'}page=2` } : {}) } };
    }
    return { status: 404, json: { error: 'not found' } };
  };
}

const FIELDS: Row[] = [
  { id: 'summary', name: 'Summary', schema: { type: 'string' } },
  { id: 'customfield_10500', name: 'QMS Tracking Number', schema: { type: 'string' } },
];

// A pretend Jira: it keeps records in memory and answers the calls the software makes.
export class PretendJiraServer {
  requests: Request[] = [];
  issues = new Map<string, { type: string; status: string; fields: Row }>();
  fields: Row[] = [...FIELDS];
  refuse?: (request: Request) => Response | undefined;
  noDirectMoveTo = new Set<string>();
  private next = 15;

  constructor(optionFields: string[]) {
    optionFields.forEach((name, i) => this.fields.push({ id: `customfield_${11000 + i}`, name, schema: { type: 'option' } }));
  }

  idOf(name: string): string {
    return this.fields.find((f) => f.name === name)?.id ?? name;
  }

  transport: Transport = async (request) => {
    this.requests.push(request);
    const refused = this.refuse?.(request);
    if (refused) return refused;
    const path = request.url.replace(/^https?:\/\/[^/]+/, '');
    const body = (request.body ?? {}) as Row;
    if (request.method === 'GET' && path === '/rest/api/2/field') return { status: 200, json: this.fields };
    if (request.method === 'POST' && path === '/rest/api/3/search/jql') {
      const wanted = /~ "\\"(.+)\\""$/.exec(body['jql'])?.[1];
      const tracking = this.idOf('QMS Tracking Number');
      const issues = [...this.issues].filter(([, i]) => String(i.fields[tracking] ?? '').includes(wanted ?? '\u0000')).map(([key, i]) => ({ key, fields: { [tracking]: i.fields[tracking] } }));
      return { status: 200, json: { issues } };
    }
    if (request.method === 'POST' && path === '/rest/api/2/issue') {
      const key = `ECR-${this.next++}`;
      const { project: _p, issuetype, ...rest } = body['fields'];
      this.issues.set(key, { type: issuetype.name, status: 'Open', fields: rest });
      return { status: 201, json: { key } };
    }
    const one = /^\/rest\/api\/2\/issue\/([A-Z]+-\d+)(\/transitions)?(\?.*)?$/.exec(path);
    const issue = one ? this.issues.get(one[1] as string) : undefined;
    if (!one || !issue) return { status: 404, json: { errorMessages: ['Issue does not exist'] } };
    if (one[2]) {
      const all = ['Open', 'Under Review', 'Implementation', 'Resolved', 'Canceled'].filter((s) => !this.noDirectMoveTo.has(s));
      if (request.method === 'GET') return { status: 200, json: { transitions: all.map((name, i) => ({ id: String(i + 1), to: { name } })) } };
      issue.status = all[Number(body['transition'].id) - 1] as string;
      return { status: 204, json: null };
    }
    if (request.method === 'GET') return { status: 200, json: { key: one[1], fields: { ...issue.fields, status: { name: issue.status } } } };
    if (request.method === 'PUT') {
      Object.assign(issue.fields, body['fields']);
      return { status: 204, json: null };
    }
    return { status: 405, json: { errorMessages: ['Not allowed'] } };
  };
}
