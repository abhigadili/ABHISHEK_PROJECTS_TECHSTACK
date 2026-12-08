import { Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Subject, debounceTime } from 'rxjs';
import { catalogOf, columnField, type CollectionInfo, type CollectionUi, type FieldDef, type RecordInput, type RecordStats, type RecordView } from '@hrp/api-contract';
import { statusLabel } from '@hrp/i18n';
import { fmtDate, fmtDateTime, fmtMoney, titleCase } from '@hrp/utils';
import { Host } from './host';
import { Records } from './records';
import { Directory } from './directory';
import { IconComponent, PageHeaderComponent, StatusChipComponent, TPipe } from './basics';
import { Col, DataTableComponent } from './data-table';
import { openForm } from './form-dialog';
import { RecordDetailComponent, fieldValue } from './record-detail';
import { KanbanComponent } from './kanban';

export const toInput = (ui: CollectionUi, v: Record<string, any>): RecordInput => {
  const out: RecordInput = { title: '', data: {} };
  for (const f of ui.fields) {
    let val = v[f.key];
    if (val === '' || val === undefined) val = null;
    if (f.core === 'title') out.title = val ?? '';
    else if (f.core) (out as any)[f.core] = val;
    else out.data![f.key] = val;
  }
  if (ui.fields.every((f) => f.core !== 'title')) out.title = v['title'] ?? '';
  return out;
};
export const titleField = (ui: CollectionUi): FieldDef => ({ key: 'title', label: ui.titleLabel, type: 'text', core: 'title', required: true, full: true });
export const toDefaults = (ui: CollectionUi, r?: RecordView): Record<string, any> => {
  const d: Record<string, any> = {};
  for (const f of ui.fields) d[f.key] = r ? fieldValue(f, r) ?? (f.type === 'tags' ? [] : f.type === 'bool' ? false : '') : f.type === 'tags' ? [] : f.type === 'bool' ? false : '';
  d['title'] = r?.title ?? '';
  return d;
};

