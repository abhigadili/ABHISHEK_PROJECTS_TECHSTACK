import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import type { EChartsOption } from 'echarts';
import { Api, ChartCardComponent, ChipComponent, Directory, Host, IconComponent, StatCardComponent, StatusChipComponent, TPipe, barOption, donutOption, sanitizeHtml, type DirEntry, type OrgRefs } from '@hrp/ui-angular';
import { fmtDate, fmtDateTime } from '@hrp/utils';
import { ROLE_LABELS } from '@hrp/api-contract';

interface Task { title: string; sub: string; icon: string; link: string }

@Component({
  selector: 'ess-dashboard', standalone: true,
  imports: [MatButtonModule, MatProgressBarModule, IconComponent, StatCardComponent, ChartCardComponent, ChipComponent, StatusChipComponent, TPipe],
  template: `
  <div class="hrp-page">
    <section class="hero hrp-card">
      <div style="min-width:0">
        <div class="hrp-muted">{{ greeting() }}</div>
        <h1>{{ name() }}</h1>
        <div class="hrp-row" style="flex-wrap:wrap;gap:8px"><hrp-chip>{{ roleLabel() }}</hrp-chip> @if (designation()) { <span class="hrp-muted">{{ designation() }} · {{ department() }}</span> }</div>
      </div>
      <span class="hrp-spacer"></span>
      <div class="completion"><div class="hrp-muted" style="font-size:12px">{{ 'dash.profileCompletion' | t }}</div><div class="pct">{{ completion() }}%</div><mat-progress-bar mode="determinate" [value]="completion()" /><a (click)="go('/ess/profile')" style="cursor:pointer;font-size:12px">Complete your profile →</a></div>
    </section>

    <section class="hrp-card"><h2><hrp-icon name="bolt" />{{ 'dash.quickActions' | t }}</h2>
      <div class="hrp-actions">
        @if (!today()) { <button mat-flat-button (click)="punch('in')" [disabled]="busy()"><hrp-icon name="login" /> {{ 'dash.checkIn' | t }}</button> }
        @else if (!today()?.checkOut) { <button mat-flat-button (click)="punch('out')" [disabled]="busy()"><hrp-icon name="logout" /> {{ 'dash.checkOut' | t }} <small>(in {{ time(today()?.checkIn) }})</small></button> }
        @else { <hrp-chip tone="success">Worked {{ minutes(today()?.workedMinutes) }} today</hrp-chip> }
        <button mat-stroked-button (click)="go('/tl/leave?tab=apply')"><hrp-icon name="beach_access" /> {{ 'dash.applyLeave' | t }}</button>
        <button mat-stroked-button (click)="go('/tl/timesheets')"><hrp-icon name="timer" /> {{ 'dash.logTime' | t }}</button>
        <button mat-stroked-button (click)="go('/ps/expenses?new=1')"><hrp-icon name="receipt_long" /> {{ 'dash.submitExpense' | t }}</button>
        <button mat-stroked-button (click)="go('/ps/helpdesk?new=1')"><hrp-icon name="support_agent" /> {{ 'dash.raiseTicket' | t }}</button>
        <button mat-stroked-button (click)="go('/ess/documents')"><hrp-icon name="upload_file" /> Upload document</button>
      </div></section>

    <div class="hrp-grid cols-4">
      <hrp-stat-card [label]="'dash.present' | t" [value]="att()?.presentDays ?? 0" icon="how_to_reg" tone="success" [hint]="'of ' + (att()?.workingDays ?? 0) + ' working days'" [loading]="loading()" />
      <hrp-stat-card label="Leave taken" [value]="att()?.leaveDays ?? 0" icon="beach_access" tone="info" hint="this month" [loading]="loading()" />
      <hrp-stat-card [label]="'dash.late' | t" [value]="att()?.lateCount ?? 0" icon="schedule" tone="warning" [hint]="(att()?.lateMinutes ?? 0) + ' min total'" [loading]="loading()" />
      <hrp-stat-card label="Leave available" [value]="leaveTotal()" icon="event_available" [hint]="'days across ' + (balances().length) + ' types'" [loading]="loading()" />
    </div>

    @if (mgr(); as m) { <section class="hrp-card"><h2><hrp-icon name="supervisor_account" />My team</h2><div class="hrp-grid cols-4"><div class="team-kpi"><b>{{ m.teamMembers?.length ?? 0 }}</b><small class="hrp-muted">direct reports</small></div><div class="team-kpi"><b>{{ m.pendingLeaveApprovals?.length ?? 0 }}</b><small class="hrp-muted">leave approvals pending</small></div><div class="team-kpi"><b>{{ m.pendingTimesheetApprovals?.length ?? 0 }}</b><small class="hrp-muted">timesheets to approve</small></div><div class="team-kpi"><b>{{ m.upcomingEmployeeReviews?.length ?? 0 }}</b><small class="hrp-muted">upcoming reviews</small></div></div></section> }
    <div class="hrp-grid main-side">
      <div style="display:flex;flex-direction:column;gap:16px;min-width:0">
        <div class="hrp-grid cols-2">
          <hrp-chart-card [title]="'dash.attendance' | t" [option]="attOpt()" [loading]="loading()" [empty]="!att()" [height]="250" />
          <hrp-chart-card [title]="'dash.leaveBalance' | t" [option]="leaveOpt()" [loading]="loading()" [empty]="!balances().length" [height]="250" />
        </div>
        <section class="hrp-card"><h2><hrp-icon name="campaign" />{{ 'dash.announcements' | t }}</h2>
          @for (a of announcements(); track a.id) { <article class="ann"><div class="hrp-row"><strong>{{ a.title }}</strong><span class="hrp-spacer"></span><hrp-chip tone="info">{{ a.category || 'General' }}</hrp-chip></div><div class="hrp-richtext hrp-muted" [innerHTML]="safe(a.data?.['body'])"></div><small class="hrp-muted">{{ date(a.createdAt) }}</small></article> } @empty { <div class="hrp-muted">No announcements right now.</div> }
        </section>
      </div>
      <div style="display:flex;flex-direction:column;gap:16px;min-width:0">
        <section class="hrp-card"><h2><hrp-icon name="task_alt" />{{ 'dash.approvals' | t }}</h2>
          @for (t of tasks(); track t.title) { <a class="row" (click)="go(t.link)"><hrp-icon [name]="t.icon" /><span style="flex:1;min-width:0"><strong>{{ t.title }}</strong><br /><small class="hrp-muted">{{ t.sub }}</small></span></a> } @empty { <div class="hrp-muted">Nothing is waiting for you.</div> }
        </section>
        <section class="hrp-card"><h2><hrp-icon name="celebration" />{{ 'dash.holidays' | t }}</h2>
          @for (h of holidays(); track h.id) { <div class="row"><span class="date"><b>{{ day(h.holidayDate) }}</b><small>{{ mon(h.holidayDate) }}</small></span><span style="flex:1"><strong>{{ h.name }}</strong><br /><small class="hrp-muted">{{ h.type }}</small></span></div> } @empty { <div class="hrp-muted">No upcoming holidays.</div> }
        </section>
        <section class="hrp-card"><h2><hrp-icon name="cake" />{{ 'dash.birthdays' | t }}</h2>
          @for (b of birthdays(); track b.key) { <div class="row"><span class="hrp-avatar">{{ b.initials }}</span><span style="flex:1"><strong>{{ b.name }}</strong><br /><small class="hrp-muted">{{ b.label }}</small></span></div> } @empty { <div class="hrp-muted">Nothing in the next 30 days.</div> }
        </section>
        <section class="hrp-card"><h2><hrp-icon name="event" />{{ 'dash.events' | t }}</h2>
          @for (e of events(); track e.id) { <div class="row"><hrp-icon name="event" /><span style="flex:1"><strong>{{ e.title }}</strong><br /><small class="hrp-muted">{{ dt(e.data?.['startsAt']) }} {{ e.data?.['venue'] ? '· ' + e.data?.['venue'] : '' }}</small></span></div> } @empty { <div class="hrp-muted">No upcoming events.</div> }
        </section>
      </div>
    </div>
  </div>`,
  styles: [`.team-kpi{display:flex;flex-direction:column;gap:2px} .team-kpi b{font-size:24px;line-height:1.2} .hero{display:flex;gap:24px;align-items:center;flex-wrap:wrap;background:linear-gradient(120deg,var(--hrp-primary-soft),var(--hrp-surface) 60%)} .hero h1{margin:2px 0 8px;font-size:28px} .completion{min-width:240px} .pct{font-size:26px;font-weight:700}
    .ann{padding:10px 0;border-bottom:1px solid var(--hrp-border)} .ann:last-child{border:0} .row{display:flex;gap:12px;align-items:center;padding:8px 0;cursor:pointer;color:inherit} .row:hover{text-decoration:none}
    .date{width:44px;text-align:center;border-radius:10px;background:var(--hrp-primary-soft);color:var(--hrp-primary-soft-text);padding:4px 0;display:flex;flex-direction:column;line-height:1.1}`],
})
export class DashboardComponent implements OnInit {
  private api = inject(Api);
  private host = inject(Host);
  private dir = inject(Directory);
  loading = signal(true);
  busy = signal(false);
  dash = signal<any>(null);
  today = signal<any>(null);
  announcements = signal<any[]>([]);
  events = signal<any[]>([]);
  tasks = signal<Task[]>([]);
  mgr = signal<any>(null);
  birthdays = signal<{ key: string; name: string; initials: string; label: string }[]>([]);
  completion = signal(0);
  org: OrgRefs | null = null;
  safe = sanitizeHtml;
  profile = computed(() => this.dash()?.profile);
  att = computed(() => this.dash()?.attendanceSummary);
  balances = computed<any[]>(() => this.dash()?.leaveBalance ?? []);
  holidays = computed<any[]>(() => (this.dash()?.upcomingHolidays ?? []).slice(0, 4));
  leaveTotal = computed(() => this.balances().reduce((s, b) => s + (b.available ?? 0), 0));
  name = computed(() => this.profile()?.fullName ?? this.host.user()?.username ?? '');
  roleLabel = computed(() => { const r = this.host.user()?.roles?.[0] ?? 'EMPLOYEE'; return this.host.t(`role.${r}`, ROLE_LABELS[r] ?? r); });
  designation = computed(() => this.org?.designations[this.profile()?.designationId ?? ''] ?? '');
  department = computed(() => this.org?.departments[this.profile()?.departmentId ?? ''] ?? '');
  greeting = computed(() => { const h = new Date().getHours(); return this.host.t(h < 12 ? 'dash.greeting.morning' : h < 17 ? 'dash.greeting.afternoon' : 'dash.greeting.evening'); });
  attOpt = computed<EChartsOption>(() => { const a = this.att(); return a ? donutOption([{ name: 'Present', value: a.presentDays + a.halfDays * 0.5 }, { name: 'Leave', value: a.leaveDays }, { name: 'Absent', value: Math.max(0, a.absentDays) }, { name: 'WFH', value: a.wfhDays }, { name: 'Holidays', value: a.holidays }]) : {}; });
  leaveOpt = computed<EChartsOption>(() => barOption(this.balances().filter((b) => b.available > 0 || b.used > 0).map((b) => ({ name: b.leaveTypeCode, available: b.available, used: b.used })), [{ key: 'available', label: 'Available' }, { key: 'used', label: 'Used' }], { stacked: true }));
  date = (v: string) => fmtDate(v, this.host.bcp47());
  dt = (v: string) => (v ? fmtDateTime(v, this.host.bcp47()) : '');
  day = (v: string) => new Date(v).getDate();
  mon = (v: string) => new Date(v).toLocaleString(this.host.bcp47(), { month: 'short' });
  time = (v?: string) => (v ? new Date(v).toLocaleTimeString(this.host.bcp47(), { hour: '2-digit', minute: '2-digit' }) : '');
  minutes = (m?: number) => `${Math.floor((m ?? 0) / 60)}h ${(m ?? 0) % 60}m`;
  go = (p: string) => this.host.navigate(p);
  async ngOnInit() {
    this.org = await this.dir.org().catch(() => null);
    const [d, t, ann, ev] = await Promise.all([this.api.safe<any>('/api/v1/dashboard/employee'), this.api.safe<any[]>('/api/v1/attendance/me', { from: new Date().toISOString().slice(0, 10), to: new Date().toISOString().slice(0, 10) }).then((l) => (l ?? []).find((x: any) => x.workDate === new Date().toLocaleDateString('en-CA')) ?? null), this.api.safe<any>('/api/v1/engagement/announcements', { status: 'PUBLISHED', size: 4 }), this.api.safe<any>('/api/v1/engagement/events', { size: 3, sort: 'createdAt,desc' })]);
    this.dash.set(d); this.today.set(t && t.id ? t : null); this.announcements.set(ann?.content ?? []); this.events.set((ev?.content ?? []).filter((e: any) => e.status === 'SCHEDULED'));
    this.loading.set(false);
    if (this.host.hasRole('MANAGER', 'PROJECT_MANAGER', 'HR_ADMIN', 'HR_EXECUTIVE')) this.mgr.set(await this.api.safe('/api/v1/dashboard/manager'));
    this.loadTasks(); this.loadBirthdays(); this.loadCompletion();
  }
  async punch(kind: 'in' | 'out') {
    this.busy.set(true);
    try { const r = kind === 'in' ? await this.api.post<any>('/api/v1/attendance/check-in', { workMode: 'OFFICE' }) : await this.api.post<any>('/api/v1/attendance/check-out', {}); this.today.set(r); this.host.toast('success', kind === 'in' ? 'Checked in' : 'Checked out'); const d = await this.api.safe<any>('/api/v1/dashboard/employee'); this.dash.set(d); }
    catch (e: any) { this.host.toast('error', e.message); } finally { this.busy.set(false); }
  }
  private async loadTasks() {
    const [leaves, ts, corr, claims, enrol, tickets, tk] = await Promise.all([this.api.safe<any[]>('/api/v1/leaves/approvals/pending'), this.api.safe<any[]>('/api/v1/timesheets/approvals/pending'), this.api.safe<any[]>('/api/v1/attendance/corrections/pending'),
      this.api.safe<any>('/api/v1/expenses/claims', { scope: 'assigned', size: 5 }), this.api.safe<any>('/api/v1/learning/enrollments', { scope: 'assigned', size: 5 }), this.api.safe<any>('/api/v1/helpdesk/tickets', { scope: 'assigned', size: 5 }), this.api.safe<any>('/api/v1/onboarding/tasks', { scope: 'assigned', size: 5 })]);
    const out: Task[] = [];
    const arr = (x: any) => (Array.isArray(x) ? x : x?.content ?? []);
    arr(leaves).forEach((l: any) => out.push({ title: `Leave: ${l.employeeName ?? ''}`, sub: `${l.fromDate} → ${l.toDate}`, icon: 'beach_access', link: '/tl/leave?tab=approvals' }));
    arr(ts).forEach((l: any) => out.push({ title: `Timesheet: ${l.employeeName ?? ''}`, sub: `Week of ${l.weekStart}`, icon: 'timer', link: '/tl/timesheets?tab=approvals' }));
    arr(corr).forEach((l: any) => out.push({ title: `Attendance correction: ${l.employeeName ?? ''}`, sub: l.workDate, icon: 'fingerprint', link: '/tl/attendance?tab=approvals' }));
    arr(claims).filter((r: any) => r.status === 'SUBMITTED' || r.status === 'MANAGER_APPROVED').forEach((r: any) => out.push({ title: r.title, sub: `Expense · ${r.ownerName}`, icon: 'receipt_long', link: '/ps/expenses' }));
    arr(enrol).filter((r: any) => r.status === 'REQUESTED').forEach((r: any) => out.push({ title: r.title, sub: `Training request · ${r.ownerName}`, icon: 'school', link: '/ps/learning?tab=enrollments' }));
    arr(tickets).filter((r: any) => !['CLOSED', 'RESOLVED'].includes(r.status)).forEach((r: any) => out.push({ title: r.title, sub: `Ticket · ${r.refCode}`, icon: 'support_agent', link: '/ps/helpdesk' }));
    arr(tk).filter((r: any) => r.status !== 'DONE').forEach((r: any) => out.push({ title: r.title, sub: 'Onboarding task', icon: 'checklist', link: '/tal/onboarding' }));
    this.tasks.set(out.slice(0, 6));
  }
  private async loadBirthdays() {
    try {
      const map = Object.values(await this.dir.map());
      const now = new Date(); const out: { key: string; name: string; initials: string; label: string; at: number }[] = [];
      for (const e of map as (DirEntry & { birthday?: string; joiningDate?: string })[]) {
        const add = (md: string, label: string) => { const [m, d] = md.split('-').map(Number); let at = new Date(now.getFullYear(), m - 1, d); if (at.getTime() < now.getTime() - 864e5) at = new Date(now.getFullYear() + 1, m - 1, d); const diff = (at.getTime() - now.getTime()) / 864e5; if (diff <= 30) out.push({ key: e.id + label, name: e.fullName, initials: e.fullName.split(' ').map((p) => p[0]).slice(0, 2).join(''), label: `${label} · ${at.toLocaleDateString(this.host.bcp47(), { day: 'numeric', month: 'short' })}`, at: at.getTime() }); };
        if (e.birthday) add(e.birthday, 'Birthday');
        if (e.joiningDate) { const y = new Date(e.joiningDate); if (y.getFullYear() < now.getFullYear()) add(`${y.getMonth() + 1}-${y.getDate()}`, `${now.getFullYear() - y.getFullYear()}-year work anniversary`); }
      }
      this.birthdays.set(out.sort((a, b) => a.at - b.at).slice(0, 5));
    } catch { /* optional */ }
  }
  private async loadCompletion() {
    const id = this.host.user()?.employeeId; if (!id) return;
    const p = this.profile();
    const checks = await Promise.all([this.api.safe<any[]>(`/api/v1/employees/${id}/emergency-contacts`), this.api.safe<any[]>(`/api/v1/employees/${id}/education`), this.api.safe<any[]>(`/api/v1/employees/${id}/experience`), this.api.safe<any>(`/api/v1/employees/${id}/bank-details`), this.api.safe<any[]>(`/api/v1/employees/${id}/addresses`), this.api.safe<any>('/api/v1/profile/dependents', { size: 1 }), this.api.safe<any>('/api/v1/learning/skills', { size: 1 }), this.api.safe<any>('/api/v1/profile/tax-info', { size: 1 })]);
    let score = 0; const total = 11;
    if (p?.contact?.phone) score++; if (p?.dateOfBirth) score++; if (p?.maritalStatus) score++;
    const has = (x: any) => (Array.isArray(x) ? x.length > 0 : x?.content ? x.content.length > 0 : !!x && !!(x.accountNumber || x.bankName || x.id));
    checks.forEach((c) => { if (has(c)) score++; });
    this.completion.set(Math.round((score / total) * 100));
  }
}
