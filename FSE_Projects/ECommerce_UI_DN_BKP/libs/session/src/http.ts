import { ApiError, toApiError, type Transport, type TransportRequest } from '@ecom/api-contract';
import { createLogger } from '@ecom/logger';

export interface HttpOptions {
  baseUrl?: string;                       // '' = same origin (proxy at /api)
  getToken: () => string | null;
  refresh: () => Promise<string | null>;  // single-flight owned by the caller
  onAuthLost?: () => void;                // refresh failed -> session is gone
  unit: string;
}
const newId = () => (crypto?.randomUUID ? crypto.randomUUID().replace(/-/g, '') : Math.random().toString(16).slice(2) + Date.now().toString(16));
export let lastCorrelationId: string | undefined;

/** fetch-based transport: bearer token, one silent refresh + retry on 401, RFC 7807 → ApiError, structured client logging. */
export function createHttp(o: HttpOptions): Transport & { raw(req: TransportRequest): Promise<{ status: number; statusText: string; headers: Record<string, string>; body: unknown; ms: number; correlationId: string }> } {
  const log = createLogger(o.unit);
  async function once(req: TransportRequest, token: string | null) {
    const headers: Record<string, string> = { Accept: 'application/json', 'X-Correlation-Id': newId(), ...req.headers };
    if (token && !('Authorization' in headers)) headers['Authorization'] = 'Bearer ' + token;
    if (headers['Authorization'] === '') delete headers['Authorization']; // explicit empty header = send anonymously (API Explorer)
    let body: BodyInit | undefined;
    if (req.form) body = req.form; // browser sets the multipart boundary
    else if (req.body !== undefined && req.body !== null) { if (!Object.keys(headers).some((h) => h.toLowerCase() === 'content-type')) headers['Content-Type'] = 'application/json'; body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body); }
    const t0 = performance.now();
    const res = await fetch((o.baseUrl || '') + req.url, { method: req.method, headers, body, signal: req.signal });
    const text = await res.text(); let parsed: unknown = text;
    if (text) { try { parsed = JSON.parse(text); } catch { /* keep text */ } } else parsed = null;
    const hdrs: Record<string, string> = {}; res.headers.forEach((v, k) => (hdrs[k] = v));
    const correlationId = hdrs['x-correlation-id'] || headers['X-Correlation-Id']; lastCorrelationId = correlationId;
    return { res, parsed, hdrs, ms: Math.round(performance.now() - t0), correlationId };
  }
  async function exec(req: TransportRequest, allowRefresh = true) {
    let r;
    try { r = await once(req, o.getToken()); }
    catch (e) { if ((e as Error).name === 'AbortError') throw e; log.error(`Network failure ${req.method} ${req.url.split('?')[0]}`, { operation: req.operation }, e); throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.'); }
    if (r.res.status === 401 && allowRefresh && o.getToken()) {
      const fresh = await o.refresh().catch(() => null);
      if (fresh) r = await once(req, fresh); else { o.onAuthLost?.(); }
    }
    return r;
  }
  return {
    async request<T>(req: TransportRequest) {
      const r = await exec(req);
      if (r.res.ok) { log.debug(`${req.method} ${req.url.split('?')[0]} -> ${r.res.status}`, { operation: req.operation, ms: r.ms }); return r.parsed as T; }
      const err = toApiError(r.res.status, r.parsed, r.res.status === 403 ? 'You do not have permission to do that.' : r.res.status === 404 ? 'Not found.' : r.res.status >= 500 ? 'The server had a problem. Please try again.' : 'Request failed.');
      err.correlationId = err.correlationId || r.correlationId;
      const meta = { operation: req.operation, status: r.res.status, path: req.url.split('?')[0], correlationId: err.correlationId, ms: r.ms };
      if (r.res.status >= 500) log.error(`API ${req.method} failed ${r.res.status}: ${err.message}`, meta); else if (r.res.status !== 401 && r.res.status !== 404) log.warn(`API ${req.method} rejected ${r.res.status}: ${err.message}`, meta);
      throw err;
    },
    /** Never throws on HTTP errors: used by the API Explorer to show whatever the server answered. */
    async raw(req) {
      const t0 = performance.now(); let r;
      try { r = await exec(req); } catch (e) { return { status: 0, statusText: (e as Error).message, headers: {}, body: null, ms: Math.round(performance.now() - t0), correlationId: '' }; }
      return { status: r.res.status, statusText: r.res.statusText, headers: r.hdrs, body: r.parsed, ms: r.ms, correlationId: r.correlationId };
    },
  };
}
