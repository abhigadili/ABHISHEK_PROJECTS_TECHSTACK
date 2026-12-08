import { Component, Input, OnChanges, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { Subject, debounceTime } from 'rxjs';
import type { CrudColumn, CrudConfig, CrudRowAction } from '@hrp/api-contract';
import { fmtDate, fmtMoney } from '@hrp/utils';
import { Api } from './api';
import { Host } from './host';
import { IconComponent, PageHeaderComponent, TPipe } from './basics';
import { Col, DataTableComponent } from './data-table';
import { openForm } from './form-dialog';
import { confirmDialog } from './confirm';

/** Config-driven list/create/edit/delete page for a typed REST resource (Angular mirror of the React CrudPage). */
@Component({
  selector: 'hrp-crud-page', standalone: true,
  imports: [FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatMenuModule, IconComponent, PageHeaderComponent, DataTableComponent, TPipe],
  template: `
    <div [class.hrp-page]="!cfg.hideHeader">
      @if (!cfg.hideHeader) {
        <hrp-page-header [title]="cfg.title" [subtitle]="cfg.subtitle ?? ''"><ng-content />@if (write && cfg.create) { <button mat-flat-button (click)="openForm()"><hrp-icon name="add" /> {{ 'common.new' | t }} {{ cfg.singular }}</button> }</hrp-page-header>
      }
      <div class="hrp-card flush">
        <div class="hrp-row" style="padding:14px;flex-wrap:wrap">
          <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:300px;max-width:100%"><mat-label>{{ 'common.search' | t }}</mat-label><input matInput [ngModel]="q()" (ngModelChange)="search$.next($event)" /><hrp-icon matSuffix name="search" /></mat-form-field>
          <span class="hrp-spacer"></span>
          @if (cfg.hideHeader) { <ng-content /> @if (write && cfg.create) { <button mat-flat-button (click)="openForm()"><hrp-icon name="add" /> {{ 'common.new' | t }} {{ cfg.singular }}</button> } }
          <button mat-button (click)="load()"><hrp-icon name="refresh" /> {{ 'common.refresh' | t }}</button>
        </div>
        <hrp-data-table [columns]="columns()" [rows]="shown()" [total]="total()" [page]="page()" [size]="size()" [loading]="loading()" [error]="error()" [emptyHint]="cfg.emptyHint"
          (pageChange)="onPage($event)" (rowClick)="onRow($event)" (retry)="load()" [cellTemplates]="{ _: actionsTpl }" [clickable]="write && !!cfg.update" />
      </div>
    </div>
    <ng-template #actionsTpl let-r><button mat-icon-button [matMenuTriggerFor]="menu" (click)="$event.stopPropagation(); sel.set(r)" aria-label="actions"><hrp-icon name="more_vert" /></button></ng-template>
    <mat-menu #menu="matMenu">
      @if (write && cfg.update) { <button mat-menu-item (click)="openForm(sel())"><hrp-icon name="edit" /> {{ 'common.edit' | t }}</button> }
      @for (a of visibleActions(); track a.label) { <button mat-menu-item (click)="runAction(a)"><hrp-icon [name]="a.icon ?? 'bolt'" /> {{ a.label }}</button> }
      @if (write && cfg.remove) { <button mat-menu-item (click)="remove()" style="color:var(--hrp-danger)"><hrp-icon name="delete_outline" /> {{ 'common.delete' | t }}</button> }
    </mat-menu>
  `,
})
export class CrudPageComponent implements OnInit, OnChanges, OnDestroy {
  private api = inject(Api);
  private host = inject(Host);
  private dialog = inject(MatDialog);
  @Input({ required: true }) cfg!: CrudConfig;
  /** bump to force a reload from outside */
  @Input() reloadKey = 0;
  rows = signal<any[]>([]);
  totalServer = signal(0);
  loading = signal(false);
  error = signal('');
  q = signal('');
  page = signal(0);
  size = signal(20);
  sel = signal<any>(null);
  search$ = new Subject<string>();
  get write() { return this.cfg.canWrite !== false; }
  filtered = computed(() => { const q = this.q().toLowerCase(); const all = this.rows(); return this.cfg.list.paged || !q ? all : all.filter((r) => JSON.stringify(r).toLowerCase().includes(q)); });
  shown = computed(() => (this.cfg.list.paged ? this.rows() : this.filtered().slice(this.page() * this.size(), this.page() * this.size() + this.size())));
  total = computed(() => (this.cfg.list.paged ? this.totalServer() : this.filtered().length));
  visibleActions = computed(() => { const row = this.sel(); return row ? (this.cfg.rowActions ?? []).filter((a) => !a.show || a.show(row)) : []; });
  columns = computed<Col[]>(() => {
    const l = this.host.bcp47();
    const f = (c: CrudColumn) => (r: any) => { const v = c.value ? c.value(r) : r[c.key]; if (v === null || v === undefined || v === '') return '—'; return c.type === 'bool' ? (v ? '✔' : '—') : c.type === 'money' ? fmtMoney(v as number, l) : c.type === 'date' ? fmtDate(String(v), l) : String(v); };
    const cols: Col[] = this.cfg.columns.map((c) => ({ key: c.key, header: c.header, type: c.type === 'status' ? 'status' : 'text', value: f(c) }));
    if ((this.write && (this.cfg.update || this.cfg.remove)) || (this.cfg.rowActions ?? []).length) cols.push({ key: '_', header: '', type: 'tpl', width: '56px', align: 'right' });
    return cols;
  });
  constructor() { this.search$.pipe(debounceTime(350)).subscribe((v) => { this.q.set(v); this.page.set(0); if (this.cfg.list.paged) this.load(); }); }
  private offLoc?: () => void;
  ngOnDestroy() { this.offLoc?.(); }
  ngOnInit() {
    const fromUrl = () => new URLSearchParams(this.host.ctx.location().search).get('q');
    const first = fromUrl(); if (first) this.q.set(first);
    this.offLoc = this.host.ctx.onLocationChange(() => { const v = fromUrl(); if (v !== null && v !== this.q()) { this.q.set(v); this.page.set(0); if (this.cfg.list.paged) this.load(); } });
    this.load();
  }
  ngOnChanges() { if (this.cfg) this.load(); }
  async load() {
    this.loading.set(true); this.error.set('');
    try {
      const l = this.cfg.list;
      const r: any = await this.api.get(l.path, { ...l.query, ...(l.paged ? { page: this.page(), size: this.size(), [l.searchParam ?? 'q']: this.q() } : {}) });
      if (Array.isArray(r)) { this.rows.set(r); this.totalServer.set(r.length); } else { this.rows.set(r.content ?? []); this.totalServer.set(r.totalElements ?? (r.content ?? []).length); }
    } catch (e: any) { this.error.set(e.message); } finally { this.loading.set(false); }
  }
  onPage(e: { page: number; size: number }) { this.page.set(e.page); this.size.set(e.size); if (this.cfg.list.paged) this.load(); }
  onRow(r: any) { if (this.write && this.cfg.update) this.openForm(r); else if ((this.cfg.rowActions ?? []).length) { this.sel.set(r); } }
  async openForm(row?: any) {
    const c = this.cfg;
    const ok = await openForm(this.dialog, { title: `${row ? this.host.t('common.edit') : this.host.t('common.new')} ${c.singular}`, fields: c.fields, defaults: row ? (c.toForm ? c.toForm(row) : row) : {},
      onSubmit: async (v) => { const body = c.toPayload ? c.toPayload(v, row) : v; if (row) { c.update!.method === 'PATCH' ? await this.api.patch(c.update!.path(row), body) : await this.api.put(c.update!.path(row), body); } else await this.api.post(c.create!.path, body); this.host.toast('success', row ? this.host.t('toast.updated') : this.host.t('toast.created')); } });
    if (ok) this.load();
  }
  async remove() {
    const row = this.sel();
    const c = await confirmDialog(this.dialog, { title: this.host.t('common.confirm'), text: this.host.t('common.confirmDelete'), danger: true, confirmLabel: this.host.t('common.delete') });
    if (!c) return;
    try { await this.api.del(this.cfg.remove!.path(row)); this.host.toast('success', this.host.t('toast.deleted')); this.load(); } catch (e: any) { this.host.toast('error', e.message); }
  }
  async runAction(a: CrudRowAction) {
    const row = this.sel();
    if (a.confirm && !(await confirmDialog(this.dialog, { title: a.label, text: a.confirm }))) return;
    try { const m = await a.run(row); this.host.toast('success', (m as string) || this.host.t('toast.updated')); this.load(); } catch (e: any) { this.host.toast('error', e.message); }
  }
}
