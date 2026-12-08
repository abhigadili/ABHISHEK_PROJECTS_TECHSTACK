import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import type { EChartsOption } from 'echarts';
import {
  Api,
  ChartCardComponent,
  ChipComponent,
  Directory,
  Host,
  IconComponent,
  StatCardComponent,
  StatusChipComponent,
  TPipe,
  barOption,
  donutOption,
  sanitizeHtml,
  type DirEntry,
  type OrgRefs,
} from '@hrp/ui-angular';
import { fmtDate, fmtDateTime } from '@hrp/utils';
import { ROLE_LABELS } from '@hrp/api-contract';

interface Task {
  title: string;
  sub: string;
  icon: string;
  link: string;
}

@Component({
  selector: 'ess-dashboard',
  standalone: true,
  imports: [
    MatButtonModule,
    MatProgressBarModule,
    IconComponent,
    StatCardComponent,
    ChartCardComponent,
    ChipComponent,
    StatusChipComponent,
    TPipe,
  ],
  templateUrl: './dashboard.component.html',
  styles: [
    `
      .team-kpi {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .team-kpi b {
        font-size: 24px;
        line-height: 1.2;
      }
      .hero {
        display: flex;
        gap: 24px;
        align-items: center;
        flex-wrap: wrap;
        background: linear-gradient(120deg, var(--hrp-primary-soft), var(--hrp-surface) 60%);
      }
      .hero h1 {
        margin: 2px 0 8px;
        font-size: 28px;
      }
      .completion {
        min-width: 240px;
      }
      .pct {
        font-size: 26px;
        font-weight: 700;
      }
      .ann {
        padding: 10px 0;
        border-bottom: 1px solid var(--hrp-border);
      }
      .ann:last-child {
        border: 0;
      }
      .row {
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 8px 0;
        cursor: pointer;
        color: inherit;
      }
      .row:hover {
        text-decoration: none;
      }
      .date {
        width: 44px;
        text-align: center;
        border-radius: 10px;
        background: var(--hrp-primary-soft);
        color: var(--hrp-primary-soft-text);
        padding: 4px 0;
        display: flex;
        flex-direction: column;
        line-height: 1.1;
      }
    `,
  ],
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
  roleLabel = computed(() => {
    const r = this.host.user()?.roles?.[0] ?? 'EMPLOYEE';
    return this.host.t(`role.${r}`, ROLE_LABELS[r] ?? r);
  });
  designation = computed(() => this.org?.designations[this.profile()?.designationId ?? ''] ?? '');
  department = computed(() => this.org?.departments[this.profile()?.departmentId ?? ''] ?? '');
  greeting = computed(() => {
    const h = new Date().getHours();
    return this.host.t(h < 12 ? 'dash.greeting.morning' : h < 17 ? 'dash.greeting.afternoon' : 'dash.greeting.evening');
  });
  attOpt = computed<EChartsOption>(() => {
    const a = this.att();
    return a
      ? donutOption([
          { name: 'Present', value: a.presentDays + a.halfDays * 0.5 },
          { name: 'Leave', value: a.leaveDays },
          { name: 'Absent', value: Math.max(0, a.absentDays) },
          { name: 'WFH', value: a.wfhDays },
          { name: 'Holidays', value: a.holidays },
        ])
      : {};
  });
  leaveOpt = computed<EChartsOption>(() =>
    barOption(
      this.balances()
        .filter((b) => b.available > 0 || b.used > 0)
        .map((b) => ({ name: b.leaveTypeCode, available: b.available, used: b.used })),
      [
        { key: 'available', label: 'Available' },
        { key: 'used', label: 'Used' },
      ],
      { stacked: true }
    )
  );
  date = (v: string) => fmtDate(v, this.host.bcp47());
  dt = (v: string) => (v ? fmtDateTime(v, this.host.bcp47()) : '');
  day = (v: string) => new Date(v).getDate();
  mon = (v: string) => new Date(v).toLocaleString(this.host.bcp47(), { month: 'short' });
  time = (v?: string) =>
    v ? new Date(v).toLocaleTimeString(this.host.bcp47(), { hour: '2-digit', minute: '2-digit' }) : '';
  minutes = (m?: number) => `${Math.floor((m ?? 0) / 60)}h ${(m ?? 0) % 60}m`;
  go = (p: string) => this.host.navigate(p);
  async ngOnInit() {
    this.org = await this.dir.org().catch(() => null);
    const [d, t, ann, ev] = await Promise.all([
      this.api.safe<any>('/api/v1/dashboard/employee'),
      this.api
        .safe<any[]>('/api/v1/attendance/me', {
          from: new Date().toISOString().slice(0, 10),
          to: new Date().toISOString().slice(0, 10),
        })
        .then((l) => (l ?? []).find((x: any) => x.workDate === new Date().toLocaleDateString('en-CA')) ?? null),
      this.api.safe<any>('/api/v1/engagement/announcements', { status: 'PUBLISHED', size: 4 }),
      this.api.safe<any>('/api/v1/engagement/events', { size: 3, sort: 'createdAt,desc' }),
    ]);
    this.dash.set(d);
    this.today.set(t && t.id ? t : null);
    this.announcements.set(ann?.content ?? []);
    this.events.set((ev?.content ?? []).filter((e: any) => e.status === 'SCHEDULED'));
    this.loading.set(false);
    if (this.host.hasRole('MANAGER', 'PROJECT_MANAGER', 'HR_ADMIN', 'HR_EXECUTIVE'))
      this.mgr.set(await this.api.safe('/api/v1/dashboard/manager'));
    this.loadTasks();
    this.loadBirthdays();
    this.loadCompletion();
  }
  async punch(kind: 'in' | 'out') {
    this.busy.set(true);
    try {
      const r =
        kind === 'in'
          ? await this.api.post<any>('/api/v1/attendance/check-in', { workMode: 'OFFICE' })
          : await this.api.post<any>('/api/v1/attendance/check-out', {});
      this.today.set(r);
      this.host.toast('success', kind === 'in' ? 'Checked in' : 'Checked out');
      const d = await this.api.safe<any>('/api/v1/dashboard/employee');
      this.dash.set(d);
    } catch (e: any) {
      this.host.toast('error', e.message);
    } finally {
      this.busy.set(false);
    }
  }
  private async loadTasks() {
    const [leaves, ts, corr, claims, enrol, tickets, tk] = await Promise.all([
      this.api.safe<any[]>('/api/v1/leaves/approvals/pending'),
      this.api.safe<any[]>('/api/v1/timesheets/approvals/pending'),
      this.api.safe<any[]>('/api/v1/attendance/corrections/pending'),
      this.api.safe<any>('/api/v1/expenses/claims', { scope: 'assigned', size: 5 }),
      this.api.safe<any>('/api/v1/learning/enrollments', { scope: 'assigned', size: 5 }),
      this.api.safe<any>('/api/v1/helpdesk/tickets', { scope: 'assigned', size: 5 }),
      this.api.safe<any>('/api/v1/onboarding/tasks', { scope: 'assigned', size: 5 }),
    ]);
    const out: Task[] = [];
    const arr = (x: any) => (Array.isArray(x) ? x : x?.content ?? []);
    arr(leaves).forEach((l: any) =>
      out.push({
        title: `Leave: ${l.employeeName ?? ''}`,
        sub: `${l.fromDate} → ${l.toDate}`,
        icon: 'beach_access',
        link: '/tl/leave?tab=approvals',
      })
    );
    arr(ts).forEach((l: any) =>
      out.push({
        title: `Timesheet: ${l.employeeName ?? ''}`,
        sub: `Week of ${l.weekStart}`,
        icon: 'timer',
        link: '/tl/timesheets?tab=approvals',
      })
    );
    arr(corr).forEach((l: any) =>
      out.push({
        title: `Attendance correction: ${l.employeeName ?? ''}`,
        sub: l.workDate,
        icon: 'fingerprint',
        link: '/tl/attendance?tab=approvals',
      })
    );
    arr(claims)
      .filter((r: any) => r.status === 'SUBMITTED' || r.status === 'MANAGER_APPROVED')
      .forEach((r: any) =>
        out.push({ title: r.title, sub: `Expense · ${r.ownerName}`, icon: 'receipt_long', link: '/ps/expenses' })
      );
    arr(enrol)
      .filter((r: any) => r.status === 'REQUESTED')
      .forEach((r: any) =>
        out.push({
          title: r.title,
          sub: `Training request · ${r.ownerName}`,
          icon: 'school',
          link: '/ps/learning?tab=enrollments',
        })
      );
    arr(tickets)
      .filter((r: any) => !['CLOSED', 'RESOLVED'].includes(r.status))
      .forEach((r: any) =>
        out.push({ title: r.title, sub: `Ticket · ${r.refCode}`, icon: 'support_agent', link: '/ps/helpdesk' })
      );
    arr(tk)
      .filter((r: any) => r.status !== 'DONE')
      .forEach((r: any) =>
        out.push({ title: r.title, sub: 'Onboarding task', icon: 'checklist', link: '/tal/onboarding' })
      );
    this.tasks.set(out.slice(0, 6));
  }
  private async loadBirthdays() {
    try {
      const map = Object.values(await this.dir.map());
      const now = new Date();
      const out: { key: string; name: string; initials: string; label: string; at: number }[] = [];
      for (const e of map as (DirEntry & { birthday?: string; joiningDate?: string })[]) {
        const add = (md: string, label: string) => {
          const [m, d] = md.split('-').map(Number);
          let at = new Date(now.getFullYear(), m - 1, d);
          if (at.getTime() < now.getTime() - 864e5) at = new Date(now.getFullYear() + 1, m - 1, d);
          const diff = (at.getTime() - now.getTime()) / 864e5;
          if (diff <= 30)
            out.push({
              key: e.id + label,
              name: e.fullName,
              initials: e.fullName
                .split(' ')
                .map((p) => p[0])
                .slice(0, 2)
                .join(''),
              label: `${label} · ${at.toLocaleDateString(this.host.bcp47(), { day: 'numeric', month: 'short' })}`,
              at: at.getTime(),
            });
        };
        if (e.birthday) add(e.birthday, 'Birthday');
        if (e.joiningDate) {
          const y = new Date(e.joiningDate);
          if (y.getFullYear() < now.getFullYear())
            add(`${y.getMonth() + 1}-${y.getDate()}`, `${now.getFullYear() - y.getFullYear()}-year work anniversary`);
        }
      }
      this.birthdays.set(out.sort((a, b) => a.at - b.at).slice(0, 5));
    } catch {
      /* optional */
    }
  }
  private async loadCompletion() {
    const id = this.host.user()?.employeeId;
    if (!id) return;
    const p = this.profile();
    const checks = await Promise.all([
      this.api.safe<any[]>(`/api/v1/employees/${id}/emergency-contacts`),
      this.api.safe<any[]>(`/api/v1/employees/${id}/education`),
      this.api.safe<any[]>(`/api/v1/employees/${id}/experience`),
      this.api.safe<any>(`/api/v1/employees/${id}/bank-details`),
      this.api.safe<any[]>(`/api/v1/employees/${id}/addresses`),
      this.api.safe<any>('/api/v1/profile/dependents', { size: 1 }),
      this.api.safe<any>('/api/v1/learning/skills', { size: 1 }),
      this.api.safe<any>('/api/v1/profile/tax-info', { size: 1 }),
    ]);
    let score = 0;
    const total = 11;
    if (p?.contact?.phone) score++;
    if (p?.dateOfBirth) score++;
    if (p?.maritalStatus) score++;
    const has = (x: any) =>
      Array.isArray(x)
        ? x.length > 0
        : x?.content
        ? x.content.length > 0
        : !!x && !!(x.accountNumber || x.bankName || x.id);
    checks.forEach((c) => {
      if (has(c)) score++;
    });
    this.completion.set(Math.round((score / total) * 100));
  }
}
