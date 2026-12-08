import { Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { GATEWAY, contractOf, sampleOf, typeLabel, type EndpointInfo, type SampleCtx } from '@hrp/api-contract';
import { Api, Host, IconComponent } from '@hrp/ui-angular';

const json = (v: unknown) => JSON.stringify(v, null, 2);
const chipCls = (m: string) => (m === 'GET' ? 'info' : m === 'DELETE' ? 'danger' : 'primary');

const SHARED_CSS = `
  .top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:4px} code.path{font-family:ui-monospace,Menlo,monospace;font-size:13px;background:var(--hrp-surface-2);padding:4px 8px;border-radius:8px;word-break:break-all}
  h4{margin:18px 0 8px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--hrp-text-muted)}
  table.ft{width:100%;border-collapse:collapse;font-size:13px} .ft th{text-align:left;font-size:11.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--hrp-text-muted);padding:6px 10px;background:var(--hrp-surface-2)} .ft td{padding:6px 10px;border-top:1px solid var(--hrp-border);vertical-align:top} .ft td:first-child{font-family:ui-monospace,Menlo,monospace}
  pre{margin:0;max-height:280px;overflow:auto;background:var(--hrp-surface-2);border:1px solid var(--hrp-border);padding:12px 14px;border-radius:10px;font-size:12px;line-height:1.55}
  .box{position:relative} .copy{position:absolute;right:8px;top:8px;z-index:1}
  .none{color:var(--hrp-text-muted);font-size:13px}
  .kv{display:grid;grid-template-columns:150px 1fr;gap:6px 14px;font-size:13px;align-items:baseline} .kv .k{color:var(--hrp-text-muted);font-size:12px} .kv .v{word-break:break-all;min-width:0} .mono{font-family:ui-monospace,Menlo,monospace;font-size:12.5px}
  .panel{border:1px solid var(--hrp-border);border-radius:12px;padding:14px 16px;margin-top:10px;background:var(--hrp-surface)} .panel.try{border-color:var(--hrp-primary);box-shadow:0 0 0 3px var(--hrp-primary-soft)}
  .chips{display:flex;flex-wrap:wrap;gap:6px}
`;
const clip = (host: Host, v: string) => navigator.clipboard?.writeText(v).then(() => host.toast('success', 'Copied'), () => host.toast('warning', 'Copy failed'));


const isIp = (h: string) => /^(\d{1,3}\.){3}\d{1,3}$/.test(h) || h.includes(':');
const privateIp = (h: string) => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h);
const envOf = (u: URL): { label: string; tone: string; resolved: string } => {
  const h = u.hostname;
  if (h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '::1') return { label: 'Local development', tone: 'info', resolved: '127.0.0.1 / ::1 (loopback — this machine)' };
  if (isIp(h)) return privateIp(h) ? { label: 'Private network', tone: 'warning', resolved: `${h} (private address)` } : { label: 'Deployed server', tone: 'success', resolved: `${h} (public address)` };
  if (h.endsWith('.local') || h.endsWith('.internal') || !h.includes('.')) return { label: 'Internal host', tone: 'warning', resolved: 'resolved by DNS at request time (the browser does not expose the IP)' };
  return { label: 'Deployed server', tone: 'success', resolved: 'resolved by DNS at request time (the browser does not expose the IP)' };
};
const redact = (t: string | null) => (t ? `Bearer ${t.slice(0, 12)}…${t.slice(-6)}  (redacted · ${t.length} chars)` : '(no token)');
const parseBody = (txt: string) => { try { return json(JSON.parse(txt)); } catch { return txt; } };

