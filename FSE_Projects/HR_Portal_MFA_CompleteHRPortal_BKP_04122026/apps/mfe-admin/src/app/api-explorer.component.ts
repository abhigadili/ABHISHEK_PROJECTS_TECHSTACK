import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ENDPOINTS, type EndpointInfo } from '@hrp/api-contract';
import { Api, Host, IconComponent, PageHeaderComponent, StatCardComponent } from '@hrp/ui-angular';

/** Admin-only endpoint inventory with integration coverage + a controlled "try it" console (never bypasses auth). */
@Component({
  selector: 'adm-api-explorer', standalone: true, imports: [FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, PageHeaderComponent, IconComponent, StatCardComponent],
  template: `<div class="hrp-page"><hrp-page-header title="API Explorer & Endpoint Coverage" subtitle="Every backend endpoint, the micro-frontend page that uses it, and a safe console for GET/POST requests under your own permissions." />
    <div class="hrp-grid cols-4">
      <hrp-stat-card label="Endpoints" [value]="all.length" icon="api" />
      <hrp-stat-card label="Integrated in UI" [value]="count('integrated')" tone="success" icon="check_circle" [hint]="pct()" />
      <hrp-stat-card label="Partial" [value]="count('partial')" tone="warning" icon="timelapse" />
      <hrp-stat-card label="Not integrated" [value]="count('not-integrated')" tone="danger" icon="block" />
    </div>
    <div class="hrp-card flush">
      <div class="hrp-row" style="padding:14px;flex-wrap:wrap">
        <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:280px"><mat-label>Search path or page</mat-label><input matInput [ngModel]="q()" (ngModelChange)="q.set($event)" /></mat-form-field>
        <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:200px"><mat-label>Module</mat-label><mat-select [ngModel]="svc()" (ngModelChange)="svc.set($event)"><mat-option value="">All</mat-option>@for (s of services; track s) { <mat-option [value]="s">{{ s }}</mat-option> }</mat-select></mat-form-field>
        <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:180px"><mat-label>Status</mat-label><mat-select [ngModel]="st()" (ngModelChange)="st.set($event)"><mat-option value="">All</mat-option><mat-option value="integrated">Integrated</mat-option><mat-option value="partial">Partial</mat-option><mat-option value="not-integrated">Not integrated</mat-option></mat-select></mat-form-field>
        <span class="hrp-spacer"></span><span class="hrp-muted">{{ rows().length }} shown</span>
      </div>
      <div class="hrp-table-wrap" style="max-height:60vh"><table class="hrp-table"><thead><tr><th>Method</th><th>Path</th><th>Module</th><th>Requires</th><th>Frontend</th><th>Status</th><th></th></tr></thead>
        <tbody>@for (e of rows(); track e.method + e.path) { <tr><td><span class="hrp-chip" [class]="e.method === 'GET' ? 'info' : e.method === 'DELETE' ? 'danger' : 'primary'">{{ e.method }}</span></td><td style="font-family:monospace;font-size:12.5px">{{ e.path }}</td><td>{{ e.service }}</td><td style="max-width:220px;font-size:12px" class="hrp-muted">{{ e.auth || 'authenticated' }}</td><td>{{ e.frontend }}</td>
          <td><span class="hrp-chip" [class]="e.status === 'integrated' ? 'success' : e.status === 'partial' ? 'warning' : 'danger'" [title]="e.note ?? ''">{{ e.status }}</span></td><td><button mat-button (click)="pick(e)">Try</button></td></tr> }</tbody></table></div>
    </div>
    @if (sel(); as e) {
      <section class="hrp-card"><h2><hrp-icon name="terminal" /> {{ e.method }} <code>{{ e.path }}</code></h2>
        <div class="hrp-row" style="align-items:flex-start;flex-wrap:wrap">
          <mat-form-field appearance="outline" style="flex:1;min-width:300px" subscriptSizing="dynamic"><mat-label>Request path (replace {{ '{' }}placeholders{{ '}' }})</mat-label><input matInput [(ngModel)]="url" /></mat-form-field>
          @if (e.method !== 'GET') { <mat-form-field appearance="outline" style="flex:1;min-width:300px" subscriptSizing="dynamic"><mat-label>JSON body</mat-label><textarea matInput rows="3" [(ngModel)]="body"></textarea></mat-form-field> }
          <button mat-flat-button (click)="run(e)" [disabled]="busy()">Send</button>
        </div>
        @if (e.method !== 'GET') { <p class="hrp-muted">Mutating calls run with <strong>your</strong> permissions and are audited by the target service.</p> }
        @if (out()) { <pre style="max-height:320px;overflow:auto;background:var(--hrp-surface-2);padding:12px;border-radius:10px;font-size:12px">{{ out() }}</pre> }
      </section>
    }
  </div>`,
})
export class ApiExplorerComponent {
  private api = inject(Api);
  private host = inject(Host);
  all = ENDPOINTS;
  services = [...new Set(ENDPOINTS.map((e) => e.service))].sort();
  q = signal(''); svc = signal(''); st = signal('');
  sel = signal<EndpointInfo | null>(null);
  url = ''; body = '{}';
  out = signal(''); busy = signal(false);
  rows = computed(() => { const q = this.q().toLowerCase(); return this.all.filter((e) => (!this.svc() || e.service === this.svc()) && (!this.st() || e.status === this.st()) && (!q || (e.path + e.frontend).toLowerCase().includes(q))).slice(0, 400); });
  count = (s: string) => this.all.filter((e) => e.status === s).length;
  pct = () => `${this.all.length ? Math.round((this.count('integrated') / this.all.length) * 100) : 0}% of all endpoints`;
  pick(e: EndpointInfo) { this.sel.set(e); this.url = e.path; this.out.set(''); this.body = '{}'; }
  async run(e: EndpointInfo) {
    if (/\{[^}]+\}/.test(this.url)) { this.host.toast('warning', 'Replace the {placeholders} first'); return; }
    this.busy.set(true);
    try {
      let r: unknown;
      const b = this.body.trim() ? JSON.parse(this.body) : {};
      switch (e.method) { case 'GET': r = await this.api.get(this.url); break; case 'POST': r = await this.api.post(this.url, b); break; case 'PUT': r = await this.api.put(this.url, b); break; case 'PATCH': r = await this.api.patch(this.url, b); break; default: r = await this.api.del(this.url); }
      this.out.set(JSON.stringify(r ?? { status: 'OK (no content)' }, null, 2));
    } catch (err: any) { this.out.set(`${err.status ?? ''} ${err.message}\n${JSON.stringify(err.fieldErrors ?? {}, null, 2)}`); } finally { this.busy.set(false); }
  }
}
