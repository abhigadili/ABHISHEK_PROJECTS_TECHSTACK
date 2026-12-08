import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { ApiDialog } from './api-explorer-dialogs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ENDPOINTS, type EndpointInfo } from '@hrp/api-contract';
import { IconComponent, PageHeaderComponent, StatCardComponent } from '@hrp/ui-angular';

/** Admin-only endpoint inventory with integration coverage + a controlled "try it" console (never bypasses auth). */
@Component({
  selector: 'adm-api-explorer', standalone: true, imports: [FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, PageHeaderComponent, IconComponent, StatCardComponent],
  styles: [`.act{white-space:nowrap;text-align:right} .act .sm{height:32px;margin-left:6px;font-size:12.5px;padding:0 12px} tr td{vertical-align:middle}`],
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
      <div class="hrp-table-wrap" style="max-height:60vh"><table class="hrp-table"><thead><tr><th>Method</th><th>Path</th><th>Module</th><th>Requires</th><th>Frontend</th><th>Status</th><th style="text-align:right">Actions</th></tr></thead>
        <tbody>@for (e of rows(); track e.method + e.path) { <tr><td><span class="hrp-chip" [class]="e.method === 'GET' ? 'info' : e.method === 'DELETE' ? 'danger' : 'primary'">{{ e.method }}</span></td><td style="font-family:monospace;font-size:12.5px;max-width:520px">{{ e.path }}</td><td>{{ e.service }}</td><td style="font-size:12px" class="hrp-muted">{{ e.auth || 'authenticated' }}</td><td>{{ e.frontend }}</td>
          <td><span class="hrp-chip" [class]="e.status === 'integrated' ? 'success' : e.status === 'partial' ? 'warning' : 'danger'" [title]="e.note ?? ''">{{ e.status }}</span></td><td class="act"><button mat-stroked-button class="sm" (click)="preview(e)"><hrp-icon name="visibility" /> Preview</button><button mat-flat-button class="sm" (click)="tryNow(e)"><hrp-icon name="play_arrow" /> Try now</button></td></tr> }</tbody></table></div>
    </div>
  </div>`,
})
export class ApiExplorerComponent {
  private dialog = inject(MatDialog);
  all = ENDPOINTS;
  services = [...new Set(ENDPOINTS.map((e) => e.service))].sort();
  q = signal(''); svc = signal(''); st = signal('');
  rows = computed(() => { const q = this.q().toLowerCase(); return this.all.filter((e) => (!this.svc() || e.service === this.svc()) && (!this.st() || e.status === this.st()) && (!q || (e.path + e.frontend).toLowerCase().includes(q))).slice(0, 400); });
  count = (s: string) => this.all.filter((e) => e.status === s).length;
  pct = () => `${this.all.length ? Math.floor((this.count('integrated') / this.all.length) * 100) : 0}% of all endpoints`;
  private open(e: EndpointInfo, tryNow: boolean) { this.dialog.open(ApiDialog, { data: { ep: e, tryNow }, width: '920px', maxWidth: '96vw', autoFocus: false, panelClass: 'hrp-wide-dialog' }); }
  preview(e: EndpointInfo) { this.open(e, false); }
  tryNow(e: EndpointInfo) { this.open(e, true); }
}
