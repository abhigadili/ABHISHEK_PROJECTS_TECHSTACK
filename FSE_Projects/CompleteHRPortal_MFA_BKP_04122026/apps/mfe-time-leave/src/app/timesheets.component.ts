import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import type { CrudConfig } from '@hrp/api-contract';
import { Api, ChartCardComponent, CrudPageComponent, Host, IconComponent, PageHeaderComponent, StatCardComponent, StatusChipComponent, barOption, confirmDialog, openForm } from '@hrp/ui-angular';
import { today } from '@hrp/utils';
import type { EChartsOption } from 'echarts';

const TABS = ['week', 'history', 'approvals', 'reports', 'tasks'] as const;
interface Row { key: string; projectId: string; projectName: string; taskId: string; billable: boolean; hours: number[]; desc: string }
const monday = (d: Date) => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); x.setHours(12, 0, 0, 0); return x; };
const iso = (d: Date) => d.toISOString().slice(0, 10);
const add = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

@Component({
  selector: 'tl-timesheets', standalone: true,
  imports: [FormsModule, MatButtonModule, MatTabsModule, PageHeaderComponent, StatCardComponent, StatusChipComponent, CrudPageComponent, IconComponent, ChartCardComponent],
  template: `
  <div class="hrp-page" style="gap:12px;padding-bottom:0"><hrp-page-header title="Timesheets" subtitle="Weekly project/task hours with billable split, approvals and utilization reports." />
    <mat-tab-group [selectedIndex]="index()" (selectedIndexChange)="select($event)" animationDuration="120ms" mat-stretch-tabs="false" mat-align-tabs="start">
      <mat-tab label="This week" /><mat-tab label="History" /><mat-tab [label]="'Approvals' + (pending() ? ' (' + pending() + ')' : '')" /><mat-tab label="Utilization reports" />@if (pm) { <mat-tab label="Tasks" /> }
    </mat-tab-group></div>
  <div class="hrp-page" style="padding-top:12px">
  @switch (index()) {
    @case (0) {
      <section class="hrp-card"><div class="hrp-row" style="flex-wrap:wrap"><button mat-icon-button (click)="shiftWeek(-1)" aria-label="previous week"><hrp-icon name="chevron_left" /></button><strong>{{ weekLabel() }}</strong><button mat-icon-button (click)="shiftWeek(1)" aria-label="next week"><hrp-icon name="chevron_right" /></button><button mat-button (click)="thisWeek()">This week</button>
        @if (sheet()) { <hrp-status-chip [status]="sheet().status" /> } <span class="hrp-spacer"></span>
        <button mat-stroked-button (click)="addRow()" [disabled]="locked()"><hrp-icon name="add" /> Add row</button><button mat-stroked-button (click)="save()" [disabled]="locked() || busy()"><hrp-icon name="save" /> Save draft</button><button mat-flat-button (click)="submit()" [disabled]="locked() || busy() || !total()"><hrp-icon name="send" /> Submit week</button></div>
        @if (sheet()?.decisionComment) { <p class="hrp-muted" style="margin:8px 0 0">Reviewer comment: <em>{{ sheet().decisionComment }}</em></p> }
        <div class="hrp-table-wrap" style="margin-top:12px"><table class="hrp-table grid"><thead><tr><th style="min-width:210px">Project / task</th>@for (d of days(); track d.iso) { <th style="text-align:center" [class.we]="d.weekend">{{ d.label }}<br /><small>{{ d.date }}</small></th> }<th style="text-align:center">Total</th><th>Billable</th><th></th></tr></thead>
          <tbody>@for (r of rows(); track r.key; let i = $index) { <tr><td><select class="sel" [(ngModel)]="r.projectId" [disabled]="locked()" (ngModelChange)="onProject(r)">@for (p of projects(); track p.projectId) { <option [value]="p.projectId">{{ p.projectCode }} — {{ p.projectName }}</option> }</select>
              <select class="sel" [(ngModel)]="r.taskId" [disabled]="locked()"><option value="">No task</option>@for (t of tasksOf(r.projectId); track t.id) { <option [value]="t.id">{{ t.name }}</option> }</select></td>
            @for (d of days(); track d.iso; let j = $index) { <td style="text-align:center" [class.we]="d.weekend"><input class="hr" type="number" min="0" max="24" step="0.25" [ngModel]="r.hours[j] || ''" (ngModelChange)="setH(r, j, $event)" [disabled]="locked()" /></td> }
            <td style="text-align:center"><strong>{{ rowTotal(r) }}</strong></td><td><input type="checkbox" [(ngModel)]="r.billable" [disabled]="locked()" /></td><td><button mat-icon-button (click)="removeRow(i)" [disabled]="locked()" aria-label="remove row"><hrp-icon name="close" /></button></td></tr> }
          </tbody><tfoot><tr><td><strong>Daily total</strong></td>@for (t of dayTotals(); track $index) { <td style="text-align:center" [style.color]="t > 12 ? 'var(--hrp-danger)' : ''"><strong>{{ t || '' }}</strong></td> }<td style="text-align:center"><strong>{{ total() }}</strong></td><td colspan="2"></td></tr></tfoot></table></div>
        @if (!projects().length) { <p class="hrp-muted" style="margin-top:12px">You are not allocated to any project yet — ask your project manager to allocate you before logging time.</p> }
      </section>
      <div class="hrp-grid cols-3"><hrp-stat-card label="Week total" [value]="total() + ' h'" icon="timer" /><hrp-stat-card label="Billable" [value]="billable() + ' h'" icon="paid" tone="success" /><hrp-stat-card label="Non-billable" [value]="(total() - billable()) + ' h'" icon="money_off" tone="warning" /></div>
    }
    @case (1) { @if (cfgHistory(); as c) { <hrp-crud-page [cfg]="c" /> } }
    @case (2) { @if (cfgApprovals(); as c) { <hrp-crud-page [cfg]="c" /> } }
    @case (3) {
      <div class="hrp-grid cols-2"><hrp-chart-card title="My hours by project (last 30 days)" [option]="myOpt()" [empty]="!myOpt().series" /><hrp-chart-card title="Billable vs non-billable (last 30 days)" [option]="splitOpt()" [empty]="!splitOpt().series" /></div>
      @if (pm) { <section class="hrp-card"><h2>Project effort</h2><div class="hrp-row" style="flex-wrap:wrap">@for (p of allProjects(); track p.id) { <button mat-stroked-button (click)="projectReport(p)">{{ p.code }}</button> }</div>@if (projOpt(); as o) { <hrp-chart-card [title]="'Effort by employee — ' + projName()" [option]="o" /> }</section> }
    }
    @case (4) { <div class="hrp-row"><select class="sel" style="max-width:320px" [ngModel]="taskProject()" (ngModelChange)="taskProject.set($event)">@for (p of allProjects(); track p.id) { <option [value]="p.id">{{ p.code }} — {{ p.name }}</option> }</select></div>@if (taskProject()) { @if (cfgTasks(); as c) { <hrp-crud-page [cfg]="c" /> } } }
  }</div>`,
  styles: [`.grid td,.grid th{padding:8px 6px}.we{background:var(--hrp-surface-2)}.hr{width:62px;text-align:center;border:1px solid var(--hrp-border);border-radius:8px;padding:6px;background:var(--hrp-surface);color:var(--hrp-text);font:inherit}.hr:focus{outline:2px solid var(--hrp-primary);outline-offset:-1px}
    .sel{width:100%;border:1px solid var(--hrp-border);border-radius:8px;padding:6px;background:var(--hrp-surface);color:var(--hrp-text);font:inherit;margin-bottom:4px}`],
})
export class TimesheetsComponent implements OnInit {
  private api = inject(Api);
  private host = inject(Host);
  private dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  pm = this.host.ctx.session.hasRole('PROJECT_MANAGER', 'HR_ADMIN');
  index = computed(() => { const i = TABS.indexOf((this.params().get('tab') ?? 'week') as (typeof TABS)[number]); return i < 0 ? 0 : i; });
  start = signal(monday(new Date()));
  sheet = signal<any>(null);
  totals = signal<any>(null);
  rows = signal<Row[]>([]);
  projects = signal<any[]>([]);
  tasks = signal<any[]>([]);
  allProjects = signal<any[]>([]);
  pending = signal(0);
  taskProject = signal('');
  busy = signal(false);
  myOpt = signal<EChartsOption>({}); splitOpt = signal<EChartsOption>({}); projOpt = signal<EChartsOption | null>(null); projName = signal('');
  days = computed(() => Array.from({ length: 7 }, (_, i) => { const d = add(this.start(), i); return { iso: iso(d), label: d.toLocaleDateString(undefined, { weekday: 'short' }), date: d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }), weekend: i >= 5 }; }));
  weekLabel = computed(() => `${this.days()[0].date} – ${this.days()[6].date}, ${add(this.start(), 6).getFullYear()}`);
  locked = computed(() => ['SUBMITTED', 'APPROVED'].includes(this.sheet()?.status));
  dayTotals = computed(() => Array.from({ length: 7 }, (_, j) => +this.rows().reduce((s, r) => s + (+r.hours[j] || 0), 0).toFixed(2)));
  total = computed(() => +this.dayTotals().reduce((a, b) => a + b, 0).toFixed(2));
  billable = computed(() => +this.rows().filter((r) => r.billable).reduce((s, r) => s + r.hours.reduce((a, b) => a + (+b || 0), 0), 0).toFixed(2));
  rowTotal = (r: Row) => +r.hours.reduce((a, b) => a + (+b || 0), 0).toFixed(2);
  tasksOf = (pid: string) => this.tasks().filter((t) => t.projectId === pid);
  select(i: number) { this.router.navigate([], { relativeTo: this.route, queryParams: { tab: TABS[i] }, queryParamsHandling: 'merge', replaceUrl: true }); }
  async ngOnInit() {
    const id = this.host.user()?.employeeId;
    this.projects.set(id ? ((await this.api.safe<any[]>(`/api/v1/projects/employees/${id}`)) ?? []).filter((p) => p.allocationStatus !== 'ENDED') : []);
    const ap = await this.api.safe<any>('/api/v1/projects', { size: 100 }); this.allProjects.set(ap?.content ?? []);
    const tl: any[] = []; for (const p of this.projects()) tl.push(...(((await this.api.safe<any[]>('/api/v1/timesheets/tasks', { projectId: p.projectId })) ?? [])));
    this.tasks.set(tl);
    if (this.allProjects().length) this.taskProject.set(this.allProjects()[0].id);
    this.api.safe<any[]>('/api/v1/timesheets/approvals/pending').then((p) => this.pending.set(((Array.isArray(p) ? p : (p as any)?.content) ?? []).length));
    await this.loadWeek(); this.loadReports();
  }
  async loadWeek() {
    const ws = iso(this.start());
    const t = await this.api.safe<any>(`/api/v1/timesheets/me/week/${ws}`);
    this.sheet.set(t && t.id ? t : null);
    this.totals.set(await this.api.safe<any>(`/api/v1/timesheets/me/week/${ws}/totals`));
    const map = new Map<string, Row>();
    for (const e of t?.entries ?? []) { const k = `${e.projectId}|${e.taskId ?? ''}|${e.billable}`; const r = map.get(k) ?? { key: k, projectId: e.projectId, projectName: '', taskId: e.taskId ?? '', billable: !!e.billable, hours: Array(7).fill(0), desc: '' }; const idx = Math.round((new Date(e.workDate + 'T12:00').getTime() - this.start().getTime()) / 864e5); if (idx >= 0 && idx < 7) r.hours[idx] = +e.hours; map.set(k, r); }
    this.rows.set([...map.values()]);
    if (!this.rows().length && this.projects().length) this.addRow();
  }
  shiftWeek(n: number) { this.start.set(add(this.start(), n * 7)); this.loadWeek(); }
  thisWeek() { this.start.set(monday(new Date())); this.loadWeek(); }
  addRow() { const p = this.projects()[0]; if (!p) { this.host.toast('warning', 'No project allocation available'); return; } this.rows.update((r) => [...r, { key: Math.random().toString(36), projectId: p.projectId, projectName: p.projectName, taskId: '', billable: p.billable !== false, hours: Array(7).fill(0), desc: '' }]); }
  removeRow(i: number) { this.rows.update((r) => r.filter((_, k) => k !== i)); }
  onProject(r: Row) { r.taskId = ''; const p = this.projects().find((x) => x.projectId === r.projectId); if (p) r.billable = p.billable !== false; }
  setH(r: Row, j: number, v: unknown) { r.hours[j] = v === '' || v === null ? 0 : Math.max(0, Math.min(24, Number(v))); this.rows.update((x) => [...x]); }
  private payload() { const entries: any[] = []; for (const r of this.rows()) r.hours.forEach((h, j) => { if (+h > 0) entries.push({ projectId: r.projectId, taskId: r.taskId || null, workDate: this.days()[j].iso, hours: +h, billable: r.billable, description: r.desc || null }); }); return { weekStart: iso(this.start()), entries }; }
  async save() { this.busy.set(true); try { await this.api.put('/api/v1/timesheets/me/entries', this.payload()); this.host.toast('success', 'Draft saved'); await this.loadWeek(); } catch (e: any) { this.host.toast('error', e.fieldErrors ? Object.values(e.fieldErrors).join(', ') : e.message); } finally { this.busy.set(false); } }
  async submit() { this.busy.set(true); try { await this.api.put('/api/v1/timesheets/me/entries', this.payload()); await this.api.post(`/api/v1/timesheets/me/week/${iso(this.start())}/submit`); this.host.toast('success', 'Timesheet submitted for approval'); await this.loadWeek(); } catch (e: any) { this.host.toast('error', e.message); } finally { this.busy.set(false); } }
  private ask(kind: string) { return confirmDialog(this.dialog, { title: kind[0].toUpperCase() + kind.slice(1), askReason: true, danger: kind === 'reject' }); }
  cfgHistory = computed<CrudConfig>(() => ({ title: 'History', singular: 'Timesheet', canWrite: false, hideHeader: true, list: { path: '/api/v1/timesheets/me', paged: true, query: { sort: 'weekStart,desc' } }, columns: [{ key: 'weekStart', header: 'Week of', type: 'date' }, { key: 'totalHours', header: 'Total (h)' }, { key: 'billableHours', header: 'Billable (h)' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'submittedAt', header: 'Submitted', type: 'date' }, { key: 'decisionComment', header: 'Reviewer comment' }], fields: [] }));
  cfgApprovals = computed<CrudConfig>(() => ({ title: 'Timesheets awaiting approval', singular: 'Timesheet', canWrite: false, list: { path: '/api/v1/timesheets/approvals/pending' }, emptyHint: 'No timesheets are waiting for approval.', columns: [{ key: 'employeeName', header: 'Employee' }, { key: 'weekStart', header: 'Week of', type: 'date' }, { key: 'totalHours', header: 'Total (h)' }, { key: 'billableHours', header: 'Billable (h)' }, { key: 'resubmissionCount', header: 'Resubmissions' }], fields: [],
    rowActions: [{ label: 'Approve', icon: 'check_circle', run: async (r) => { const c = await this.ask('approve'); if (!c) return; await this.api.post(`/api/v1/timesheets/${r['id']}/approve`, { comment: c.reason || null }); return 'Approved'; } }, { label: 'Reject', icon: 'cancel', run: async (r) => { const c = await this.ask('reject'); if (!c) return; await this.api.post(`/api/v1/timesheets/${r['id']}/reject`, { comment: c.reason || null }); return 'Rejected'; } }, { label: 'Reopen for editing', icon: 'lock_open', run: async (r) => { const c = await this.ask('reopen'); if (!c) return; await this.api.post(`/api/v1/timesheets/${r['id']}/reopen`, { reason: c.reason || 'Reopened', comment: c.reason }); return 'Reopened'; } }] }));
  cfgTasks = computed<CrudConfig>(() => { const ps = this.allProjects(); return { title: 'Timesheet tasks', singular: 'Task', list: { path: '/api/v1/timesheets/tasks', query: { projectId: this.taskProject() } }, columns: [{ key: 'code', header: 'Code' }, { key: 'name', header: 'Task' }, { key: 'project', header: 'Project', value: (t) => ps.find((p) => p.id === t['projectId'])?.name ?? 'All projects' }, { key: 'billable', header: 'Billable', type: 'bool' }, { key: 'active', header: 'Active', type: 'bool' }],
    fields: [{ key: 'projectId', label: 'Project', type: 'select', choices: ps.map((p) => ({ value: p.id, label: p.name })) }, { key: 'code', label: 'Code', type: 'text', required: true }, { key: 'name', label: 'Task name', type: 'text', required: true }, { key: 'billable', label: 'Billable', type: 'bool' }, { key: 'active', label: 'Active', type: 'bool' }], toPayload: (v) => ({ ...v, projectId: v['projectId'] || this.taskProject() || null, active: v['active'] !== false }), create: { path: '/api/v1/timesheets/tasks' }, update: { path: (r) => `/api/v1/timesheets/tasks/${r['id']}` } }; });
  async loadReports() {
    const id = this.host.user()?.employeeId; if (!id) return;
    const r = await this.api.safe<any>(`/api/v1/timesheets/reports/employee/${id}`, { from: iso(add(new Date(), -30)), to: today() });
    const names = new Map(this.projects().map((p) => [p.projectId, p.projectName]));
    if (r?.byProject?.length) { this.myOpt.set(barOption(r.byProject.map((p: any) => ({ name: names.get(p.projectId) ?? p.projectId.slice(0, 6), billable: p.billableHours, nonBillable: p.nonBillableHours })), [{ key: 'billable', label: 'Billable' }, { key: 'nonBillable', label: 'Non-billable' }], { stacked: true })); this.splitOpt.set({ series: [{ type: 'pie', radius: ['50%', '75%'], data: [{ name: 'Billable', value: r.billableHours }, { name: 'Non-billable', value: r.nonBillableHours }] }], tooltip: {}, legend: { bottom: 0 } }); }
  }
  async projectReport(p: any) { const r = await this.api.safe<any>(`/api/v1/timesheets/reports/project/${p.id}`, { from: iso(add(new Date(), -90)), to: today() }); this.projName.set(p.name); this.projOpt.set(barOption((r?.byEmployee ?? []).map((e: any) => ({ name: e.employeeId.slice(0, 6), billable: e.billableHours, total: e.totalHours })), [{ key: 'total', label: 'Total' }, { key: 'billable', label: 'Billable' }])); }
}