/** One popup for an endpoint: connection + CORS details, a live "Try now" panel, and the full preview (structures + samples). */
@Component({
  selector: 'adm-api-dialog', standalone: true, imports: [FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatProgressSpinnerModule, IconComponent],
  template: `
    <h2 mat-dialog-title>{{ trying() ? 'Try now' : 'Endpoint preview' }}</h2>
    <mat-dialog-content #scroller>
      <div class="top"><span class="hrp-chip" [class]="cls(e.method)">{{ e.method }}</span><code class="path">{{ e.path }}</code></div>
      <div class="hrp-muted" style="font-size:12.5px">Module <strong>{{ e.service }}</strong> · Requires {{ e.auth || 'any authenticated user' }}</div>

      <h4>Request URL &amp; connection</h4>
      <div class="kv">
        <span class="k">Request URL</span><span class="v mono">{{ fullUrl }} <button mat-icon-button aria-label="copy url" style="width:28px;height:28px;padding:2px" (click)="copy(fullUrl)"><hrp-icon name="content_copy" [size]="16" /></button></span>
        <span class="k">Base address</span><span class="v mono">{{ base }}</span>
        <span class="k">Environment</span><span class="v chips"><span class="hrp-chip" [class]="env.tone">{{ env.label }}</span><span class="hrp-chip" [class]="url.protocol === 'https:' ? 'success' : 'warning'">{{ url.protocol === 'https:' ? 'HTTPS (encrypted)' : 'HTTP (not encrypted)' }}</span></span>
        <span class="k">Remote address</span><span class="v mono">{{ url.hostname }}:{{ port }} → {{ env.resolved }}</span>
        <span class="k">Forwarded to</span><span class="v mono">{{ upstream }}</span>
        <span class="k">Browser origin</span><span class="v mono">{{ origin }}</span>
        <span class="k">Cross-origin</span><span class="v"><span class="hrp-chip" [class]="crossOrigin ? 'warning' : 'success'">{{ crossOrigin ? 'Yes — CORS applies' : 'No — same origin' }}</span></span>
      </div>

      <h4>CORS handling (API gateway)</h4>
      <div class="kv">
        <span class="k">Allowed origins</span><span class="v chips">@for (o of cors.allowedOrigins; track o) { <span class="hrp-chip" [class]="o === origin ? 'success' : ''">{{ o }}{{ o === origin ? ' ✓ this page' : '' }}</span> }</span>
        <span class="k">Allowed methods</span><span class="v chips">@for (m of cors.allowedMethods; track m) { <span class="hrp-chip" [class]="m === e.method ? 'success' : ''">{{ m }}</span> }</span>
        <span class="k">Allowed headers</span><span class="v">{{ cors.allowedHeaders.join(', ') }}</span>
        <span class="k">Exposed headers</span><span class="v">{{ cors.exposedHeaders.join(', ') }}</span>
        <span class="k">Credentials</span><span class="v">{{ cors.allowCredentials ? 'Allowed (cookies)' : 'Not allowed — stateless bearer token in the Authorization header' }}</span>
        <span class="k">Preflight cache</span><span class="v">{{ cors.maxAgeSeconds }} s (Access-Control-Max-Age)</span>
        <span class="k">Policy verdict</span><span class="v"><span class="hrp-chip" [class]="policyOk ? 'success' : 'danger'">{{ !crossOrigin ? 'Not needed (same origin)' : policyOk ? 'This page + ' + e.method + ' are allowed' : 'Origin or method not in the allow-list' }}</span></span>
        <span class="k">Live preflight test</span><span class="v">@if (probe() === 'running') { <span class="hrp-muted">testing…</span> } @else { <span class="hrp-chip" [class]="probe() === 'ok' ? 'success' : 'danger'">{{ probeText() }}</span> }</span>
      </div>

      @if (trying()) {
        <div class="panel try" #tryPanel>
          <h4 style="margin-top:0">Try now — real request</h4>
          @if (resolving()) { <div class="hrp-muted" style="display:flex;gap:8px;align-items:center;margin:6px 0"><mat-spinner diameter="16" /> Looking up real data from the backend…</div> }
          @else { <div class="hrp-muted" style="font-size:12.5px">Pre-filled with live records from the HR database where possible — edit anything before sending.</div> }
          @if (params.length) {
            <div class="pgrid" style="margin-top:10px">
              @for (p of params; track p.key) { <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>{{ p.name }} ({{ p.in }}{{ p.required ? ', required' : '' }})</mat-label><input matInput [(ngModel)]="p.value" /></mat-form-field> }
            </div>
          }
          @if (hasBody) { <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:100%;margin-top:10px"><mat-label>Request body (JSON)</mat-label><textarea matInput rows="7" style="font-family:ui-monospace,Menlo,monospace;font-size:12px" [(ngModel)]="body"></textarea></mat-form-field> }
          @if (e.method !== 'GET') { <p class="warn"><hrp-icon name="warning_amber" [size]="18" /><span>This sends a <strong>real {{ e.method }}</strong> request against the live database using <strong>your</strong> permissions; it is audited by the target service.</span></p> }
          <div style="margin-top:12px"><button mat-flat-button [disabled]="busy() || resolving()" (click)="send()">@if (busy()) { <mat-spinner diameter="18" /> } @else { <hrp-icon name="send" /> Send request }</button></div>

          @if (sent(); as r) {
            <h4>Request sent</h4>
            <div class="box"><button mat-icon-button class="copy" aria-label="copy" (click)="copy(r.text)"><hrp-icon name="content_copy" [size]="18" /></button><pre>{{ r.text }}</pre></div>
            <h4>Response <span class="hrp-chip" [class]="ok() ? 'success' : 'danger'" style="margin-left:6px">{{ status() }}</span> <span class="hrp-muted" style="text-transform:none;letter-spacing:0">{{ ms() }} ms</span></h4>
            @if (respMeta()) { <div class="hrp-muted mono" style="font-size:12px;margin-bottom:6px;white-space:pre-wrap">{{ respMeta() }}</div> }
            <div class="box"><button mat-icon-button class="copy" aria-label="copy" (click)="copy(out())"><hrp-icon name="content_copy" [size]="18" /></button><pre>{{ out() }}</pre></div>
          }
        </div>
      }

      @if (c.pathParams.length || c.queryParams.length) {
        <h4>Parameters</h4>
        <table class="ft"><thead><tr><th>Name</th><th>In</th><th>Type</th><th>Required</th></tr></thead><tbody>
          @for (p of c.pathParams; track p.name) { <tr><td>{{ p.name }}</td><td>path</td><td>{{ p.type }}</td><td>yes</td></tr> }
          @for (p of c.queryParams; track p.name) { <tr><td>{{ p.name }}</td><td>query</td><td>{{ p.type }}</td><td>{{ p.required ? 'yes' : 'no' }}{{ p.default ? ' (default ' + p.default + ')' : '' }}</td></tr> }
        </tbody></table>
      }

      <h4>Request structure</h4>
      @if (!e.req) { <div class="none">No request body.</div> }
      @else {
        <div class="hrp-muted" style="font-size:12.5px;margin-bottom:6px">Body: <strong>{{ label(e.req) }}</strong></div>
        @if (c.requestRows.length) {
          <table class="ft"><thead><tr><th>Field</th><th>Type</th><th>Required</th></tr></thead><tbody>
            @for (r of c.requestRows; track $index) { <tr><td [style.padding-left.px]="10 + r.depth * 18">{{ r.name }}</td><td>{{ r.type }}</td><td>{{ r.required ? 'yes' : 'no' }}</td></tr> }
          </tbody></table>
        }
      }

      <h4>Sample request</h4>
      @if (c.requestSample !== undefined) { <div class="box"><button mat-icon-button class="copy" aria-label="copy" (click)="copy(reqText)"><hrp-icon name="content_copy" [size]="18" /></button><pre>{{ reqText }}</pre></div> }
      @else { <div class="none">{{ e.method }} {{ e.path }} — no body. Send the path{{ c.queryParams.length ? ' and query parameters' : '' }} only.</div> }

      <h4>Response structure</h4>
      @if (!e.res) { <div class="none">No response body (empty 2xx).</div> }
      @else {
        <div class="hrp-muted" style="font-size:12.5px;margin-bottom:6px">Returns: <strong>{{ label(e.res) }}</strong></div>
        @if (c.responseRows.length) {
          <table class="ft"><thead><tr><th>Field</th><th>Type</th></tr></thead><tbody>
            @for (r of c.responseRows; track $index) { <tr><td [style.padding-left.px]="10 + r.depth * 18">{{ r.name }}</td><td>{{ r.type }}</td></tr> }
          </tbody></table>
        }
      }

      <h4>Sample response</h4>
      @if (c.responseSample !== undefined) { <div class="box"><button mat-icon-button class="copy" aria-label="copy" (click)="copy(resText)"><hrp-icon name="content_copy" [size]="18" /></button><pre>{{ resText }}</pre></div> }
      @else { <div class="none">204 No Content</div> }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Close</button>
      @if (!trying()) { <button mat-flat-button (click)="startTry()"><hrp-icon name="play_arrow" /> Try now</button> }
    </mat-dialog-actions>`,
  styles: [SHARED_CSS + `:host{display:block} .pgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px} .warn{display:flex;gap:10px;align-items:center;margin:12px 0 0;padding:10px 12px;border-radius:10px;background:var(--hrp-warning-soft);color:var(--hrp-warning);font-size:12.5px}`],
})
export class ApiDialog {
  data = inject<{ ep: EndpointInfo; tryNow: boolean }>(MAT_DIALOG_DATA);
  e = this.data.ep;
  private api = inject(Api);
  private host = inject(Host);
  @ViewChild('scroller', { read: ElementRef }) scroller?: ElementRef<HTMLElement>;
  c = contractOf(this.e);
  reqText = this.c.requestSample === undefined ? '' : typeof this.c.requestSample === 'string' ? this.c.requestSample : json(this.c.requestSample);
  resText = this.c.responseSample === undefined ? '' : json(this.c.responseSample);
  cls = chipCls; label = typeLabel;

