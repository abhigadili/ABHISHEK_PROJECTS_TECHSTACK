import CircuitBreaker from 'opossum';
import type { Logger } from 'pino';
import { cfg, serviceUrl, ServiceName } from './config';
import { correlationId } from './context';
import { AppError } from './errors';
import { events } from './logger';
import { sleep } from './util';

export interface HttpResult<T = any> { status: number; body: T; headers: Headers }
class Transient extends Error { constructor(public status: number, msg: string) { super(msg); } }

/** HTTP client for service-to-service calls: timeout, retry with exponential backoff (idempotent calls), circuit breaker, correlation id, optional service token. */
export class ServiceClient {
  private breaker: CircuitBreaker<[string, RequestInit & { timeoutMs?: number }], Response>; private ev; private tokenCache?: { token: string; exp: number };
  constructor(private target: ServiceName | string, private log: Logger, private opts: { baseUrl?: string; timeoutMs?: number; retries?: number; clientId?: string } = {}) {
    this.ev = events(log);
    const fire = async (url: string, init: RequestInit & { timeoutMs?: number }) => {
      let res: Response;
      try { res = await fetch(url, { ...init, signal: AbortSignal.timeout(init.timeoutMs ?? this.opts.timeoutMs ?? 6000) }); }
      catch (e) { throw new Transient(0, (e as Error).message); }
      if (res.status >= 500) throw Object.assign(new Transient(res.status, `HTTP ${res.status}`), { response: res });
      return res;
    };
    this.breaker = new CircuitBreaker(fire, { timeout: false, errorThresholdPercentage: 60, volumeThreshold: 6, resetTimeout: 8000, rollingCountTimeout: 20000, name: String(target) });
    this.breaker.on('open', () => this.ev.fail('circuit-breaker', 'open', `circuit to ${target} opened`, { target }));
    this.breaker.on('halfOpen', () => this.ev.ok('circuit-breaker', 'half-open', `circuit to ${target} half-open`, { target }));
    this.breaker.on('close', () => this.ev.ok('circuit-breaker', 'close', `circuit to ${target} closed`, { target }));
  }
  get baseUrl() { return this.opts.baseUrl || serviceUrl(this.target as ServiceName); }

  async serviceToken(): Promise<string> {
    const now = Date.now() / 1000;
    if (this.tokenCache && this.tokenCache.exp - 30 > now) return this.tokenCache.token;
    const body = new URLSearchParams({ grant_type: 'client_credentials', client_id: this.opts.clientId || 'gateway', client_secret: cfg.serviceClientSecret, scope: 'api' });
    const r = await fetch(`${serviceUrl('identity')}/connect/token`, { method: 'POST', body, headers: { 'content-type': 'application/x-www-form-urlencoded' }, signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new AppError(503, 'Service unavailable', 'Could not obtain a service token.');
    const j: any = await r.json(); this.tokenCache = { token: j.access_token, exp: now + (j.expires_in || 600) }; return j.access_token;
  }

  async request<T = any>(method: string, path: string, o: { body?: unknown; token?: string; service?: boolean; headers?: Record<string, string>; retries?: number } = {}): Promise<HttpResult<T>> {
    const headers: Record<string, string> = { accept: 'application/json', ...(o.headers || {}) };
    const cid = correlationId(); if (cid) headers['x-correlation-id'] = cid;
    if (o.service) headers.authorization = `Bearer ${await this.serviceToken()}`; else if (o.token) headers.authorization = `Bearer ${o.token}`;
    let body: string | undefined; if (o.body !== undefined) { body = JSON.stringify(o.body); headers['content-type'] = 'application/json'; }
    const idempotent = ['GET', 'HEAD', 'PUT', 'DELETE'].includes(method);
    const attempts = 1 + (o.retries ?? (idempotent ? this.opts.retries ?? 2 : 0));
    let last: unknown;
    for (let i = 1; i <= attempts; i++) {
      try {
        const res = await this.breaker.fire(`${this.baseUrl}${path}`, { method, headers, body });
        const text = await res.text(); let parsed: any = text; try { parsed = text ? JSON.parse(text) : null; } catch { /* keep text */ }
        return { status: res.status, body: parsed as T, headers: res.headers };
      } catch (e) {
        last = e;
        if ((e as any).code === 'EOPENBREAKER') { this.ev.fail('http-client', 'call', `${method} ${this.target}${path}: circuit open`, { target: String(this.target) }); break; }
        if (i < attempts) { this.ev.fail('http-client', 'retry', `${method} ${this.target}${path} attempt ${i}/${attempts}: ${(e as Error).message}`, { target: String(this.target), attempt: i }); await sleep(200 * 2 ** (i - 1)); }
      }
    }
    this.ev.fail('http-client', 'call', `${method} ${this.target}${path} failed`, { target: String(this.target) }, last);
    throw new AppError(503, 'Service unavailable', `${this.target} is temporarily unavailable.`);
  }
  /** Returns the body for 2xx; maps remote problem-details (4xx) onto an AppError with the same status. */
  async ok<T = any>(method: string, path: string, o: Parameters<ServiceClient['request']>[2] = {}): Promise<T> {
    const r = await this.request<T>(method, path, o);
    if (r.status >= 400) { const b: any = r.body; throw new AppError(r.status, b?.title || 'Error', b?.detail || (typeof b === 'string' ? b : undefined)); }
    return r.body;
  }
}
