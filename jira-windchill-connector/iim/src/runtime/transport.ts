import { EnvHttpProxyAgent, fetch as proxiedFetch } from 'undici';

// The one door to the network. Every call to a real system goes through here.
export type Request = { method: 'GET' | 'POST' | 'PUT'; url: string; headers: Record<string, string>; body?: unknown };
export type Response = { status: number; json: unknown };
export type Transport = (request: Request) => Promise<Response>;

// If the server reaches the internet through a company proxy, its address is
// given in the server setting HTTPS_PROXY; addresses that must not use the
// proxy (such as the internal Windchill) are listed in NO_PROXY.
const proxy = process.env['HTTPS_PROXY'] || process.env['https_proxy'] ? new EnvHttpProxyAgent() : undefined;

export const realTransport: Transport = async (request) => {
  const send = (proxy ? proxiedFetch : fetch) as typeof fetch;
  const response = await send(request.url, {
    ...(proxy ? { dispatcher: proxy } : {}),
    method: request.method,
    headers: { Accept: 'application/json', ...(request.body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...request.headers },
    body: request.body !== undefined ? JSON.stringify(request.body) : undefined,
  });
  const text = await response.text();
  let json: unknown = null;
  try {
    json = text === '' ? null : JSON.parse(text);
  } catch {
    json = { raw: text.slice(0, 500) };
  }
  return { status: response.status, json };
};

export const basicAuth = (user: string, secret: string) => ({ Authorization: `Basic ${Buffer.from(`${user}:${secret}`).toString('base64')}` });

export class CallFailed extends Error {
  constructor(readonly status: number, what: string, detail: unknown) {
    super(`${what} was refused (code ${status}): ${JSON.stringify(detail).slice(0, 300)}`);
  }
}
