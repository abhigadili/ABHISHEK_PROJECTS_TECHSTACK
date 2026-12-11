/**
 * Client logger: leveled, redacting, batched. Events go to the console (dev) and to POST /api/v1/client-logs (the gateway writes them
 * to the structured backend log with Service="web-ui", so they appear in Kibana). Delivery failures are dropped silently (no recursion).
 */
export type Level = 'debug' | 'info' | 'warn' | 'error';
export interface LogEvent { level: Level; message: string; unit: string; route?: string; timestamp: string; correlationId?: string; userId?: string; data?: Record<string, unknown>; stack?: string; build?: string }
interface Config { endpoint: string; minLevel: Level; batchMs: number; maxBatch: number; getContext: () => { route?: string; userId?: string; correlationId?: string }; console: boolean; build: string }
const ORDER: Record<Level, number> = { debug: 0, info: 1, warn: 2, error: 3 };
const cfg: Config = { endpoint: '/api/v1/client-logs', minLevel: 'info', batchMs: 4000, maxBatch: 20, getContext: () => ({}), console: true, build: '1.0.0' };
let queue: LogEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let sentThisMinute = 0; let windowStart = Date.now(); let installed = false;

export function configureLogger(c: Partial<Config>) { Object.assign(cfg, c); }
const SECRET = /(password|token|secret|authorization|refresh|cvv|card)/i;
export function redact(v: unknown, depth = 0): unknown {
  if (v == null || depth > 4) return v;
  if (typeof v === 'string') return v.length > 500 ? v.slice(0, 500) + '…' : v.replace(/Bearer\s+[A-Za-z0-9._-]+/g, 'Bearer ***').replace(/eyJ[A-Za-z0-9._-]{20,}/g, '***jwt***');
  if (Array.isArray(v)) return v.slice(0, 20).map((x) => redact(x, depth + 1));
  if (typeof v === 'object') { const o: Record<string, unknown> = {}; for (const [k, x] of Object.entries(v as object)) o[k] = SECRET.test(k) ? '***' : redact(x, depth + 1); return o; }
  return v;
}
function flush(useBeacon = false) {
  if (timer) { clearTimeout(timer); timer = null; }
  if (!queue.length || typeof fetch === 'undefined') return;
  const events = queue.splice(0, cfg.maxBatch);
  const now = Date.now(); if (now - windowStart > 60000) { windowStart = now; sentThisMinute = 0; }
  if (sentThisMinute >= 120) return; sentThisMinute += events.length;           // client-side rate limit
  const body = JSON.stringify({ unit: events[0].unit, events });
  try {
    if (useBeacon && typeof navigator !== 'undefined' && navigator.sendBeacon) navigator.sendBeacon(cfg.endpoint, new Blob([body], { type: 'application/json' }));
    else void fetch(cfg.endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => undefined);
  } catch { /* never throw from the logger */ }
  if (queue.length) timer = setTimeout(() => flush(), 500);
}
function emit(level: Level, unit: string, message: string, data?: Record<string, unknown>, err?: unknown) {
  if (ORDER[level] < ORDER[cfg.minLevel] && !(cfg.console && ORDER[level] >= 0 && (globalThis as any).__ECOM_DEV__)) return;
  const ctx = cfg.getContext();
  const ev: LogEvent = { level, message: String(redact(message)), unit, timestamp: new Date().toISOString(), route: ctx.route ?? (typeof location !== 'undefined' ? location.pathname : undefined), correlationId: ctx.correlationId, userId: ctx.userId, data: data ? (redact(data) as Record<string, unknown>) : undefined, stack: err instanceof Error ? String(redact(err.stack || '')) : undefined, build: cfg.build };
  if (cfg.console && typeof console !== 'undefined' && ((globalThis as any).__ECOM_DEV__ || level === 'error' || level === 'warn')) (console[level === 'debug' ? 'log' : level] as (...a: unknown[]) => void)(`[${unit}] ${message}`, data ?? '', err ?? '');
  if (ORDER[level] < ORDER[cfg.minLevel]) return;
  queue.push(ev); if (queue.length >= cfg.maxBatch) flush(); else if (!timer) timer = setTimeout(() => flush(), cfg.batchMs);
}
export interface Logger { debug(m: string, d?: Record<string, unknown>): void; info(m: string, d?: Record<string, unknown>): void; warn(m: string, d?: Record<string, unknown>, e?: unknown): void; error(m: string, d?: Record<string, unknown>, e?: unknown): void }
export function createLogger(unit: string): Logger {
  return { debug: (m, d) => emit('debug', unit, m, d), info: (m, d) => emit('info', unit, m, d), warn: (m, d, e) => emit('warn', unit, m, d, e), error: (m, d, e) => emit('error', unit, m, d, e) };
}
/** window.onerror + unhandledrejection + page-hide flush. Call once per unit (idempotent per page). */
export function installGlobalHandlers(unit: string) {
  if (installed || typeof window === 'undefined') return; installed = true;
  const log = createLogger(unit);
  window.addEventListener('error', (e) => log.error('Unhandled error: ' + e.message, { source: e.filename, line: e.lineno }, e.error));
  window.addEventListener('unhandledrejection', (e) => { const r: any = e.reason; log.error('Unhandled promise rejection: ' + (r?.message || String(r)), undefined, r instanceof Error ? r : undefined); });
  window.addEventListener('pagehide', () => flush(true));
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush(true));
}
export const flushLogs = () => flush();
