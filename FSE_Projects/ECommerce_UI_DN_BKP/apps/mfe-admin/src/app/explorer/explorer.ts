import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { EndpointInfo } from '@ecom/api-contract';
import { ENDPOINTS } from '@ecom/api-contract/endpoints';
import { buildCurl, copyText, downloadText, jsonHtml } from '@ecom/ui-core';
import { fmtDate } from '@ecom/i18n';
import { DialogComponent, HtmlPipe, Host, IconComponent, PageHeaderComponent, TPipe } from '@ecom/ui-angular';
import { HistoryEntry, authLabel, authTone, flatten, harvestIds, isDestructive, loadHistory, previewOnlyReason, sampleValue, saveHistory, suggestPath } from './helpers';

interface TryState { e: EndpointInfo; path: Record<string, string>; query: Record<string, string>; header: Record<string, string>; body: string; sendToken: boolean; file: File | null; confirm: boolean; running: boolean; result: null | { status: number; statusText: string; ms: number; headers: Record<string, string>; bodyHtml: string; bodyText: string; correlationId: string; url: string }; error: string }
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

@Component({
  selector: 'ecom-explorer', standalone: true, imports: [FormsModule, DialogComponent, HtmlPipe, IconComponent, PageHeaderComponent, TPipe],
  template: `
  <ecom-page-header title="API Explorer" subtitle="Every endpoint the platform exposes through the gateway — preview it or call it live"><span class="badge accent">{{ filtered().length }} / {{ all.length }} {{ 'operations' | t }}</span><button class="btn" (click)="showHistory.set(!showHistory())"><ecom-icon name="clock" [size]="16"/>{{ 'History' | t }} ({{ history().length }})</button></ecom-page-header>
  <div class="card mb-2"><div class="row">
    <div style="position:relative;flex:1 1 260px"><span style="position:absolute;left:12px;top:11px;color:var(--text-muted)"><ecom-icon name="search" [size]="18"/></span><input class="input" style="padding-left:38px" type="search" [attr.aria-label]="'Search endpoints' | t" [placeholder]="'Search path, summary, id…' | t" [ngModel]="q()" (ngModelChange)="q.set($event)"/></div>
    <select class="select" style="width:auto" [attr.aria-label]="'Service' | t" [ngModel]="svc()" (ngModelChange)="svc.set($event)"><option value="">{{ 'All services' | t }}</option>@for (s of services; track s.id) { <option [value]="s.id">{{ s.label }} ({{ s.n }})</option> }</select>
    <select class="select" style="width:auto" [attr.aria-label]="'Access' | t" [ngModel]="auth()" (ngModelChange)="auth.set($event)"><option value="">{{ 'Any access' | t }}</option><option value="anonymous">{{ 'Public' | t }}</option><option value="user">{{ 'Signed-in user' | t }}</option><option value="staff">{{ 'Staff / Admin' | t }}</option><option value="preview">{{ 'Preview only' | t }}</option></select>
    <div class="row" style="gap:6px" role="group" [attr.aria-label]="'HTTP method' | t">@for (m of methods; track m) { <button class="chip" [attr.aria-pressed]="method() === m" [style.border-color]="method() === m ? 'var(--accent-ui)' : null" (click)="method.set(method() === m ? '' : m)"><span class="mtd" [class]="'mtd ' + m">{{ m }}</span></button> }</div></div></div>
  @if (showHistory()) { <section class="card mb-2" aria-label="History"><div class="row mb-1"><h3 style="margin:0">{{ 'Recent calls' | t }}</h3><span class="spacer"></span><button class="btn sm" (click)="clearHistory()">{{ 'Clear' | t }}</button></div>
    @if (!history().length) { <p class="muted">{{ 'Nothing yet — use “Try it out” on any endpoint.' | t }}</p> }
    <div class="table-wrap"><table class="table"><tbody>@for (h of history(); track h.ts) { <tr><td class="nowrap small">{{ date(h.ts) }}</td><td><span [class]="'mtd ' + h.method">{{ h.method }}</span></td><td class="mono small">{{ h.url }}</td><td><span class="badge" [class.ok]="h.status >= 200 && h.status < 300" [class.err]="h.status >= 400 || h.status === 0" [class.warn]="h.status >= 300 && h.status < 400">{{ h.status || 'ERR' }}</span></td><td class="small muted">{{ h.ms }} ms</td><td class="right"><button class="btn sm" (click)="reopen(h)">{{ 'Open' | t }}</button></td></tr> }</tbody></table></div></section> }
  <div class="col" style="gap:8px">
   @for (e of filtered(); track e.id) {
    <article class="card ep"><div class="row nowrap" style="gap:10px"><span [class]="'mtd ' + e.method">{{ e.method }}</span><div style="min-width:0;flex:1"><div class="mono" style="word-break:break-all;font-weight:650">{{ e.path }}</div><div class="small muted" style="overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">{{ short(e.summary) }}</div></div>
      <div class="row" style="gap:6px;flex:none"><span class="badge desktop-only">{{ e.serviceLabel }}</span><span class="badge" [class]="'badge ' + tone(e.auth)">{{ label(e.auth) | t }}</span><button class="btn sm" (click)="preview.set(e)"><ecom-icon name="eye" [size]="14"/>{{ 'Preview' | t }}</button>
        @if (only(e); as why) { <span class="badge" [attr.title]="why">{{ 'Preview only' | t }}</span> } @else { <button class="btn sm primary" (click)="openTry(e)"><ecom-icon name="play" [size]="14"/>{{ 'Try it out' | t }}</button> }</div></div></article>
   } @empty { <div class="empty"><h3>{{ 'No endpoints match your filters' | t }}</h3></div> }</div>

  @if (preview(); as e) { <ecom-dialog [title]="e.method + ' ' + e.path" size="xl" (closed)="preview.set(null)">
    <div class="row mb-1"><span [class]="'mtd ' + e.method">{{ e.method }}</span><span class="badge">{{ e.serviceLabel }}</span><span class="badge" [class]="'badge ' + tone(e.auth)">{{ label(e.auth) | t }}</span>@if (only(e); as why) { <span class="badge warn">{{ 'Preview only' | t }}</span> }<span class="spacer"></span><button class="btn sm" (click)="preview.set(null); openTryIf(e)" [disabled]="!!only(e)"><ecom-icon name="play" [size]="14"/>{{ 'Try it out' | t }}</button></div>
    <p style="white-space:pre-line">{{ clean(e.summary) }}</p>@if (only(e); as why) { <div class="alert warn mb-2"><div class="grow">{{ why | t }}</div></div> }
    <h4>{{ 'Request URL' | t }}</h4><div class="code" style="white-space:pre-wrap"><div>{{ e.method }} {{ e.url.gateway }}   <span class="muted">← {{ 'via gateway' | t }}</span></div>@if (!e.internal) { <div>{{ e.method }} {{ e.url.service }}   <span class="muted">← {{ 'direct to service (internal use)' | t }}</span></div> }</div>
    <h4>{{ 'Headers' | t }}</h4><table class="table"><tbody><tr><td class="mono">Authorization</td><td>{{ e.auth === 'anonymous' ? ('Not required' | t) : bearer }}</td></tr>@if (e.body) { <tr><td class="mono">Content-Type</td><td class="mono">{{ e.body.contentType }}</td></tr> }<tr><td class="mono">Accept</td><td class="mono">application/json</td></tr><tr><td class="mono">X-Correlation-Id</td><td>{{ 'Optional — echoed back and written to the logs' | t }}</td></tr>@for (p of e.params; track p.name) { @if (p.in === 'header') { <tr><td class="mono">{{ p.name }}</td><td>{{ p.description }}</td></tr> } }</tbody></table>
    @if (params(e).length) { <h4>{{ 'Parameters' | t }}</h4><div class="table-wrap"><table class="table"><thead><tr><th>{{ 'Name' | t }}</th><th>{{ 'In' | t }}</th><th>{{ 'Type' | t }}</th><th>{{ 'Required' | t }}</th><th>{{ 'Description' | t }}</th></tr></thead><tbody>@for (p of params(e); track p.name + p.in) { <tr><td class="mono">{{ p.name }}</td><td><span class="badge">{{ p.in }}</span></td><td class="mono small">{{ p.type }}{{ p.enum ? ' · ' + p.enum.join('|') : '' }}</td><td>{{ p.required ? '✓' : '—' }}</td><td>{{ p.description }}</td></tr> }</tbody></table></div> }
    @if (e.body) { <h4>{{ 'Request body' | t }} <span class="badge">{{ e.body.contentType }}</span> @if (e.body.required) { <span class="badge warn">{{ 'required' | t }}</span> }</h4>
      @if (!e.body.isFile) { <div class="table-wrap"><table class="table"><thead><tr><th>{{ 'Field' | t }}</th><th>{{ 'Type' | t }}</th><th>{{ 'Req.' | t }}</th><th>{{ 'Description' | t }}</th></tr></thead><tbody>@for (r of rows(e.body.schema); track r.path) { <tr><td class="mono">{{ r.path }}</td><td class="mono small">{{ r.type }}</td><td>{{ r.required ? '✓' : '' }}</td><td>{{ r.description }} <span class="muted small">{{ r.extra }}</span></td></tr> }</tbody></table></div> }
      <div class="small muted mt-1">{{ 'Example' | t }}</div><pre class="code" [innerHTML]="json(e.body.example) | html"></pre> }
    <h4>{{ 'Responses' | t }}</h4>@for (r of e.responses; track r.status) { <div class="card mb-1"><div class="row"><span class="badge" [class.ok]="r.status.startsWith('2')" [class.err]="r.status.startsWith('4') || r.status.startsWith('5')">{{ r.status }}</span><span>{{ r.description }}</span></div>
      @if (r.schema) { <details class="mt-1"><summary>{{ 'Schema' | t }}</summary><div class="table-wrap"><table class="table"><tbody>@for (x of rows(r.schema); track x.path) { <tr><td class="mono">{{ x.path }}</td><td class="mono small">{{ x.type }}</td><td>{{ x.description }}</td></tr> }</tbody></table></div></details> }
      @if (r.example) { <details class="mt-1" [open]="r.status.startsWith('2')"><summary>{{ 'Example response' | t }}</summary><pre class="code" [innerHTML]="json(r.example) | html"></pre></details> } </div> }
    <h4>{{ 'Usage' | t }}</h4><div class="small muted mb-1">{{ usage(e) }}</div><pre class="code">{{ snippet(e) }}</pre><div class="small muted mt-1">curl</div><pre class="code">{{ curl(e) }}</pre>
    <ng-container footer><button class="btn" (click)="copy(curl(e))"><ecom-icon name="copy" [size]="14"/>{{ 'Copy curl' | t }}</button><button class="btn primary" (click)="preview.set(null)">{{ 'Close' | t }}</button></ng-container></ecom-dialog> }

  @if (tr(); as s) { <ecom-dialog [title]="'Try it out — ' + s.e.method + ' ' + s.e.path" size="xl" (closed)="tr.set(null)">
    <div class="row mb-1"><span [class]="'mtd ' + s.e.method">{{ s.e.method }}</span><span class="badge" [class]="'badge ' + tone(s.e.auth)">{{ label(s.e.auth) | t }}</span><span class="small muted mono" style="word-break:break-all">{{ finalUrl(s) }}</span></div>
    <div class="grid cols-2" style="align-items:start"><div class="col">
      @if (s.e.auth !== 'anonymous') { <label class="check"><input type="checkbox" [(ngModel)]="s.sendToken"/> {{ 'Send my access token (Authorization: Bearer …)' | t }}</label> }
      @for (p of params(s.e); track p.name + p.in) { <div class="field"><label [for]="'p' + p.name">{{ p.name }} <span class="badge" style="margin-left:4px">{{ p.in }}</span>@if (p.required) { <span aria-hidden="true"> *</span> }</label>
        @if (p.enum) { <select class="select" [id]="'p' + p.name" [ngModel]="get(s, p)" (ngModelChange)="set(s, p, $event)"><option value="">—</option>@for (o of p.enum; track o) { <option [value]="o">{{ o }}</option> }</select> } @else { <input class="input mono" [id]="'p' + p.name" [ngModel]="get(s, p)" (ngModelChange)="set(s, p, $event)" [placeholder]="p.example !== undefined ? ('e.g. ' + p.example) : p.type"/> }<span class="hint">{{ p.description }}</span></div> }
      @if (s.e.body) { @if (s.e.body.isFile) { <div class="field"><label for="file">{{ 'File' | t }} *</label><input id="file" class="input" type="file" (change)="s.file = $any($event.target).files?.[0] ?? null"/></div> } @else { <div class="field"><label for="body">{{ 'Request body' | t }} <span class="badge">{{ s.e.body.contentType }}</span></label><textarea id="body" class="textarea mono" rows="12" spellcheck="false" [(ngModel)]="s.body" style="font-size:.84rem"></textarea><span class="hint">{{ 'Edit the sample before sending.' | t }}</span></div> } }
      @if (s.error) { <div class="alert err" role="alert"><div class="grow">{{ s.error }}</div></div> }
      @if (s.confirm) { <div class="alert warn" role="alert"><ecom-icon name="alert"/><div class="grow"><strong>{{ s.e.method }} {{ 'changes data.' | t }}</strong> {{ 'Send this request to the live backend?' | t }}<div class="row mt-1"><button class="btn sm danger" (click)="run(s, true)">{{ 'Yes, send it' | t }}</button><button class="btn sm" (click)="s.confirm = false">{{ 'Cancel' | t }}</button></div></div></div> }
      <div class="row"><button class="btn primary" [disabled]="s.running" (click)="run(s)">@if (s.running) { <span class="spinner"></span> } @else { <ecom-icon name="send" [size]="16"/> }{{ 'Try now' | t }}</button><button class="btn" (click)="reset(s)">{{ 'Reset sample' | t }}</button></div></div>
    <div class="col" aria-live="polite"><h4 style="margin:0">{{ 'Response' | t }}</h4>
      @if (!s.result && !s.running) { <div class="empty" style="padding:28px 8px"><p>{{ 'Press “Try now” to see the real response here.' | t }}</p></div> }
      @if (s.running) { <div class="skeleton" style="height:160px"></div> }
      @if (s.result; as r) { <div class="row"><span class="badge" [class.ok]="r.status >= 200 && r.status < 300" [class.err]="r.status >= 400 || r.status === 0" [class.warn]="r.status >= 300 && r.status < 400" style="font-size:.9rem">{{ r.status || 'Network error' }} {{ r.statusText }}</span><span class="small muted">{{ r.ms }} ms</span>@if (r.correlationId) { <span class="small muted mono">{{ r.correlationId }}</span> }</div>
        <pre class="code" style="max-height:340px" [innerHTML]="r.bodyHtml | html"></pre>
        <details><summary>{{ 'Response headers' | t }}</summary><pre class="code">{{ headersText(r.headers) }}</pre></details>
        <div class="row"><button class="btn sm" (click)="copy(r.bodyText)"><ecom-icon name="copy" [size]="14"/>{{ 'Copy response' | t }}</button><button class="btn sm" (click)="copy(curlFor(s))"><ecom-icon name="terminal" [size]="14"/>{{ 'Copy curl' | t }}</button><button class="btn sm" (click)="download(s)"><ecom-icon name="download" [size]="14"/>{{ 'Download' | t }}</button></div> } </div></div>
    <ng-container footer><button class="btn primary" (click)="tr.set(null)">{{ 'Close' | t }}</button></ng-container></ecom-dialog> }`,
  styles: [`.mtd{display:inline-block;min-width:58px;text-align:center;padding:2px 8px;border-radius:6px;font-weight:800;font-size:.72rem;letter-spacing:.04em;color:#fff;background:var(--text-muted)} .mtd.GET{background:#0b6bcb} .mtd.POST{background:#1a7f37} .mtd.PUT{background:#9a6700} .mtd.PATCH{background:#7d4ac9} .mtd.DELETE{background:#c62828} h4{margin:18px 0 8px}`],
})
export class ExplorerComponent {
  bearer = 'Bearer <access_token>'; host = inject(Host); all = ENDPOINTS as EndpointInfo[]; methods = METHODS;
  q = signal(''); svc = signal(''); auth = signal(''); method = signal(''); preview = signal<EndpointInfo | null>(null); tr = signal<TryState | null>(null); history = signal<HistoryEntry[]>(loadHistory()); showHistory = signal(false);
  services = Object.values(this.all.reduce((a, e) => { (a[e.service] ??= { id: e.service, label: e.serviceLabel, n: 0 }).n++; return a; }, {} as Record<string, { id: string; label: string; n: number }>));
  filtered = computed(() => { const q = this.q().toLowerCase().trim(), a = this.auth(), m = this.method(), s = this.svc(); return this.all.filter((e) => (!s || e.service === s) && (!m || e.method === m) && (!a || (a === 'staff' ? /Staff|AdminOnly|Service/.test(e.auth) : a === 'preview' ? !!previewOnlyReason(e) : e.auth === a)) && (!q || (e.path + ' ' + e.summary + ' ' + e.id + ' ' + e.tag).toLowerCase().includes(q))); });
  tone = authTone; label = authLabel; only = previewOnlyReason; json = (v: unknown) => jsonHtml(v); rows = (s: any) => flatten(s); date = (t: number) => fmtDate(new Date(t), true);
  short = (s: string) => s.replace(/\s+/g, ' ').trim(); clean = (s: string) => s.replace(/\r/g, '').replace(/\n\s+/g, '\n').trim();
  params = (e: EndpointInfo) => e.params.filter((p) => p.in !== 'header' && p.in !== 'cookie').concat(e.params.filter((p) => p.in === 'header'));
  headersText = (h: Record<string, string>) => Object.entries(h).map(([k, v]) => `${k}: ${v}`).join('\n');