  base = this.host.apiBase.replace(/\/$/, '');
  fullUrl = this.base + this.e.path;
  url = new URL(this.base || location.origin);
  port = this.url.port || (this.url.protocol === 'https:' ? '443' : '80');
  env = envOf(this.url);
  origin = location.origin;
  crossOrigin = this.url.origin !== location.origin;
  cors = GATEWAY.cors;
  policyOk = !this.crossOrigin || (this.cors.allowedOrigins.includes(this.origin) && this.cors.allowedMethods.includes(this.e.method));
  upstream = (() => {
    const hit = GATEWAY.routes.find((r) => r.paths.some((p) => this.e.path === p || this.e.path.startsWith(p + '/')));
    return hit ? `${hit.target}  (gateway route “${hit.id}”)` : 'handled by the gateway itself';
  })();
  probe = signal<'running' | 'ok' | 'blocked'>('running'); probeText = signal('');

  hasBody = !!this.e.req && this.e.req !== 'multipart:file';
  params = (this.e.params ?? []).map((p) => ({ ...p, key: p.in + p.name, value: p.default ?? '' }));
  body = '{}';
  trying = signal(false); resolving = signal(false); busy = signal(false);
  status = signal(''); ok = signal(true); ms = signal(0); out = signal(''); respMeta = signal('');
  sent = signal<{ text: string } | null>(null);
  private prefilled = false;

