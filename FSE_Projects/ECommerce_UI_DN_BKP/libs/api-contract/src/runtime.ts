/**
 * Transport-agnostic runtime of the generated client. The host (shell) or a Next.js frame installs a transport once;
 * every generated function `api.<service>.<name>(args)` then builds the URL and delegates to it.
 */
export interface CallArgs {
  path?: Record<string, string | number | undefined>;
  query?: Record<string, string | number | boolean | undefined | null | (string | number)[]>;
  headers?: Record<string, string>;
  body?: unknown;
  form?: FormData;
  signal?: AbortSignal;
}
export interface TransportRequest {
  method: string;
  url: string; // path + query, relative to the API origin (e.g. /api/v1/products?page=1)
  headers: Record<string, string>;
  body?: unknown;
  form?: FormData;
  signal?: AbortSignal;
  operation: string; // "catalog.getProductsById" — used for logging / explorer
}
export interface Transport {
  request<T = unknown>(req: TransportRequest): Promise<T>;
}
export interface ApiErrorBody {
  status: number;
  title?: string;
  message: string;
  detail?: string;
  fieldErrors?: Record<string, string[]>;
  correlationId?: string;
  raw?: unknown;
}
export class ApiError extends Error implements ApiErrorBody {
  constructor(public status: number, message: string, public detail?: string, public fieldErrors?: Record<string, string[]>, public correlationId?: string, public raw?: unknown, public title?: string) {
    super(message);
    this.name = 'ApiError';
  }
}

let transport: Transport | null = null;
export const setTransport = (t: Transport) => { transport = t; };
export const getTransport = () => transport;

export function buildUrl(path: string, args: CallArgs): string {
  let url = path.replace(/\{(\w+)\}/g, (_, n) => encodeURIComponent(String(args.path?.[n] ?? '')));
  const q: string[] = [];
  for (const [k, v] of Object.entries(args.query || {})) {
    if (v === undefined || v === null || v === '') continue;
    for (const one of Array.isArray(v) ? v : [v]) q.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(one))}`);
  }
  if (q.length) url += (url.includes('?') ? '&' : '?') + q.join('&');
  return url;
}

export function invoke<T>(method: string, path: string, args: CallArgs, operation: string): Promise<T> {
  if (!transport) return Promise.reject(new Error('API transport is not configured (call setTransport first)'));
  return transport.request<T>({ method, url: buildUrl(path, args), headers: args.headers || {}, body: args.body, form: args.form, signal: args.signal, operation });
}

/** Turns an RFC 7807 problem+json (or anything else) into an ApiError with a friendly message. */
export function toApiError(status: number, body: any, fallback: string): ApiError {
  const errors = body && typeof body === 'object' ? body.errors : undefined;
  const first = errors && typeof errors === 'object' ? Object.values(errors as Record<string, string[]>).flat()[0] : undefined;
  const message = (typeof body === 'string' && body) || first || body?.detail || body?.title || body?.error_description || body?.message || fallback;
  return new ApiError(status, String(message).split('\n')[0].trim(), body?.detail, errors, body?.correlationId, body, body?.title);
}
