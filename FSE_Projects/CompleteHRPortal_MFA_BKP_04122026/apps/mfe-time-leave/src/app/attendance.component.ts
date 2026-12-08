import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import type { CrudConfig } from '@hrp/api-contract';
import { Api, CalItem, ChipComponent, CrudPageComponent, Host, IconComponent, MonthCalendarComponent, PageHeaderComponent, StatCardComponent, confirmDialog, openForm } from '@hrp/ui-angular';
import { fmtDate, today } from '@hrp/utils';

const TABS = ['today', 'history', 'corrections', 'wfh', 'approvals', 'team', 'shifts'] as const;
const TONE: Record<string, CalItem['tone']> = { PRESENT: 'success', HALF_DAY: 'warning', ABSENT: 'danger', LEAVE: 'info', HOLIDAY: 'primary', WEEKLY_OFF: 'neutral', WFH: 'info', MISSING_PUNCH: 'warning' };
const hm = (iso?: string | null) => (iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—');
const mins = (m?: number | null) => (m == null ? '—' : `${Math.floor(m / 60)}h ${m % 60}m`);

@Component({
  selector: 'tl-attendance', standalone: true,
  imports: [FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatTabsModule, PageHeaderComponent, StatCardComponent, CrudPageComponent, MonthCalendarComponent, IconComponent, ChipComponent],
  template: `
  <div class="hrp-page" style="gap:12px;padding-bottom:0"><hrp-page-header title="Attendance" subtitle="Clock in/out, history, regularization, work-from-home and team reports." />
    <mat-tab-group [selectedIndex]="index()" (selectedIndexChange)="select($event)" animationDuration="120ms" mat-stretch-tabs="false" mat-align-tabs="start">
      <mat-tab label="Today" /><mat-tab label="History & calendar" /><mat-tab label="Regularization" /><mat-tab label="Work from home" /><mat-tab label="Approvals" />@if (lead) { <mat-tab label="Team report" /> } @if (hr) { <mat-tab label="Shifts & biometric" /> }
    </mat-tab-group></div>
  <div class="hrp-page" style="padding-top:12px">
  @switch (index()) {
    @case (0) {
      <section class="hrp-card hero"><div><div class="hrp-muted">{{ dateLabel }}</div><div class="clock">{{ clock() }}</div>
        @if (rec(); as r) { <div class="hrp-row" style="gap:10px;flex-wrap:wrap"><hrp-chip tone="success">In {{ hm(r.checkIn) }}</hrp-chip>@if (r.checkOut) { <hrp-chip tone="info">Out {{ hm(r.checkOut) }}</hrp-chip> } <hrp-chip tone="neutral">{{ r.workMode }}</hrp-chip> @if (r.lateMinutes) { <hrp-chip tone="warning">Late {{ r.lateMinutes }} min</hrp-chip> } </div> <div class="hrp-muted" style="margin-top:6px">Worked: <strong>{{ r.checkOut ? mins(r.workedMinutes) : liveWorked() }}</strong></div> } @else { <div class="hrp-muted">You have not checked in today.</div> }</div>
        <span class="hrp-spacer"></span>
        <div style="display:flex;flex-direction:column;gap:10px;align-items:flex-end">
          @if (!rec()) { <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:170px"><mat-label>Work mode</mat-label><mat-select [(ngModel)]="mode"><mat-option value="OFFICE">Office</mat-option><mat-option value="WFH">Work from home</mat-option><mat-option value="FIELD">On site</mat-option></mat-select></mat-form-field><button mat-flat-button class="big" (click)="punch('in')" [disabled]="busy()"><hrp-icon name="login" /> Check in</button> }
          @else if (!rec().checkOut) { <button mat-flat-button class="big" (click)="punch('out')" [disabled]="busy()"><hrp-icon name="logout" /> Check out</button> }
        </div></section>
      <div class="hrp-grid cols-4"><hrp-stat-card label="Present days" [value]="sum()?.presentDays ?? 0" icon="how_to_reg" tone="success" [hint]="'of ' + (sum()?.workingDays ?? 0) + ' working days'" /><hrp-stat-card label="Late arrivals" [value]="sum()?.lateCount ?? 0" icon="schedule" tone="warning" [hint]="(sum()?.lateMinutes ?? 0) + ' min'" /><hrp-stat-card label="Early departures" [value]="sum()?.earlyCount ?? 0" icon="directions_run" tone="info" /><hrp-stat-card label="Overtime" [value]="mins(sum()?.overtimeMinutes)" icon="more_time" [hint]="(sum()?.missingPunches ?? 0) + ' missing punch(es)'" /></div>
    }
    @case (1) { <section class="hrp-card"><hrp-month-calendar [cells]="cells()" (monthChange)="loadMonth($event)" /></section>
      @if (cfgHistory(); as c) { <hrp-crud-page [cfg]="c" /> } }
    @case (2) { @if (cfgCorrections(); as c) { <hrp-crud-page [cfg]="c" /> } }
    @case (3) { @if (cfgWfh(); as c) { <hrp-crud-page [cfg]="c" /> } }
    @case (4) { @if (cfgPendingCorr(); as c) { <hrp-crud-page [cfg]="c" /> } @if (cfgPendingWfh(); as c) { <hrp-crud-page [cfg]="c" /> } }
    @case (5) {
      <div class="hrp-row"><mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:200px"><mat-label>Month</mat-label><input matInput type="month" [ngModel]="teamMonth()" (ngModelChange)="teamMonth.set($event)" /></mat-form-field></div>
      @if (cfgTeam(); as c) { <hrp-crud-page [cfg]="c" /> }
      <h2 style="margin:8px 0 0">Daily report</h2><div class="hrp-row"><mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:200px"><mat-label>Date</mat-label><input matInput type="date" [ngModel]="day()" (ngModelChange)="day.set($event)" /></mat-form-field></div>
      @if (cfgDaily(); as c) { <hrp-crud-page [cfg]="c" /> }
    }
    @case (6) { <div class="hrp-actions"><button mat-flat-button (click)="assignShift()"><hrp-icon name="schedule" /> Assign shift</button><button mat-stroked-button (click)="simulate()"><hrp-icon name="fingerprint" /> Simulate biometric punch import</button><button mat-stroked-button (click)="missingJob()"><hrp-icon name="report" /> Run missing-punch detection</button></div>
      <p class="hrp-muted">The biometric import posts synthetic device punches (09:00 in / 18:00 out) for the selected employees — a demonstration of the integration endpoint, not a real device.</p>
      @if (cfgShifts(); as c) { <hrp-crud-page [cfg]="c" /> } }
  }</div>`,
  styles: ['.hero{display:flex;gap:24px;align-items:center;flex-wrap:wrap}.clock{font-size:46px;font-weight:700;letter-spacing:-.03em;margin:4px 0}.big{height:52px;font-size:16px;padding:0 28px}'],
})
export class AttendanceComponent implements OnInit, OnDestroy {
  private api = inject(Api);
  private host = inject(Host);
  private dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  hr = this.host.ctx.session.hasRole('HR_ADMIN', 'HR_EXECUTIVE');
  lead = this.host.ctx.session.hasRole('HR_ADMIN', 'HR_EXECUTIVE', 'MANAGER', 'PROJECT_MANAGER');
  index = computed(() => { const i = TABS.indexOf((this.params().get('tab') ?? 'today') as (typeof TABS)[number]); return i < 0 ? 0 : i; });
  rec = signal<any>(null);
  sum = signal<any>(null);
  cells = signal<Record<string, CalItem[]>>({});
  clock = signal(''); liveWorked = signal('');
  busy = signal(false);
  mode = 'OFFICE';
  teamMonth = signal(new Date().toISOString().slice(0, 7));
  day = signal(today());
  hm = hm; mins = mins;
  dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  private timer?: ReturnType<typeof setInterval>;
  select(i: number) { this.router.navigate([], { relativeTo: this.route, queryParams: { tab: TABS[i] }, queryParamsHandling: 'merge', replaceUrl: true }); }
  async ngOnInit() {
    this.tick(); this.timer = setInterval(() => this.tick(), 1000);
    await this.loadToday(); this.loadMonth(new Date().toISOString().slice(0, 7));
  }
  ngOnDestroy() { clearInterval(this.timer); }
  private tick() { const n = new Date(); this.clock.set(n.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })); const r = this.rec(); if (r?.checkIn && !r.checkOut) this.liveWorked.set(mins(Math.max(0, Math.round((n.getTime() - new Date(r.checkIn).getTime()) / 60000)))); }
  async loadToday() { const today0 = new Date().toLocaleDateString('en-CA'); const t = ((await this.api.safe<any[]>('/api/v1/attendance/me', { from: today0, to: today0 })) ?? []).find((x: any) => x.workDate === today0); this.rec.set(t && t.id ? t : null); this.sum.set(await this.api.safe('/api/v1/attendance/monthly/me', { month: new Date().toISOString().slice(0, 7) })); }
  async punch(kind: 'in' | 'out') {
    this.busy.set(true);
    try { const r = kind === 'in' ? await this.api.post<any>('/api/v1/attendance/check-in', { workMode: this.mode }) : await this.api.post<any>('/api/v1/attendance/check-out', {}); this.rec.set(r); this.host.toast('success', kind === 'in' ? 'Checked in' : 'Checked out'); await this.loadToday(); }
    catch (e: any) { this.host.toast('error', e.message); } finally { this.busy.set(false); }
  }
  async loadMonth(m: string) { const days = (await this.api.safe<any[]>('/api/v1/attendance/calendar', { month: m })) ?? []; const out: Record<string, CalItem[]> = {}; for (const d of days) if (d.type !== 'FUTURE' && d.status) (out[d.date] ??= []).push({ text: `${String(d.status).replace('_', ' ')}${d.workedMinutes ? ' · ' + mins(d.workedMinutes) : ''}`, tone: TONE[d.status] ?? 'info', title: `${d.checkIn ? hm(d.checkIn) : ''} ${d.checkOut ? '– ' + hm(d.checkOut) : ''} ${d.note ?? ''}` }); this.cells.set(out); }
  private ask = async (kind: 'approve' | 'reject') => confirmDialog(this.dialog, { title: kind === 'approve' ? 'Approve' : 'Reject', askReason: true, danger: kind === 'reject' });
  cfgHistory = computed<CrudConfig>(() => ({ title: 'Check-in / check-out history', singular: 'Record', hideHeader: false, canWrite: false, list: { path: '/api/v1/attendance/me', query: { from: new Date(Date.now() - 45 * 864e5).toISOString().slice(0, 10), to: today() } },
    columns: [{ key: 'workDate', header: 'Date', type: 'date' }, { key: 'in', header: 'In', value: (r) => hm(r['checkIn']) }, { key: 'out', header: 'Out', value: (r) => hm(r['checkOut']) }, { key: 'worked', header: 'Worked', value: (r) => mins(r['workedMinutes']) }, { key: 'late', header: 'Late (min)', value: (r) => r['lateMinutes'] || 0 }, { key: 'early', header: 'Early out (min)', value: (r) => r['earlyDepartureMinutes'] || 0 }, { key: 'overtimeMinutes', header: 'OT (min)' }, { key: 'workMode', header: 'Mode' }, { key: 'status', header: 'Status', type: 'status' }], fields: [] }));
  cfgCorrections = computed<CrudConfig>(() => ({ title: 'Missing punch / attendance regularization', subtitle: 'Request a correction when you forgot to punch or the device failed.', singular: 'Request', list: { path: '/api/v1/attendance/corrections/me' },
    columns: [{ key: 'workDate', header: 'Date', type: 'date' }, { key: 'in', header: 'Requested in', value: (r) => hm(r['requestedCheckIn']) }, { key: 'out', header: 'Requested out', value: (r) => hm(r['requestedCheckOut']) }, { key: 'reason', header: 'Reason' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'reviewComment', header: 'Reviewer comment' }],
    fields: [{ key: 'workDate', label: 'Date', type: 'date', required: true }, { key: 'checkIn', label: 'Check-in', type: 'datetime', required: true }, { key: 'checkOut', label: 'Check-out', type: 'datetime', required: true }, { key: 'reason', label: 'Reason', type: 'textarea', full: true, required: true }],
    toPayload: (v) => ({ workDate: v['workDate'], checkIn: new Date(String(v['checkIn'])).toISOString(), checkOut: new Date(String(v['checkOut'])).toISOString(), reason: v['reason'] }), create: { path: '/api/v1/attendance/corrections' },
    rowActions: [{ label: 'Cancel request', icon: 'cancel', show: (r) => r['status'] === 'PENDING', confirm: 'Cancel this request?', run: async (r) => { await this.api.post(`/api/v1/attendance/corrections/${r['id']}/cancel`); return 'Cancelled'; } }] }));
  cfgWfh = computed<CrudConfig>(() => ({ title: 'Work-from-home requests', singular: 'Request', list: { path: '/api/v1/attendance/wfh/me' },
    columns: [{ key: 'fromDate', header: 'From', type: 'date' }, { key: 'toDate', header: 'To', type: 'date' }, { key: 'reason', header: 'Reason' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'reviewComment', header: 'Reviewer comment' }],
    fields: [{ key: 'fromDate', label: 'From', type: 'date', required: true }, { key: 'toDate', label: 'To', type: 'date', required: true }, { key: 'reason', label: 'Reason', type: 'textarea', full: true }], create: { path: '/api/v1/attendance/wfh' },
    rowActions: [{ label: 'Cancel request', icon: 'cancel', show: (r) => ['PENDING', 'APPROVED'].includes(String(r['status'])), confirm: 'Cancel this request?', run: async (r) => { await this.api.post(`/api/v1/attendance/wfh/${r['id']}/cancel`); return 'Cancelled'; } }] }));
  cfgPendingCorr = computed<CrudConfig>(() => ({ title: 'Attendance corrections awaiting approval', singular: 'Request', canWrite: false, list: { path: '/api/v1/attendance/corrections/pending' }, emptyHint: 'Nothing to approve.',
    columns: [{ key: 'employeeName', header: 'Employee' }, { key: 'workDate', header: 'Date', type: 'date' }, { key: 'in', header: 'In', value: (r) => hm(r['requestedCheckIn']) }, { key: 'out', header: 'Out', value: (r) => hm(r['requestedCheckOut']) }, { key: 'reason', header: 'Reason' }], fields: [],
    rowActions: [{ label: 'Approve', icon: 'check_circle', run: async (r) => { const c = await this.ask('approve'); if (!c) return; await this.api.post(`/api/v1/attendance/corrections/${r['id']}/approve`, { comment: c.reason || null }); return 'Approved'; } }, { label: 'Reject', icon: 'cancel', run: async (r) => { const c = await this.ask('reject'); if (!c) return; await this.api.post(`/api/v1/attendance/corrections/${r['id']}/reject`, { comment: c.reason || null }); return 'Rejected'; } }] }));
  cfgPendingWfh = computed<CrudConfig>(() => ({ title: 'Work-from-home requests awaiting approval', singular: 'Request', canWrite: false, list: { path: '/api/v1/attendance/wfh/pending' }, emptyHint: 'Nothing to approve.',
    columns: [{ key: 'employeeName', header: 'Employee' }, { key: 'fromDate', header: 'From', type: 'date' }, { key: 'toDate', header: 'To', type: 'date' }, { key: 'reason', header: 'Reason' }], fields: [],
    rowActions: [{ label: 'Approve', icon: 'check_circle', run: async (r) => { const c = await this.ask('approve'); if (!c) return; await this.api.post(`/api/v1/attendance/wfh/${r['id']}/approve`, { comment: c.reason || null }); return 'Approved'; } }, { label: 'Reject', icon: 'cancel', run: async (r) => { const c = await this.ask('reject'); if (!c) return; await this.api.post(`/api/v1/attendance/wfh/${r['id']}/reject`, { comment: c.reason || null }); return 'Rejected'; } }] }));
  cfgTeam = computed<CrudConfig>(() => ({ title: 'Monthly team attendance', singular: 'Row', canWrite: false, hideHeader: true, list: { path: '/api/v1/attendance/team/report', query: { month: this.teamMonth() } },
    columns: [{ key: 'employeeName', header: 'Employee' }, { key: 'presentDays', header: 'Present' }, { key: 'absentDays', header: 'Absent' }, { key: 'leaveDays', header: 'Leave' }, { key: 'wfhDays', header: 'WFH' }, { key: 'lateCount', header: 'Late' }, { key: 'workedMinutes', header: 'Worked', value: (r) => mins(r['workedMinutes']) }, { key: 'overtimeMinutes', header: 'Overtime', value: (r) => mins(r['overtimeMinutes']) }], fields: [] }));
  cfgDaily = computed<CrudConfig>(() => ({ title: 'Daily', singular: 'Row', canWrite: false, hideHeader: true, list: { path: '/api/v1/attendance/daily', query: { date: this.day() } },
    columns: [{ key: 'employeeName', header: 'Employee' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'in', header: 'In', value: (r) => hm(r['checkIn']) }, { key: 'out', header: 'Out', value: (r) => hm(r['checkOut']) }, { key: 'worked', header: 'Worked', value: (r) => mins(r['workedMinutes']) }, { key: 'late', header: 'Late (min)', value: (r) => r['lateMinutes'] || 0 }, { key: 'workMode', header: 'Mode' }], fields: [] }));
  cfgShifts = computed<CrudConfig>(() => ({ title: 'Shifts', singular: 'Shift', list: { path: '/api/v1/attendance/shifts' },
    columns: [{ key: 'code', header: 'Code' }, { key: 'name', header: 'Name' }, { key: 'startTime', header: 'Start' }, { key: 'endTime', header: 'End' }, { key: 'graceMinutes', header: 'Grace (min)' }, { key: 'weeklyOffs', header: 'Weekly off' }, { key: 'defaultShift', header: 'Default', type: 'bool' }, { key: 'active', header: 'Active', type: 'bool' }],
    fields: [{ key: 'code', label: 'Code', type: 'text', required: true }, { key: 'name', label: 'Name', type: 'text', required: true }, { key: 'startTime', label: 'Start (HH:mm)', type: 'text', required: true }, { key: 'endTime', label: 'End (HH:mm)', type: 'text', required: true, hint: 'Night / rotational shifts may end after midnight.' }, { key: 'graceMinutes', label: 'Grace minutes', type: 'number' }, { key: 'standardMinutes', label: 'Standard minutes', type: 'number' }, { key: 'fullDayMinutes', label: 'Full-day minutes', type: 'number' }, { key: 'halfDayMinutes', label: 'Half-day minutes', type: 'number' }, { key: 'overtimeThresholdMinutes', label: 'OT threshold (min)', type: 'number' }, { key: 'weeklyOffs', label: 'Weekly offs (SAT,SUN)', type: 'text' }, { key: 'defaultShift', label: 'Default shift', type: 'bool' }, { key: 'active', label: 'Active', type: 'bool' }],
    toForm: (s) => ({ ...s, startTime: String(s['startTime']).slice(0, 5), endTime: String(s['endTime']).slice(0, 5) }),
    toPayload: (v) => ({ ...v, startTime: String(v['startTime']).length === 5 ? v['startTime'] + ':00' : v['startTime'], endTime: String(v['endTime']).length === 5 ? v['endTime'] + ':00' : v['endTime'], graceMinutes: Number(v['graceMinutes'] || 0), standardMinutes: Number(v['standardMinutes'] || 480), fullDayMinutes: Number(v['fullDayMinutes'] || 420), halfDayMinutes: Number(v['halfDayMinutes'] || 240), overtimeThresholdMinutes: Number(v['overtimeThresholdMinutes'] || 30), active: v['active'] !== false }),
    create: { path: '/api/v1/attendance/shifts' }, update: { path: (r) => `/api/v1/attendance/shifts/${r['id']}` }, remove: { path: (r) => `/api/v1/attendance/shifts/${r['id']}` } }));
  async assignShift() {
    const shifts = (await this.api.get<any[]>('/api/v1/attendance/shifts')) ?? [];
    await openForm(this.dialog, { title: 'Assign shift', fields: [{ key: 'shiftId', label: 'Shift', type: 'select', required: true, choices: shifts.map((s) => ({ value: s.id, label: `${s.code} — ${s.name}` })) }, { key: 'employeeId', label: 'Employee', type: 'employee', required: true }, { key: 'effectiveFrom', label: 'Effective from', type: 'date', required: true }, { key: 'effectiveTo', label: 'Effective to', type: 'date' }], defaults: { effectiveFrom: today() },
      onSubmit: async (v) => { await this.api.post(`/api/v1/attendance/shifts/${v['shiftId']}/assignments`, { employeeId: v['employeeId'], effectiveFrom: v['effectiveFrom'], effectiveTo: v['effectiveTo'] || null }); this.host.toast('success', 'Shift assigned'); } });
  }
  async missingJob() { try { const r: any = await this.api.post('/api/v1/attendance/jobs/missing-punch'); this.host.toast('success', `Missing-punch job: ${JSON.stringify(r).slice(0, 80)}`); } catch (e: any) { this.host.toast('error', e.message); } }
  async simulate() {
    await openForm(this.dialog, { title: 'Simulate biometric punch import', fields: [{ key: 'employeeId', label: 'Employee', type: 'employee', required: true, full: true }, { key: 'date', label: 'Date', type: 'date', required: true }], defaults: { date: today() },
      onSubmit: async (v) => { const d = String(v['date']); const r: any = await this.api.post('/api/v1/attendance/punches/import', { punches: [{ employeeId: v['employeeId'], timestamp: new Date(`${d}T09:02:00`).toISOString() }, { employeeId: v['employeeId'], timestamp: new Date(`${d}T18:11:00`).toISOString() }] }); this.host.toast('success', `Imported: ${JSON.stringify(r).slice(0, 80)}`); } });
    void fmtDate;
  }
}
