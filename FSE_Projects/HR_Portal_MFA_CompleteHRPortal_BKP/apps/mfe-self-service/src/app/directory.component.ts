import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Api, Directory, Host, IconComponent, PageHeaderComponent, StatusChipComponent, type DirEntry, type OrgRefs, EmptyComponent } from '@hrp/ui-angular';

interface Node { e: DirEntry; kids: Node[] }

@Component({
  selector: 'ess-directory', standalone: true,
  imports: [NgTemplateOutlet, FormsModule, MatButtonToggleModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatDialogModule, IconComponent, PageHeaderComponent, StatusChipComponent, EmptyComponent],
  template: `<div class="hrp-page"><hrp-page-header title="Employee Directory" [subtitle]="filtered().length + ' of ' + all().length + ' people'" />
    <div class="hrp-card"><div class="hrp-row" style="flex-wrap:wrap">
      <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:300px"><mat-label>Search name, email or code</mat-label><input matInput [ngModel]="q()" (ngModelChange)="q.set($event)" /><hrp-icon matSuffix name="search" /></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:200px"><mat-label>Department</mat-label><mat-select [ngModel]="dept()" (ngModelChange)="dept.set($event)"><mat-option value="">All</mat-option>@for (d of depts(); track d[0]) { <mat-option [value]="d[0]">{{ d[1] }}</mat-option> }</mat-select></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:200px"><mat-label>Location</mat-label><mat-select [ngModel]="loc()" (ngModelChange)="loc.set($event)"><mat-option value="">All</mat-option>@for (d of locs(); track d[0]) { <mat-option [value]="d[0]">{{ d[1] }}</mat-option> }</mat-select></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:200px"><mat-label>Designation</mat-label><mat-select [ngModel]="desig()" (ngModelChange)="desig.set($event)"><mat-option value="">All</mat-option>@for (d of desigs(); track d[0]) { <mat-option [value]="d[0]">{{ d[1] }}</mat-option> }</mat-select></mat-form-field>
      <span class="hrp-spacer"></span>
      <mat-button-toggle-group [ngModel]="view()" (ngModelChange)="view.set($event)" hideSingleSelectionIndicator><mat-button-toggle value="cards"><hrp-icon name="grid_view" /></mat-button-toggle><mat-button-toggle value="hierarchy"><hrp-icon name="account_tree" /></mat-button-toggle><mat-button-toggle value="az"><hrp-icon name="sort_by_alpha" /></mat-button-toggle></mat-button-toggle-group>
    </div></div>
    @if (view() === 'cards') {
      @if (filtered().length) { <div class="hrp-grid cols-auto">@for (e of filtered(); track e.id) { <article class="hrp-card card" (click)="open(e)"><span class="hrp-avatar big">{{ ini(e.fullName) }}</span><div style="min-width:0"><strong>{{ e.fullName }}</strong><div class="hrp-muted" style="font-size:12.5px">{{ org()?.designations?.[e.designationId ?? ''] }}</div><div class="hrp-muted" style="font-size:12.5px">{{ org()?.departments?.[e.departmentId ?? ''] }} · {{ org()?.locations?.[e.locationId ?? ''] }}</div><div style="font-size:12.5px;margin-top:4px"><a href="mailto:{{ e.workEmail }}" (click)="$event.stopPropagation()">{{ e.workEmail }}</a></div></div></article> }</div> }
      @else { <div class="hrp-card"><hrp-empty icon="person_search" /></div> }
    } @else if (view() === 'az') {
      <div class="hrp-card">@for (g of groups(); track g[0]) { <div style="display:flex;gap:16px;padding:8px 0;border-bottom:1px solid var(--hrp-border)"><b style="width:28px;font-size:18px;color:var(--hrp-primary)">{{ g[0] }}</b><div style="display:flex;flex-wrap:wrap;gap:6px 18px">@for (e of g[1]; track e.id) { <a style="cursor:pointer" (click)="open(e)">{{ e.fullName }}</a> }</div></div> }</div>
    } @else {
      <div class="hrp-card"><ul class="tree">@for (n of roots(); track n.e.id) { <ng-container *ngTemplateOutlet="nodeTpl; context: { $implicit: n }" /> }</ul></div>
      <ng-template #nodeTpl let-n><li><div class="hrp-row node" (click)="open(n.e)">@if (n.kids.length) { <button class="tg" (click)="toggle(n.e.id); $event.stopPropagation()">{{ collapsed().has(n.e.id) ? '▸' : '▾' }}</button> } @else { <span class="tg"></span> }<span class="hrp-avatar">{{ ini(n.e.fullName) }}</span><span><strong>{{ n.e.fullName }}</strong><br /><small class="hrp-muted">{{ org()?.designations?.[n.e.designationId ?? ''] }}</small></span></div>
        @if (n.kids.length && !collapsed().has(n.e.id)) { <ul>@for (k of n.kids; track k.e.id) { <ng-container *ngTemplateOutlet="nodeTpl; context: { $implicit: k }" /> }</ul> }</li></ng-template>
    }
  </div>
  @if (sel(); as e) {
    <div class="backdrop" (click)="sel.set(null)"></div>
    <aside class="panel"><button class="x" (click)="sel.set(null)"><hrp-icon name="close" /></button>
      <div style="text-align:center"><span class="hrp-avatar huge">{{ ini(e.fullName) }}</span><h2 style="margin:12px 0 2px">{{ e.fullName }}</h2><div class="hrp-muted">{{ org()?.designations?.[e.designationId ?? ''] }}</div><div style="margin-top:6px"><hrp-status-chip [status]="e.status" /></div></div>
      <div class="kv"><span>Employee ID</span><b>{{ e.employeeCode }}</b><span>Email</span><b><a href="mailto:{{ e.workEmail }}">{{ e.workEmail }}</a></b><span>Department</span><b>{{ org()?.departments?.[e.departmentId ?? ''] }}</b><span>Location</span><b>{{ org()?.locations?.[e.locationId ?? ''] }}</b>
        <span>Reports to</span><b>{{ managerName() || '—' }}</b><span>Availability</span><b><span class="hrp-chip" [class]="onLeave() ? 'warning' : 'success'">{{ onLeave() ? 'On leave today' : 'Available' }}</span></b></div>
      <h3>Team members ({{ team().length }})</h3>@for (t of team(); track t.id) { <div class="hrp-row" style="padding:4px 0"><span class="hrp-avatar" style="width:28px;height:28px;font-size:11px">{{ ini(t.firstName + ' ' + t.lastName) }}</span>{{ t.firstName }} {{ t.lastName }}</div> } @empty { <div class="hrp-muted">No direct reports.</div> }
    </aside>
  }`,
  styles: [`.card{display:flex;gap:14px;cursor:pointer;transition:transform .15s,box-shadow .15s}.card:hover{transform:translateY(-2px);box-shadow:var(--hrp-shadow)}.big{width:48px;height:48px;font-size:16px}.huge{width:84px;height:84px;font-size:28px}
    .tree,.tree ul{list-style:none;margin:0;padding-left:26px}.tree{padding-left:0}.node{padding:6px 8px;border-radius:10px;cursor:pointer}.node:hover{background:var(--hrp-surface-2)}.tg{width:22px;border:0;background:transparent;cursor:pointer;color:var(--hrp-text-muted)}
    .backdrop{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:1100}.panel{position:fixed;right:0;top:0;bottom:0;width:min(420px,100vw);background:var(--hrp-surface);z-index:1101;padding:24px;overflow:auto;box-shadow:var(--hrp-shadow-lg)}.x{position:absolute;right:12px;top:12px;border:0;background:transparent;cursor:pointer;color:var(--hrp-text-muted)}
    .kv{display:grid;grid-template-columns:110px 1fr;gap:8px 12px;margin:20px 0;font-size:13.5px}.kv span{color:var(--hrp-text-muted)}h3{font-size:14px}`],
})
export class DirectoryComponent implements OnInit, OnDestroy {
  private off?: () => void;
  ngOnDestroy() { this.off?.(); }
  private api = inject(Api);
  private dir = inject(Directory);
  private host = inject(Host);
  all = signal<DirEntry[]>([]);
  org = signal<OrgRefs | null>(null);
  q = signal(''); dept = signal(''); loc = signal(''); desig = signal('');
  view = signal<'cards' | 'hierarchy' | 'az'>('cards');
  groups = signal<[string, DirEntry[]][]>([]);
  sel = signal<DirEntry | null>(null);
  team = signal<any[]>([]);
  managerName = signal('');
  onLeave = signal(false);
  collapsed = signal(new Set<string>());
  depts = computed(() => Object.entries(this.org()?.departments ?? {}).sort((a, b) => a[1].localeCompare(b[1])));
  locs = computed(() => Object.entries(this.org()?.locations ?? {}));
  desigs = computed(() => Object.entries(this.org()?.designations ?? {}).sort((a, b) => a[1].localeCompare(b[1])));
  filtered = computed(() => { const q = this.q().toLowerCase(); return this.all().filter((e) => (!this.dept() || e.departmentId === this.dept()) && (!this.loc() || e.locationId === this.loc()) && (!this.desig() || e.designationId === this.desig()) && (!q || `${e.fullName} ${e.workEmail} ${e.employeeCode}`.toLowerCase().includes(q))); });
  roots = computed<Node[]>(() => { const list = this.all() as (DirEntry & { managerId?: string })[]; const nodes = new Map(list.map((e) => [e.id, { e, kids: [] as Node[] }])); const roots: Node[] = []; for (const n of nodes.values()) { const m = (n.e as any).managerId; if (m && nodes.has(m)) nodes.get(m)!.kids.push(n); else roots.push(n); } return roots; });
  ini = (n: string) => (n || '?').split(' ').map((p) => p[0]).slice(0, 2).join('');
  toggle(id: string) { this.collapsed.update((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; }); }
  async ngOnInit() {
    this.org.set(await this.dir.org().catch(() => null));
    this.all.set(Object.values(await this.dir.map(true)));
    const sync = () => this.q.set(new URLSearchParams(this.host.ctx.location().search).get('q') ?? '');
    sync(); this.view.set('cards');
    this.off = this.host.ctx.onLocationChange(() => this.host.ctx.location().pathname.includes('/directory') && sync());   // global-search navigation while the page is already open
    this.dir.grouped().then((g) => this.groups.set(Object.entries(g.byInitial))).catch(() => undefined);
  }
  async open(e: DirEntry) {
    this.sel.set(e); this.team.set([]); this.managerName.set(''); this.onLeave.set(false);
    this.team.set((await this.api.safe<any[]>(`/api/v1/employees/${e.id}/team`)) ?? []);
    const m = (e as any).managerId; if (m) this.managerName.set(await this.dir.name(m));
    const today = new Date().toISOString().slice(0, 10);
    const cal = await this.api.safe<any[]>('/api/v1/leaves/calendar/team', { from: today, to: today });
    this.onLeave.set(!!cal?.some((c) => c.employeeId === e.id && c.status === 'APPROVED'));
  }
}
