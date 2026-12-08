import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import type { CrudConfig } from '@hrp/api-contract';
import { Api, CalItem, ChipComponent, CrudPageComponent, Directory, Host, IconComponent, MonthCalendarComponent, PageHeaderComponent, StatCardComponent, confirmDialog, openForm } from '@hrp/ui-angular';
import { fmtDate, today } from '@hrp/utils';

const TABS = ['overview', 'apply', 'history', 'calendar', 'team', 'approvals', 'manage'] as const;
const TONE: Record<string, CalItem['tone']> = { APPROVED: 'success', PENDING: 'warning', PENDING_MANAGER: 'warning', PENDING_HR: 'warning', REJECTED: 'danger', CANCELLED: 'neutral' };

@Component({
  selector: 'tl-leave', standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggleModule, MatTabsModule, MatProgressBarModule, PageHeaderComponent, StatCardComponent, CrudPageComponent, MonthCalendarComponent, IconComponent, ChipComponent],
  template: `
  <div class="hrp-page" style="gap:12px;padding-bottom:0"><hrp-page-header title="Leave" subtitle="Balances, applications, calendars and approvals." />
    <mat-tab-group [selectedIndex]="index()" (selectedIndexChange)="select($event)" animationDuration="120ms" mat-stretch-tabs="false" mat-align-tabs="start">
      <mat-tab label="Overview" /><mat-tab label="Apply" /><mat-tab label="History" /><mat-tab label="My calendar" /><mat-tab label="Team calendar" /><mat-tab [label]="'Approvals' + (pending() ? ' (' + pending() + ')' : '')" />@if (hr) { <mat-tab label="Policies & balances" /> }
    </mat-tab-group></div>
  <div class="hrp-page" style="padding-top:12px">
  @switch (index()) {
    @case (0) {
      <div class="hrp-grid cols-3">@for (b of balances(); track b.leaveTypeId) { <section class="hrp-card"><div class="hrp-row"><strong>{{ b.leaveTypeName }}</strong><span class="hrp-spacer"></span><hrp-chip>{{ b.leaveTypeCode }}</hrp-chip></div>
        <div style="font-size:30px;font-weight:700;margin:6px 0">{{ b.available }} <small class="hrp-muted" style="font-size:13px">days available</small></div>
        <mat-progress-bar mode="determinate" [value]="pct(b)" /><div class="hrp-muted" style="font-size:12px;margin-top:6px">Entitled {{ b.opening + b.accrued + b.carriedForward + b.adjusted }} · used {{ b.used }} · pending {{ b.pending }}@if (b.carriedForward) { · carried {{ b.carriedForward }} }</div></section> }</div>
      @if (upcomingLeaves().length) { <section class="hrp-card"><h2><hrp-icon name="upcoming" />Upcoming team leave</h2>@for (u of upcomingLeaves(); track u.applicationId) { <div class="hrp-row" style="padding:4px 0"><b>{{ u.employeeName }}</b><span>{{ u.leaveTypeName }}</span><span class="hrp-muted">{{ u.fromDate }} → {{ u.toDate }}</span></div> }</section> }
      <section class="hrp-card"><h2><hrp-icon name="savings" />Leave encashment</h2>
        @if (encashable().length) { @for (e of encashable(); track e.leaveTypeId) { <div class="hrp-row" style="padding:6px 0"><span>{{ e.leaveTypeName }} — encashable {{ e.encashableDays }} days</span><span class="hrp-spacer"></span><button mat-stroked-button (click)="encash(e)">Encash…</button></div> } } @else { <div class="hrp-muted">No encashable balance under your policy right now.</div> }</section>
      <section class="hrp-card flush"><div style="padding:16px 20px 0"><h2>Balance history</h2></div>@if (cfgHistory(); as c) { <hrp-crud-page [cfg]="c" /> }</section>
    }
    @case (1) {
      <section class="hrp-card" style="max-width:760px"><h2><hrp-icon name="edit_calendar" />Apply for leave</h2>
        <form [formGroup]="form" (ngSubmit)="apply()" class="hrp-grid cols-2" novalidate>
          <mat-form-field appearance="outline" style="grid-column:1/-1"><mat-label>Leave type</mat-label><mat-select formControlName="leaveTypeId">@for (b of balances(); track b.leaveTypeId) { <mat-option [value]="b.leaveTypeId">{{ b.leaveTypeName }} — {{ b.available }} available</mat-option> }</mat-select><mat-error>Select a leave type</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>From</mat-label><input matInput type="date" formControlName="fromDate" /><mat-error>Required</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>To</mat-label><input matInput type="date" formControlName="toDate" /><mat-error>Required</mat-error></mat-form-field>
          <mat-slide-toggle formControlName="halfDayStart">Half day on first day</mat-slide-toggle><mat-slide-toggle formControlName="halfDayEnd">Half day on last day</mat-slide-toggle>
          <mat-form-field appearance="outline" style="grid-column:1/-1"><mat-label>Reason</mat-label><textarea matInput rows="3" formControlName="reason"></textarea></mat-form-field>
          <div style="grid-column:1/-1" class="hrp-row"><span class="hrp-muted">Estimated duration: <strong>{{ days() }}</strong> day(s) (weekends/holidays are excluded by the server)</span><span class="hrp-spacer"></span><button mat-flat-button type="submit" [disabled]="busy()">Submit application</button></div>
        </form></section>
    }
    @case (2) { @if (cfgHistoryApps(); as c) { <hrp-crud-page [cfg]="c" /> } }
    @case (3) { <section class="hrp-card"><hrp-month-calendar [cells]="myCells()" (monthChange)="loadMy($event)" /></section> }
    @case (4) { <section class="hrp-card"><hrp-month-calendar [cells]="teamCells()" (monthChange)="loadTeam($event)" /><p class="hrp-muted" style="margin-top:8px">Shows who is on leave in your team / department (or everyone for HR).</p></section> }
    @case (5) { @if (cfgApprovals(); as c) { <hrp-crud-page [cfg]="c" /> } @if (cfgCancel(); as c) { <hrp-crud-page [cfg]="c" /> } }
    @case (6) {
      <div class="hrp-actions"><button mat-flat-button (click)="adjust()"><hrp-icon name="tune" /> Adjust balance</button><button mat-stroked-button (click)="runJob('accrual')">Run monthly accrual</button><button mat-stroked-button (click)="runJob('carry-forward')">Run year-end carry-forward</button></div>
      @if (cfgTypes(); as c) { <hrp-crud-page [cfg]="c" /> } @if (cfgPolicies(); as c) { <hrp-crud-page [cfg]="c" /> }
    }
  }</div>`,
})
export class LeaveComponent implements OnInit {
  private api = inject(Api);
  private host = inject(Host);
  private dir = inject(Directory);
  private dialog = inject(MatDialog);
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  hr = this.host.ctx.session.hasRole('HR_ADMIN', 'HR_EXECUTIVE');
  index = computed(() => { const i = TABS.indexOf((this.params().get('tab') ?? 'overview') as (typeof TABS)[number]); return i < 0 ? 0 : i; });
  balances = signal<any[]>([]);
  encashable = signal<any[]>([]);
  types = signal<any[]>([]);
  pending = signal(0);
  upcomingLeaves = signal<any[]>([]);
  busy = signal(false);
  myCells = signal<Record<string, CalItem[]>>({});
  teamCells = signal<Record<string, CalItem[]>>({});
  form = this.fb.nonNullable.group({ leaveTypeId: ['', Validators.required], fromDate: [today(), Validators.required], toDate: [today(), Validators.required], halfDayStart: [false], halfDayEnd: [false], reason: [''] });
  days = signal(1);
  private me = () => this.host.user()?.employeeId ?? '';
  pct = (b: any) => { const t = b.opening + b.accrued + b.carriedForward + b.adjusted; return t ? Math.round((b.available / t) * 100) : 0; };
  select(i: number) { this.router.navigate([], { relativeTo: this.route, queryParams: { tab: TABS[i] }, queryParamsHandling: 'merge', replaceUrl: true }); }
  async ngOnInit() {
    await this.loadBalances();
    this.form.valueChanges.subscribe((v) => { if (v.fromDate && v.toDate) { const d = Math.round((new Date(v.toDate).getTime() - new Date(v.fromDate).getTime()) / 864e5) + 1; this.days.set(Math.max(0, d - (v.halfDayStart ? 0.5 : 0) - (v.halfDayEnd && v.toDate !== v.fromDate ? 0.5 : 0))); } });
    this.api.safe<any[]>('/api/v1/leaves/calendar/upcoming').then((u) => this.upcomingLeaves.set((u ?? []).slice(0, 6)));
    this.api.safe<any[]>('/api/v1/leaves/approvals/pending').then((p) => this.pending.set((p ?? []).length));
    this.loadMy(new Date().toISOString().slice(0, 7)); this.loadTeam(new Date().toISOString().slice(0, 7));
  }
  async loadBalances() {
    this.balances.set((await this.api.safe<any[]>('/api/v1/leaves/balances/me')) ?? []);
    const id = this.me();
    if (id) {
      const out: any[] = [];
      for (const b of this.balances().filter((x) => x.available > 0 && /^(EL|PL)$/.test(x.leaveTypeCode))) {
        const e = await this.api.safe<any>(`/api/v1/leaves/balances/${id}/encashable`, { leaveTypeId: b.leaveTypeId });   // HR roles get the policy limit, employees fall back to the available balance
        out.push({ leaveTypeId: b.leaveTypeId, leaveTypeName: b.leaveTypeName, encashableDays: e?.encashableDays ?? e?.days ?? b.available });
      }
      this.encashable.set(out.filter((x) => x.encashableDays > 0));
    }
    this.types.set((await this.api.safe<any[]>('/api/v1/leaves/types')) ?? []);
  }
  private range(m: string) { const [y, mo] = m.split('-').map(Number); return { from: `${m}-01`, to: `${m}-${String(new Date(y, mo, 0).getDate()).padStart(2, '0')}` }; }
  private cells(rows: any[], showName: boolean) {
    const out: Record<string, CalItem[]> = {};
    for (const r of rows) for (let d = new Date(r.fromDate); d <= new Date(r.toDate); d.setDate(d.getDate() + 1)) { const k = d.toISOString().slice(0, 10); (out[k] ??= []).push({ text: showName ? `${(r.employeeName ?? '').split(' ')[0]} · ${r.leaveTypeName}` : r.leaveTypeName, tone: TONE[r.status] ?? 'info', title: `${r.employeeName ?? ''} ${r.leaveTypeName} (${r.status})` }); }
    return out;
  }
  async loadMy(m: string) {
    const r = this.range(m);
    const [cal, hol] = await Promise.all([this.api.safe<any[]>('/api/v1/leaves/calendar', r), this.api.safe<any[]>('/api/v1/holidays/range', r)]);
    const cells = this.cells(cal ?? [], false);
    for (const h of hol ?? []) (cells[h.holidayDate] ??= []).push({ text: h.name, tone: 'primary' });
    this.myCells.set(cells);
  }
  async loadTeam(m: string) { this.teamCells.set(this.cells((await this.api.safe<any[]>('/api/v1/leaves/calendar/team', this.range(m))) ?? [], true)); }
  async apply() {
    this.form.markAllAsTouched(); if (this.form.invalid) { this.host.toast('warning', this.host.t('toast.invalidForm')); return; }
    this.busy.set(true);
    try { const v = this.form.getRawValue(); await this.api.post('/api/v1/leaves/applications', { ...v, reason: v.reason || null }); this.host.toast('success', 'Leave application submitted'); this.form.patchValue({ reason: '' }); await this.loadBalances(); this.select(2); }
    catch (e: any) { this.host.toast('error', e.fieldErrors ? Object.values(e.fieldErrors).join(', ') : e.message); } finally { this.busy.set(false); }
  }
  async encash(e: any) {
    await openForm(this.dialog, { title: `Encash ${e.leaveTypeName}`, fields: [{ key: 'days', label: `Days (max ${e.encashableDays})`, type: 'number', required: true }], defaults: { days: e.encashableDays }, onSubmit: async (v) => { await this.api.post(`/api/v1/leaves/balances/${this.me()}/encash`, { leaveTypeId: e.leaveTypeId, year: new Date().getFullYear(), days: Number(v['days']) }); this.host.toast('success', 'Encashment requested'); await this.loadBalances(); } });
  }
  async adjust() {
    await openForm(this.dialog, { title: 'Adjust leave balance', fields: [{ key: 'employeeId', label: 'Employee', type: 'employee', required: true, full: true }, { key: 'leaveTypeId', label: 'Leave type', type: 'select', required: true, choices: this.types().map((t) => ({ value: t.id, label: t.name })) }, { key: 'days', label: 'Days (+/-)', type: 'number', required: true }, { key: 'reason', label: 'Reason', type: 'textarea', full: true }],
      onSubmit: async (v) => { await this.api.post(`/api/v1/leaves/balances/${v['employeeId']}/adjust`, { leaveTypeId: v['leaveTypeId'], year: new Date().getFullYear(), days: Number(v['days']), reason: v['reason'] || null }); this.host.toast('success', 'Balance adjusted'); } });
  }
  async runJob(kind: 'accrual' | 'carry-forward') {
    if (!(await confirmDialog(this.dialog, { title: `Run ${kind}?`, text: 'Applies the leave policy to every employee. Safe to re-run (idempotent per period).' }))) return;
    try { const r: any = kind === 'accrual' ? await this.api.post('/api/v1/leaves/accrual/run') : await this.api.post('/api/v1/leaves/carry-forward/run'); this.host.toast('success', `Done: ${JSON.stringify(r).slice(0, 80)}`); } catch (e: any) { this.host.toast('error', e.message); }
  }
  private decide = async (id: string, kind: 'approve' | 'reject', base = 'applications') => {
    const c = await confirmDialog(this.dialog, { title: kind === 'approve' ? 'Approve' : 'Reject', askReason: true, danger: kind === 'reject' });
    if (!c) return undefined; await this.api.post(`/api/v1/leaves/${base}/${id}/${kind}`, { comment: c.reason || null }); return kind === 'approve' ? 'Approved' : 'Rejected';
  };
  cfgHistory = computed<CrudConfig | null>(() => this.me() ? { title: 'Balance history', singular: 'Entry', hideHeader: true, canWrite: false, list: { path: `/api/v1/leaves/balances/${this.me()}/history`, paged: true }, columns: [{ key: 'createdAt', header: 'When', type: 'date' }, { key: 'leaveTypeName', header: 'Type', value: (r) => r['leaveTypeName'] ?? r['leaveTypeCode'] }, { key: 'changeType', header: 'Change', value: (r) => r['changeType'] ?? r['type'] }, { key: 'days', header: 'Days' }, { key: 'reason', header: 'Reason' }], fields: [] } : null);
  cfgHistoryApps = computed<CrudConfig>(() => ({
    title: 'Applications', singular: 'Application', hideHeader: true, canWrite: false, list: { path: '/api/v1/leaves/applications/me', paged: true, query: { sort: 'appliedAt,desc' } },
    columns: [{ key: 'leaveTypeName', header: 'Type' }, { key: 'fromDate', header: 'From', type: 'date' }, { key: 'toDate', header: 'To', type: 'date' }, { key: 'days', header: 'Days' }, { key: 'reason', header: 'Reason' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'stage', header: 'Stage' }, { key: 'appliedAt', header: 'Applied', value: (r) => fmtDate(r['appliedAt'], this.host.bcp47()) }], fields: [],
    rowActions: [
      { label: 'Withdraw', icon: 'undo', show: (r) => String(r['status']).startsWith('PENDING'), confirm: 'Withdraw this application?', run: async (r) => { await this.api.post(`/api/v1/leaves/applications/${r['id']}/withdraw`); await this.loadBalances(); return 'Withdrawn'; } },
      { label: 'Request cancellation', icon: 'event_busy', show: (r) => r['status'] === 'APPROVED' && !r['cancelRequested'], run: async (r) => { const c = await confirmDialog(this.dialog, { title: 'Cancel approved leave', askReason: true }); if (!c) return; await this.api.post(`/api/v1/leaves/applications/${r['id']}/cancel`, { reason: c.reason || 'Plan changed' }); return 'Cancellation requested'; } },
      { label: 'Approval trail', icon: 'timeline', run: async (r) => { const a = await this.api.get<any[]>(`/api/v1/leaves/applications/${r['id']}/approvals`); this.host.toast('info', a.length ? a.map((x) => `${x.stage ?? x.level}: ${x.decision ?? x.status}`).join(' → ') : 'No decisions yet'); } },
      { label: 'Add comment', icon: 'comment', run: async (r) => { await openForm(this.dialog, { title: 'Comment', fields: [{ key: 'comment', label: 'Comment', type: 'textarea', full: true, required: true }], onSubmit: async (v) => { await this.api.post(`/api/v1/leaves/applications/${r['id']}/comments`, { comment: v['comment'] }); } }); } },
    ] }));
  cfgApprovals = computed<CrudConfig>(() => ({
    title: 'Pending approvals', singular: 'Application', hideHeader: false, canWrite: false, list: { path: '/api/v1/leaves/approvals/pending' }, emptyHint: 'No leave applications are waiting for your decision.',
    columns: [{ key: 'employeeName', header: 'Employee' }, { key: 'leaveTypeName', header: 'Type' }, { key: 'fromDate', header: 'From', type: 'date' }, { key: 'toDate', header: 'To', type: 'date' }, { key: 'days', header: 'Days' }, { key: 'reason', header: 'Reason' }, { key: 'stage', header: 'Stage' }], fields: [],
    rowActions: [{ label: 'Approve', icon: 'check_circle', run: (r) => this.decide(r['id'], 'approve') }, { label: 'Reject', icon: 'cancel', run: (r) => this.decide(r['id'], 'reject') }] }));
  cfgCancel = computed<CrudConfig>(() => ({
    title: 'Cancellation requests', singular: 'Request', hideHeader: false, canWrite: false, list: { path: '/api/v1/leaves/cancellation-requests' }, emptyHint: 'No cancellation requests.',
    columns: [{ key: 'employeeName', header: 'Employee' }, { key: 'leaveTypeName', header: 'Type' }, { key: 'fromDate', header: 'From', type: 'date' }, { key: 'toDate', header: 'To', type: 'date' }, { key: 'cancelReason', header: 'Reason' }], fields: [],
    rowActions: [{ label: 'Approve cancellation', icon: 'check_circle', run: async (r) => { const c = await confirmDialog(this.dialog, { title: 'Approve cancellation', askReason: true }); if (!c) return; await this.api.post(`/api/v1/leaves/applications/${r['id']}/cancellation/approve`, { comment: c.reason || null }); await this.loadBalances(); return 'Cancellation approved'; } },
      { label: 'Reject cancellation', icon: 'cancel', run: async (r) => { const c = await confirmDialog(this.dialog, { title: 'Reject cancellation', askReason: true, danger: true }); if (!c) return; await this.api.post(`/api/v1/leaves/applications/${r['id']}/cancellation/reject`, { comment: c.reason || null }); return 'Rejected'; } }] }));
  cfgTypes = computed<CrudConfig>(() => ({
    title: 'Leave types', singular: 'Leave type', hideHeader: false, list: { path: '/api/v1/leaves/types' }, columns: [{ key: 'code', header: 'Code' }, { key: 'name', header: 'Name' }, { key: 'paid', header: 'Paid', type: 'bool' }, { key: 'balanceTracked', header: 'Balance tracked', type: 'bool' }, { key: 'halfDayAllowed', header: 'Half day', type: 'bool' }, { key: 'requiresHrApproval', header: 'HR approval', type: 'bool' }, { key: 'active', header: 'Active', type: 'bool' }],
    fields: [{ key: 'code', label: 'Code', type: 'text', required: true }, { key: 'name', label: 'Name', type: 'text', required: true }, { key: 'description', label: 'Description', type: 'text', full: true }, { key: 'paid', label: 'Paid', type: 'bool' }, { key: 'balanceTracked', label: 'Balance tracked', type: 'bool' }, { key: 'halfDayAllowed', label: 'Half-day allowed', type: 'bool' }, { key: 'requiresHrApproval', label: 'Requires HR approval', type: 'bool' }, { key: 'attachmentRequiredFromDays', label: 'Attachment required from (days)', type: 'number' }, { key: 'genderRestriction', label: 'Gender restriction', type: 'select', options: ['MALE', 'FEMALE'] }, { key: 'active', label: 'Active', type: 'bool' }],
    toPayload: (v) => ({ ...v, attachmentRequiredFromDays: v['attachmentRequiredFromDays'] === '' ? null : v['attachmentRequiredFromDays'], genderRestriction: v['genderRestriction'] || null }), create: { path: '/api/v1/leaves/types' }, update: { path: (r) => `/api/v1/leaves/types/${r['id']}` }, remove: { path: (r) => `/api/v1/leaves/types/${r['id']}` } }));
  cfgPolicies = computed<CrudConfig>(() => {
    const t = this.types();
    return { title: 'Leave policies', subtitle: 'Entitlement rules per leave type: CODE=annual/accrualPerMonth/carryForwardMax/encashable(0|1)/encashMaxDays', singular: 'Policy', list: { path: '/api/v1/leaves/policies' },
      columns: [{ key: 'name', header: 'Policy' }, { key: 'defaultPolicy', header: 'Default', type: 'bool' }, { key: 'hrApprovalThresholdDays', header: 'HR approval above (days)' }, { key: 'rules', header: 'Rules', value: (p) => ((p['entitlements'] ?? p['rules'] ?? []) as any[]).length + ' leave types' }, { key: 'active', header: 'Active', type: 'bool' }],
      fields: [{ key: 'name', label: 'Policy name', type: 'text', required: true }, { key: 'description', label: 'Description', type: 'text', full: true }, { key: 'defaultPolicy', label: 'Default policy', type: 'bool' }, { key: 'active', label: 'Active', type: 'bool' }, { key: 'hrApprovalThresholdDays', label: 'HR approval threshold (days)', type: 'number' }, { key: 'rules', label: 'Rules (CODE=annual/accrual/carry/encash/encashMax)', type: 'tags', required: true }],
      toForm: (p) => ({ ...p, rules: ((p['entitlements'] ?? []) as any[]).map((e) => `${t.find((x) => x.id === e.leaveTypeId)?.code ?? e.leaveTypeId}=${e.annualDays}/${e.accrualPerMonth}/${e.carryForwardMax}/${e.encashable ? 1 : 0}/${e.encashmentMaxDays}`) }),
      toPayload: (v) => ({ name: v['name'], description: v['description'] || null, defaultPolicy: !!v['defaultPolicy'], active: v['active'] !== false, hrApprovalThresholdDays: Number(v['hrApprovalThresholdDays'] || 5), rules: (v['rules'] as string[]).map((s) => { const [code, nums] = s.split('='); const [a, ac, c, en, em] = (nums ?? '').split('/').map(Number); return { leaveTypeId: t.find((x) => x.code === code.trim())?.id, annualDays: a || 0, accrualPerMonth: ac || 0, carryForwardMax: c || 0, encashable: en === 1, encashmentMaxDays: em || 0 }; }).filter((r) => r.leaveTypeId) }),
      create: { path: '/api/v1/leaves/policies' }, update: { path: (r) => `/api/v1/leaves/policies/${r['id']}` } };
  });
}
