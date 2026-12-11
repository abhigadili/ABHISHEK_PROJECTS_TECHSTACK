import os from 'node:os';
import { Writable } from 'node:stream';
import pino, { Logger } from 'pino';
import { cfg } from './config';
import { currentContext } from './context';
import { maskDeep, maskText } from './mask';

const TEMPLATE = {
  index_patterns: ['ecomjs-logs-*'],
  template: {
    settings: { number_of_replicas: 0, number_of_shards: 1 },
    mappings: {
      dynamic_templates: [{ strings_as_keyword: { match_mapping_type: 'string', mapping: { type: 'keyword', ignore_above: 512 } } }],
      properties: {
        '@timestamp': { type: 'date' }, level: { type: 'keyword' }, service: { type: 'keyword' }, env: { type: 'keyword' }, host: { type: 'keyword' },
        msg: { type: 'text', fields: { keyword: { type: 'keyword', ignore_above: 512 } } }, correlationId: { type: 'keyword' }, userId: { type: 'keyword' },
        event: { properties: { category: { type: 'keyword' }, action: { type: 'keyword' }, outcome: { type: 'keyword' } } },
        http: { properties: { method: { type: 'keyword' }, path: { type: 'keyword' }, status: { type: 'integer' }, durationMs: { type: 'float' } } },
        'error': { properties: { message: { type: 'text' }, type: { type: 'keyword' }, stack: { type: 'text', index: false } } },
      },
    },
  },
};

/** Failure-tolerant Elasticsearch bulk shipper: batches, drops when ES is down (bounded buffer), never throws into the app. */
class EsStream extends Writable {
  private buf: string[] = []; private timer: NodeJS.Timeout; private lastWarn = 0; private templated = false; private inflight = false;
  constructor() { super(); this.timer = setInterval(() => void this.flush(), 2000); this.timer.unref(); }
  override _write(chunk: Buffer, _e: BufferEncoding, cb: () => void) { if (this.buf.length < 5000) this.buf.push(chunk.toString().trim()); if (this.buf.length >= 200) void this.flush(); cb(); }
  private warn(msg: string) { const n = Date.now(); if (n - this.lastWarn > 60_000) { this.lastWarn = n; process.stderr.write(`[logger] elasticsearch unavailable (${msg}); logs continue on console only\n`); } }
  async flush() {
    if (this.inflight || !this.buf.length) return; this.inflight = true;
    const batch = this.buf.splice(0, 500);
    try {
      if (!this.templated) { const r = await fetch(`${cfg.esUrl}/_index_template/ecomjs-logs`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(TEMPLATE), signal: AbortSignal.timeout(3000) }); this.templated = r.ok; }
      const day = new Date().toISOString().slice(0, 10).replace(/-/g, '.');
      const body = batch.map((l) => `{"index":{"_index":"ecomjs-logs-${day}"}}\n${l}`).join('\n') + '\n';
      const r = await fetch(`${cfg.esUrl}/_bulk`, { method: 'POST', headers: { 'content-type': 'application/x-ndjson' }, body, signal: AbortSignal.timeout(5000) });
      if (!r.ok) this.warn(`HTTP ${r.status}`);
    } catch (err) { this.warn((err as Error).message); } finally { this.inflight = false; }
  }
  override _final(cb: () => void) { clearInterval(this.timer); this.flush().finally(cb); }
}
let es: EsStream | undefined;
export const flushLogs = async () => { await es?.flush(); };

const loggers = new Map<string, Logger>();
export function createLogger(service: string): Logger {
  const hit = loggers.get(service); if (hit) return hit;
  const streams: pino.StreamEntry[] = [{ stream: process.stdout }];
  if (cfg.esEnabled) { es ??= new EsStream(); streams.push({ stream: es }); }
  const l = pino({
    level: process.env.LOG_LEVEL || 'info',
    base: { service, env: cfg.env, host: os.hostname() },
    timestamp: () => `,"@timestamp":"${new Date().toISOString()}"`,
    messageKey: 'msg',
    formatters: { level: (label) => ({ level: label }), log: (o) => maskDeep(o) as Record<string, unknown> },
    mixin: () => { const c = currentContext(); return c ? { correlationId: c.correlationId, userId: c.userId } : {}; },
    hooks: { logMethod(args, method) { if (typeof args[0] === 'string') args[0] = maskText(args[0]); else if (typeof args[1] === 'string') (args as any)[1] = maskText(args[1]); method.apply(this, args as any); } },
  }, pino.multistream(streams));
  loggers.set(service, l); return l;
}

/** Explicit business-event logging: EventCategory / EventAction / EventOutcome (+ readable message). */
export interface EventLog { ok(category: string, action: string, msg: string, extra?: object): void; fail(category: string, action: string, msg: string, extra?: object, err?: unknown): void }
export const events = (log: Logger): EventLog => ({
  ok: (category, action, msg, extra) => log.info({ event: { category, action, outcome: 'success' }, ...extra }, `${category}/${action} success: ${msg}`),
  fail: (category, action, msg, extra, err) => log.error({ event: { category, action, outcome: 'failure' }, ...extra, ...(err ? { error: err } : {}) }, `${category}/${action} failure: ${msg}`),
});