  usage(e: EndpointInfo) { const who = e.auth === 'anonymous' ? 'No sign-in needed.' : e.auth === 'user' ? 'Requires a signed-in user (any role).' : e.auth.includes('AdminOnly') ? 'Requires the Admin role.' : e.auth.includes('Staff') ? 'Requires the Admin or Manager role.' : 'Service-to-service only.'; return `${who} ${isDestructive(e) ? 'This operation changes data.' : 'Read-only / side-effect free.'}`; }
  snippet(e: EndpointInfo) { const args: string[] = []; const p = e.params.filter((x) => x.in === 'path'), q = e.params.filter((x) => x.in === 'query'); if (p.length) args.push(`path: { ${p.map((x) => `${x.name}: '…'`).join(', ')} }`); if (q.length) args.push(`query: { ${q.slice(0, 4).map((x) => `${x.name}: …`).join(', ')} }`); if (e.body) args.push(e.body.isFile ? 'form: formData' : 'body: { … }'); return `import { api } from '@ecom/api-contract';\n\nconst result = await api.${e.service}.${e.name}(${args.length ? '{ ' + args.join(', ') + ' }' : ''});`; }
  private sample(e: EndpointInfo) { const o: Record<string, string> = {}; for (const p of e.params.filter((x) => x.in === 'path')) o[p.name] = suggestPath(e, p.name) || sampleValue(p); return o; }
  curl(e: EndpointInfo) { const h: Record<string, string> = { Accept: 'application/json' }; if (e.auth !== 'anonymous') h['Authorization'] = 'Bearer <access_token>'; if (e.body && !e.body.isFile) h['Content-Type'] = e.body.contentType; return buildCurl(e.method, e.url.gateway, h, e.body?.example, !!e.body?.isFile); }