/** Generic list / board / create / edit / workflow screen for one record collection (driven by the shared catalogue). */
@Component({
  selector: 'hrp-record-workspace', standalone: true,
  imports: [FormsModule, MatButtonModule, MatButtonToggleModule, MatFormFieldModule, MatInputModule, MatSelectModule, IconComponent, PageHeaderComponent, DataTableComponent, TPipe, RecordDetailComponent, KanbanComponent],
  template: `
    @if (ui(); as u) {
      <div class="hrp-page">
        @if (!hideHeader) {
          <hrp-page-header [title]="title || host.t('cat.' + module + '.' + collection, u.label)" [subtitle]="subtitle || u.description || ''">
            <ng-content />
            @if (canCreate()) { <button mat-flat-button (click)="openCreate()"><hrp-icon name="add" /> {{ 'common.new' | t }} {{ u.singular }}</button> }
          </hrp-page-header>
        }
        @if (stats(); as s) {
          @if (s.byStatus.length) {
            <div class="hrp-actions" role="group">
              <button class="hrp-chip pill" [class.primary]="!status()" (click)="setStatus('')">{{ 'common.all' | t }} · {{ s.total }}</button>
              @for (b of s.byStatus; track b.status) { <button class="hrp-chip pill" [class.primary]="status() === b.status" (click)="setStatus(status() === b.status ? '' : b.status)">{{ label(b.status) }} · {{ b.count }}</button> }
            </div>
          }
        }
        <div class="hrp-card flush">
          <div class="hrp-row bar">
            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="search"><mat-label>{{ 'common.search' | t }}</mat-label><input matInput [ngModel]="q()" (ngModelChange)="onSearch($event)" /><hrp-icon matSuffix name="search" /></mat-form-field>
            @if (info()?.statuses?.length) {
              <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:190px"><mat-label>{{ 'common.status' | t }}</mat-label>
                <mat-select [ngModel]="status()" (ngModelChange)="setStatus($event)"><mat-option value="">{{ 'common.all' | t }}</mat-option>@for (s of info()!.statuses; track s) { <mat-option [value]="s">{{ label(s) }}</mat-option> }</mat-select></mat-form-field>
            }
            @if (info()?.canViewAll) {
              <mat-button-toggle-group [ngModel]="scope()" (ngModelChange)="setScope($event)" hideSingleSelectionIndicator>
                <mat-button-toggle value="all">{{ 'common.all' | t }}</mat-button-toggle><mat-button-toggle value="mine">{{ 'common.mine' | t }}</mat-button-toggle><mat-button-toggle value="assigned">{{ 'common.assigned' | t }}</mat-button-toggle>
              </mat-button-toggle-group>
            }
            <span class="hrp-spacer"></span>
            @if (hideHeader && canCreate()) { <button mat-flat-button (click)="openCreate()"><hrp-icon name="add" /> {{ 'common.new' | t }} {{ u.singular }}</button> }
            @if (u.kanban && allowKanban) {
              <mat-button-toggle-group [ngModel]="view()" (ngModelChange)="setView($event)" hideSingleSelectionIndicator>
                <mat-button-toggle value="table" aria-label="table"><hrp-icon name="table_rows" /></mat-button-toggle><mat-button-toggle value="board" aria-label="board"><hrp-icon name="view_kanban" /></mat-button-toggle>
              </mat-button-toggle-group>
            }
            <button mat-button (click)="reload()"><hrp-icon name="refresh" /> {{ 'common.refresh' | t }}</button>
          </div>
          @if (view() === 'board') {
            <div style="padding:14px"><hrp-kanban [statuses]="info()?.statuses ?? []" [rows]="rows()" (open)="openId.set($event.id)" (move)="onMove($event.record, $event.to)" /></div>
          } @else {
            <hrp-data-table [columns]="columns()" [rows]="rows()" [total]="total()" [page]="page()" [size]="size()" [sort]="sort()" [loading]="loading()" [error]="error()"
              (pageChange)="onPage($event)" (sortChange)="onSort($event)" (rowClick)="openId.set($event.id)" (retry)="reload()" />
          }
        </div>
        @if (openId(); as id) { <hrp-record-detail [ui]="u" [id]="id" (close)="openId.set(null)" (edit)="openEdit($event)" (changed)="reload()" /> }
      </div>
    } @else { <div class="hrp-empty">Unknown collection {{ module }}/{{ collection }}</div> }
  `,
  styles: [`.bar{padding:14px;flex-wrap:wrap} .search{width:300px;max-width:100%} .pill{border:0;cursor:pointer;font:inherit;font-size:12px;font-weight:600}`],
})
export class RecordWorkspaceComponent implements OnInit, OnChanges, OnDestroy {
  protected host = inject(Host);
  private recs = inject(Records);
  private dir = inject(Directory);
  private dialog = inject(MatDialog);
  @Input({ required: true }) module = '';
  @Input({ required: true }) collection = '';
  @Input() title = '';
  @Input() subtitle = '';
  @Input() hideHeader = false;
  @Input() allowKanban = true;
  @Input() prefill?: Record<string, any>;
  ui = signal<CollectionUi | undefined>(undefined);
  info = signal<CollectionInfo | undefined>(undefined);
  stats = signal<RecordStats | null>(null);
  rows = signal<RecordView[]>([]);
  total = signal<number | null>(0);
  loading = signal(false);
  error = signal('');
  q = signal('');
  status = signal('');
  scope = signal<'all' | 'mine' | 'assigned'>('all');
  page = signal(0);
  size = signal(20);
  sort = signal('createdAt,desc');
  view = signal<'table' | 'board'>('table');
  openId = signal<string | null>(null);
  private empMap: Record<string, { fullName: string }> = {};
  private search$ = new Subject<string>();
  canCreate = computed(() => !!this.info() && (this.info()!.canManage || this.info()!.selfCreate));
  label = (s: string) => statusLabel(this.host.locale(), s);
  columns = computed<Col<RecordView>[]>(() => {
    const u = this.ui();
    if (!u) return [];
    const l = this.host.bcp47();
    const cell = (f: FieldDef) => (r: RecordView) => {
      const v = fieldValue(f, r);
      if (v === undefined || v === null || v === '') return '—';
      switch (f.type) {
        case 'money': return fmtMoney(v, l); case 'date': return fmtDate(v, l); case 'datetime': return fmtDateTime(v, l); case 'bool': return v ? '✔' : '—'; case 'select': return titleCase(String(v));
        case 'tags': return (v as string[]).slice(0, 3).join(', '); case 'employee': return this.empMap[v]?.fullName ?? v; case 'richtext': return String(v).replace(/<[^>]+>/g, '').slice(0, 60); case 'rating': return '★'.repeat(Number(v));
        default: return String(v).length > 60 ? String(v).slice(0, 60) + '…' : String(v);
      }
    };
    return [
      { key: 'refCode', header: 'Ref', sortable: true, width: '130px', value: (r) => r.refCode },
      { key: 'title', header: u.titleLabel.split(' (')[0], sortable: true, value: (r) => r.title },
      ...u.columns.map((k): Col<RecordView> => { const f = columnField(u, k); return { key: f.core ?? `data.${f.key}`, header: f.label, sortable: !!f.core && ['category', 'priority', 'amount', 'dueDate'].includes(f.core), value: cell(f) }; }),
      ...(!u.noOwner ? [{ key: 'ownerName', header: this.host.t('common.owner'), sortable: true, value: (r: RecordView) => r.ownerName ?? '—' } as Col<RecordView>] : []),
      { key: 'status', header: this.host.t('common.status'), type: 'status', sortable: true, value: (r) => r.status },
      { key: 'createdAt', header: this.host.t('common.created'), sortable: true, value: (r) => fmtDate(r.createdAt, l) },
    ];
  });
  constructor() { this.search$.pipe(debounceTime(350)).subscribe((v) => { this.q.set(v); this.page.set(0); this.reload(); }); }
  private offLoc?: () => void;
  ngOnDestroy() { this.offLoc?.(); }
  ngOnInit() {
    const fromUrl = () => new URLSearchParams(this.host.ctx.location().search).get('q');
    const first = fromUrl(); if (first) this.q.set(first);
    this.offLoc = this.host.ctx.onLocationChange(() => { const v = fromUrl(); if (v !== null && v !== this.q()) { this.q.set(v); this.page.set(0); this.reload(); } });
    this.init();
  }
  ngOnChanges(c: SimpleChanges) { if ((c['module'] && !c['module'].firstChange) || (c['collection'] && !c['collection'].firstChange)) this.init(); }
  async init() {
    this.ui.set(catalogOf(this.module, this.collection));
    this.rows.set([]); this.status.set(''); this.page.set(0); this.view.set('table');
    this.empMap = await this.dir.map().catch(() => ({}));
    try {
      const infos = await this.recs.collections(this.module);
      const ci = infos.find((c) => c.name === this.collection);
      this.info.set(ci);
      this.scope.set(ci && !ci.canViewAll ? 'mine' : 'all');
    } catch (e: any) { this.error.set(e.message); return; }
    await this.reload();
    if (new URLSearchParams(this.host.ctx.location().search).get('new') === '1' && this.canCreate() && !this.autoOpened) { this.autoOpened = true; this.openCreate(); }
  }
  private autoOpened = false;
  async reload() {
    if (!this.ui() || !this.info()) return;
    this.loading.set(true);
    this.error.set('');
    const board = this.view() === 'board';
    try {
      const p = await this.recs.list(this.module, this.collection, { q: this.q(), status: this.status(), scope: this.scope() === 'all' ? undefined : this.scope(), page: board ? 0 : this.page(), size: board ? 200 : this.size(), sort: this.sort().replace('data.', '') });
      this.rows.set(p.content); this.total.set(p.totalElements);
      if (this.info()!.canViewAll) this.stats.set(await this.recs.stats(this.module, this.collection).catch(() => null));
    } catch (e: any) { this.error.set(e.message); } finally { this.loading.set(false); }
  }
  onSearch(v: string) { this.search$.next(v); }
  setStatus(v: string) { this.status.set(v); this.page.set(0); this.reload(); }
  setScope(v: 'all' | 'mine' | 'assigned') { this.scope.set(v); this.page.set(0); this.reload(); }
  setView(v: 'table' | 'board') { this.view.set(v); this.reload(); }
  onPage(e: { page: number; size: number }) { this.page.set(e.page); this.size.set(e.size); this.reload(); }
  onSort(s: string) { this.sort.set(s || 'createdAt,desc'); this.reload(); }
  async onMove(r: RecordView, to: string) {
    if (!r.nextStatuses.includes(to)) { this.host.toast('warning', `${this.label(r.status)} → ${this.label(to)}: not allowed`); return; }
    try { await this.recs.transition(this.module, this.collection, r.id, to); this.host.toast('success', this.host.t('toast.transitioned')); this.reload(); } catch (e: any) { this.host.toast('error', e.message); }
  }
  fields = () => { const u = this.ui()!; return [titleField(u), ...u.fields.filter((f) => f.core !== 'title')]; };
  async openCreate() {
    const u = this.ui()!;
    const ok = await openForm(this.dialog, { title: `${this.host.t('common.new')} ${u.singular}`, fields: this.fields(), defaults: { ...toDefaults(u), ...(this.prefill ?? {}) },
      onSubmit: async (v) => { const input = toInput(u, v); if (this.prefill) for (const [k, val] of Object.entries(this.prefill)) if (!(k in (input.data ?? {})) && !(k in input)) input.data![k] = val; const r = await this.recs.create(this.module, this.collection, input); this.host.toast('success', this.host.t('toast.created')); this.openId.set(r.id); } });
    if (ok) this.reload();
  }
  async openEdit(r: RecordView) {
    const u = this.ui()!;
    const ok = await openForm(this.dialog, { title: `${this.host.t('common.edit')} ${u.singular}`, fields: this.fields(), defaults: toDefaults(u, r),
      onSubmit: async (v) => { await this.recs.update(this.module, this.collection, r.id, toInput(u, v)); this.host.toast('success', this.host.t('toast.updated')); } });
    if (ok) { const id = this.openId(); this.openId.set(null); setTimeout(() => this.openId.set(id)); this.reload(); }
  }
}