  constructor() { this.runProbe(); if (this.data.tryNow) queueMicrotask(() => this.startTry()); }

  copy(v: string) { clip(this.host, v); }

  /** Real CORS preflight against the gateway: a cross-origin request with Authorization + JSON headers forces the browser to send OPTIONS first. */
  private async runProbe() {
    if (!this.crossOrigin) { this.probe.set('ok'); this.probeText.set('Same origin — no preflight needed'); return; }
    const t0 = performance.now();
    try {
      const r = await fetch(this.base + '/ping', { method: this.e.method, headers: { Authorization: 'Bearer cors-probe', 'Content-Type': 'application/json', Accept: 'application/json' }, body: ['GET', 'DELETE'].includes(this.e.method) ? undefined : '{}' });
      this.probe.set('ok'); this.probeText.set(`Preflight passed (${this.e.method} + Authorization + Content-Type allowed) · probe returned ${r.status} in ${Math.round(performance.now() - t0)} ms`);
    } catch { this.probe.set('blocked'); this.probeText.set('Blocked by the browser — CORS rejected, or the gateway is unreachable'); }
  }

  async startTry() {
    this.trying.set(true);
    if (!this.prefilled) { this.prefilled = true; this.resolving.set(true); await this.prefill(); }
    setTimeout(() => this.scroller?.nativeElement.querySelector('.panel.try')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  }

  private firstId = (v: any): any => { const arr = Array.isArray(v) ? v : v?.content; return Array.isArray(arr) ? arr[0] : undefined; };
  /** Real ids from the backend: employee, plus the first row of each parent collection of the path (left to right). */
  private async prefill() {
    const ctx: SampleCtx = {};
    const emp = this.firstId(await this.api.safe<any>('/api/v1/employees', { size: 1 }));
    if (emp?.id) { ctx['employeeId'] = emp.id; ctx['managerId'] = emp.id; ctx['id'] = emp.id; }
    const me = this.host.user();
    if (me?.employeeId) ctx['employeeId'] = me.employeeId;
    let path = this.e.path;
    for (const p of this.params.filter((x) => x.in === 'path')) {
      const idx = path.indexOf(`{${p.name}}`);
      const prefix = path.slice(0, idx).replace(/\/$/, '');
      let v: string | undefined;
      if (p.name === 'collection') { const cols = await this.api.safe<any[]>(prefix + '/collections'); v = cols?.[0]?.name; }
      else if (/employee/i.test(p.name) && ctx['employeeId']) v = String(ctx['employeeId']);
      else { const row = this.firstId(await this.api.safe<any>(prefix, { size: 1 })); v = row?.id ?? row?.code ?? (row && typeof row === 'string' ? row : undefined); }
      if (v) { p.value = String(v); path = path.replace(`{${p.name}}`, String(v)); }
    }
    for (const p of this.params.filter((x) => x.in === 'query' && !x.value)) {
      const s = sampleOf(p.type, ctx, p.name);
      if (p.required && s !== null && typeof s !== 'object') p.value = String(s);
    }
    if (this.hasBody) this.body = json(sampleOf(this.e.req, ctx));
    this.resolving.set(false);
  }

  async send() {
    const missing = this.params.filter((p) => p.required && !String(p.value).trim());
    if (missing.length) { this.host.toast('warning', `Fill in: ${missing.map((m) => m.name).join(', ')}`); return; }
    let path = this.e.path;
    for (const p of this.params.filter((x) => x.in === 'path')) path = path.replace(`{${p.name}}`, encodeURIComponent(String(p.value)));
    if (/\{[^}]+\}/.test(path)) { this.host.toast('warning', 'Replace the remaining {placeholders} first'); return; }
    if (this.e.req === 'multipart:file') { this.host.toast('info', 'File uploads are not supported from this console'); return; }
    const q = this.params.filter((x) => x.in === 'query' && String(x.value).trim()).map((x) => `${encodeURIComponent(x.name)}=${encodeURIComponent(String(x.value))}`).join('&');
    const url = this.base + path + (q ? `?${q}` : '');
    let payload: string | undefined;
    if (this.hasBody) { try { payload = JSON.stringify(this.body.trim() ? JSON.parse(this.body) : {}); } catch { this.host.toast('warning', 'The request body is not valid JSON'); return; } }
    const session = this.host.ctx.session;
    const build = (t: string | null) => ({ Accept: 'application/json', ...(payload !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(t ? { Authorization: `Bearer ${t}` } : {}) });
    let token = session.accessToken();
    this.busy.set(true);
    const t0 = performance.now();
    try {
      let res = await fetch(url, { method: this.e.method, headers: build(token), body: payload });
      if (res.status === 401 && !path.includes('/auth/')) { const nt = await session.refresh(); if (nt) { token = nt; res = await fetch(url, { method: this.e.method, headers: build(token), body: payload }); } }
      const text = await res.text();
      const hdrs = build(token);
      this.sent.set({ text: `${this.e.method} ${url}\nHost: ${new URL(url).host}\nOrigin: ${this.origin}\n` + Object.entries(hdrs).map(([k, v]) => `${k}: ${k === 'Authorization' ? redact(token) : v}`).join('\n') + (payload !== undefined ? `\n\n${parseBody(payload)}` : '') });
      this.ok.set(res.ok); this.status.set(`${res.status} ${res.statusText || (res.ok ? 'OK' : 'Error')}`.trim());
      const meta = [...res.headers.entries()].map(([k, v]) => `${k}: ${v}`);
      this.respMeta.set(meta.join('\n'));
      this.out.set(text ? parseBody(text) : '(empty response body)');
    } catch (err: any) {
      this.sent.set({ text: `${this.e.method} ${url}\nOrigin: ${this.origin}\nAuthorization: ${redact(token)}${payload !== undefined ? `\n\n${parseBody(payload)}` : ''}` });
      this.ok.set(false); this.status.set('Network / CORS error'); this.respMeta.set('');
      this.out.set(`The browser could not complete the request: ${err?.message ?? err}\nCheck that the gateway at ${this.base} is running and allows origin ${this.origin}.`);
    } finally { this.ms.set(Math.round(performance.now() - t0)); this.busy.set(false); setTimeout(() => this.scroller?.nativeElement.querySelector('.panel.try h4:nth-of-type(2)')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
  }
}