  openTry(e: EndpointInfo, h?: HistoryEntry) {
    const path = h?.path ?? this.sample(e); const query: Record<string, string> = h?.query ?? {}; const header: Record<string, string> = h?.header ?? {};
    if (!h) for (const p of e.params) { if (p.in === 'query') { const v = p.required ? sampleValue(p) : p.default !== undefined ? String(p.default) : ''; if (v || p.required) query[p.name] = v; } else if (p.in === 'header') header[p.name] = sampleValue(p); }
    this.tr.set({ e, path, query, header, body: h?.body ?? (e.body && !e.body.isFile ? JSON.stringify(this.fixSample(e), null, 2) : ''), sendToken: e.auth !== 'anonymous', file: null, confirm: false, running: false, result: null, error: '' });
  }
  openTryIf(e: EndpointInfo) { if (!this.only(e)) this.openTry(e); }
  private fixSample(e: EndpointInfo) { return e.body!.example; }
  reopen(h: HistoryEntry) { const e = this.all.find((x) => x.id === h.id); if (e) { this.showHistory.set(false); this.openTry(e, h); } }
  reset(s: TryState) { s.body = s.e.body && !s.e.body.isFile ? JSON.stringify(s.e.body.example, null, 2) : ''; s.error = ''; s.result = null; }
  get(s: TryState, p: { in: string; name: string }) { return (p.in === 'path' ? s.path : p.in === 'query' ? s.query : s.header)[p.name] ?? ''; }
  set(s: TryState, p: { in: string; name: string }, v: string) { (p.in === 'path' ? s.path : p.in === 'query' ? s.query : s.header)[p.name] = v; }
  finalUrl(s: TryState) { return s.e.url.gateway.replace(/\{(\w+)\}/g, (_, k) => encodeURIComponent(s.path[k] || `{${k}}`)) + this.qs(s); }
  private qs(s: TryState) { const u = new URLSearchParams(); for (const [k, v] of Object.entries(s.query)) if (v !== '') u.append(k, v); const t = u.toString(); return t ? '?' + t : ''; }
  curlFor(s: TryState) { const h: Record<string, string> = { Accept: 'application/json', ...Object.fromEntries(Object.entries(s.header).filter(([, v]) => v)) }; if (s.sendToken && s.e.auth !== 'anonymous') h['Authorization'] = 'Bearer <access_token>'; if (s.e.body && !s.e.body.isFile) h['Content-Type'] = s.e.body.contentType; return buildCurl(s.e.method, this.finalUrl(s), h, s.body || undefined, !!s.e.body?.isFile); }
  async run(s: TryState, confirmed = false) {
    s.error = ''; const missing = s.e.params.filter((p) => p.in === 'path' && !s.path[p.name]?.trim()); if (missing.length) { s.error = this.host.t('Fill in the path parameter(s): {n}', { n: missing.map((m) => m.name).join(', ') }); return; }
    let body: unknown; if (s.e.body && !s.e.body.isFile && s.body.trim()) { try { body = JSON.parse(s.body); } catch (e: any) { s.error = this.host.t('The request body is not valid JSON: {m}', { m: e.message }); return; } }
    if (s.e.body?.isFile && !s.file) { s.error = this.host.t('Choose a file first'); return; }
    if (isDestructive(s.e) && !confirmed) { s.confirm = true; return; }
    s.confirm = false; s.running = true; s.result = null;
    const url = s.e.path.replace(/\{(\w+)\}/g, (_, k) => encodeURIComponent(s.path[k])) + this.qs(s); const headers: Record<string, string> = Object.fromEntries(Object.entries(s.header).filter(([, v]) => v)); if (!s.sendToken && s.e.auth !== 'anonymous') headers['Authorization'] = ''; if (s.e.auth === 'anonymous') headers['Authorization'] = '';
    if (s.e.body && !s.e.body.isFile) headers['Content-Type'] = s.e.body.contentType;
    let form: FormData | undefined; if (s.e.body?.isFile && s.file) { form = new FormData(); form.append('file', s.file); }
    const r = await this.host.ctx.rawHttp({ method: s.e.method, url, headers, body, form, operation: s.e.id });
    const text = typeof r.body === 'string' ? r.body : JSON.stringify(r.body, null, 2) ?? '';
    s.result = { status: r.status, statusText: r.statusText, ms: r.ms, headers: r.headers, bodyText: text, bodyHtml: r.body === null || r.body === '' ? '<span class="muted">(empty body)</span>' : jsonHtml(r.body), correlationId: r.correlationId, url }; s.running = false;
    if (r.status >= 200 && r.status < 300) harvestIds(s.e, r.body);
    const entry: HistoryEntry = { ts: Date.now(), id: s.e.id, method: s.e.method, url, status: r.status, ms: r.ms, path: { ...s.path }, query: { ...s.query }, header: { ...s.header }, body: s.body, preview: text.slice(0, 200) };
    this.history.update((h) => { const n = [entry, ...h].slice(0, 30); saveHistory(n); return n; });
  }
  async copy(t: string) { (await copyText(t)) ? this.host.toast('success', this.host.t('Copied to clipboard')) : this.host.toast('error', this.host.t('Copy failed')); }
  download(s: TryState) { downloadText(`${s.e.id}-${s.result!.status}.json`, s.result!.bodyText); }
  clearHistory() { saveHistory([]); this.history.set([]); }
}
