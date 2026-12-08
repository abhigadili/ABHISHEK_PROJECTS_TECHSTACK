import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import type { CrudConfig } from '@hrp/api-contract';
import {
  Api,
  ChartCardComponent,
  CrudPageComponent,
  Host,
  IconComponent,
  PageHeaderComponent,
  StatCardComponent,
  StatusChipComponent,
  barOption,
  confirmDialog,
  openForm,
} from '@hrp/ui-angular';
import { today } from '@hrp/utils';
import type { EChartsOption } from 'echarts';

const TABS = ['week', 'history', 'approvals', 'reports', 'tasks'] as const;
interface Row {
  key: string;
  projectId: string;
  projectName: string;
  taskId: string;
  billable: boolean;
  hours: number[];
  desc: string;
}
const monday = (d: Date) => {
  const x = new Date(d);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  x.setHours(12, 0, 0, 0);
  return x;
};
const iso = (d: Date) => d.toISOString().slice(0, 10);
const add = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

@Component({
  selector: 'tl-timesheets',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatTabsModule,
    PageHeaderComponent,
    StatCardComponent,
    StatusChipComponent,
    CrudPageComponent,
    IconComponent,
    ChartCardComponent,
  ],
  templateUrl: './timesheets.component.html',
  styles: [
    `
      .grid td,
      .grid th {
        padding: 8px 6px;
      }
      .we {
        background: var(--hrp-surface-2);
      }
      .hr {
        width: 62px;
        text-align: center;
        border: 1px solid var(--hrp-border);
        border-radius: 8px;
        padding: 6px;
        background: var(--hrp-surface);
        color: var(--hrp-text);
        font: inherit;
      }
      .hr:focus {
        outline: 2px solid var(--hrp-primary);
        outline-offset: -1px;
      }
      .sel {
        width: 100%;
        border: 1px solid var(--hrp-border);
        border-radius: 8px;
        padding: 6px;
        background: var(--hrp-surface);
        color: var(--hrp-text);
        font: inherit;
        margin-bottom: 4px;
      }
    `,
  ],
})
export class TimesheetsComponent implements OnInit {
  private api = inject(Api);
  private host = inject(Host);
  private dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  pm = this.host.ctx.session.hasRole('PROJECT_MANAGER', 'HR_ADMIN');
  index = computed(() => {
    const i = TABS.indexOf((this.params().get('tab') ?? 'week') as (typeof TABS)[number]);
    return i < 0 ? 0 : i;
  });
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
  myOpt = signal<EChartsOption>({});
  splitOpt = signal<EChartsOption>({});
  projOpt = signal<EChartsOption | null>(null);
  projName = signal('');
  days = computed(() =>
    Array.from({ length: 7 }, (_, i) => {
      const d = add(this.start(), i);
      return {
        iso: iso(d),
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        date: d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
        weekend: i >= 5,
      };
    })
  );
  weekLabel = computed(() => `${this.days()[0].date} – ${this.days()[6].date}, ${add(this.start(), 6).getFullYear()}`);
  locked = computed(() => ['SUBMITTED', 'APPROVED'].includes(this.sheet()?.status));
  dayTotals = computed(() =>
    Array.from(
      { length: 7 },
      (_, j) =>
        +this.rows()
          .reduce((s, r) => s + (+r.hours[j] || 0), 0)
          .toFixed(2)
    )
  );
  total = computed(
    () =>
      +this.dayTotals()
        .reduce((a, b) => a + b, 0)
        .toFixed(2)
  );
  billable = computed(
    () =>
      +this.rows()
        .filter((r) => r.billable)
        .reduce((s, r) => s + r.hours.reduce((a, b) => a + (+b || 0), 0), 0)
        .toFixed(2)
  );
  rowTotal = (r: Row) => +r.hours.reduce((a, b) => a + (+b || 0), 0).toFixed(2);
  tasksOf = (pid: string) => this.tasks().filter((t) => t.projectId === pid);
  select(i: number) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: TABS[i] },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
  async ngOnInit() {
    const id = this.host.user()?.employeeId;
    this.projects.set(
      id
        ? ((await this.api.safe<any[]>(`/api/v1/projects/employees/${id}`)) ?? []).filter(
            (p) => p.allocationStatus !== 'ENDED'
          )
        : []
    );
    const ap = await this.api.safe<any>('/api/v1/projects', { size: 100 });
    this.allProjects.set(ap?.content ?? []);
    const tl: any[] = [];
    for (const p of this.projects())
      tl.push(...((await this.api.safe<any[]>('/api/v1/timesheets/tasks', { projectId: p.projectId })) ?? []));
    this.tasks.set(tl);
    if (this.allProjects().length) this.taskProject.set(this.allProjects()[0].id);
    this.api
      .safe<any[]>('/api/v1/timesheets/approvals/pending')
      .then((p) => this.pending.set(((Array.isArray(p) ? p : (p as any)?.content) ?? []).length));
    await this.loadWeek();
    this.loadReports();
  }
  async loadWeek() {
    const ws = iso(this.start());
    const t = await this.api.safe<any>(`/api/v1/timesheets/me/week/${ws}`);
    this.sheet.set(t && t.id ? t : null);
    this.totals.set(await this.api.safe<any>(`/api/v1/timesheets/me/week/${ws}/totals`));
    const map = new Map<string, Row>();
    for (const e of t?.entries ?? []) {
      const k = `${e.projectId}|${e.taskId ?? ''}|${e.billable}`;
      const r = map.get(k) ?? {
        key: k,
        projectId: e.projectId,
        projectName: '',
        taskId: e.taskId ?? '',
        billable: !!e.billable,
        hours: Array(7).fill(0),
        desc: '',
      };
      const idx = Math.round((new Date(e.workDate + 'T12:00').getTime() - this.start().getTime()) / 864e5);
      if (idx >= 0 && idx < 7) r.hours[idx] = +e.hours;
      map.set(k, r);
    }
    this.rows.set([...map.values()]);
    if (!this.rows().length && this.projects().length) this.addRow();
  }
  shiftWeek(n: number) {
    this.start.set(add(this.start(), n * 7));
    this.loadWeek();
  }
  thisWeek() {
    this.start.set(monday(new Date()));
    this.loadWeek();
  }
  addRow() {
    const p = this.projects()[0];
    if (!p) {
      this.host.toast('warning', 'No project allocation available');
      return;
    }
    this.rows.update((r) => [
      ...r,
      {
        key: Math.random().toString(36),
        projectId: p.projectId,
        projectName: p.projectName,
        taskId: '',
        billable: p.billable !== false,
        hours: Array(7).fill(0),
        desc: '',
      },
    ]);
  }
  removeRow(i: number) {
    this.rows.update((r) => r.filter((_, k) => k !== i));
  }
  onProject(r: Row) {
    r.taskId = '';
    const p = this.projects().find((x) => x.projectId === r.projectId);
    if (p) r.billable = p.billable !== false;
  }
  setH(r: Row, j: number, v: unknown) {
    r.hours[j] = v === '' || v === null ? 0 : Math.max(0, Math.min(24, Number(v)));
    this.rows.update((x) => [...x]);
  }
  private payload() {
    const entries: any[] = [];
    for (const r of this.rows())
      r.hours.forEach((h, j) => {
        if (+h > 0)
          entries.push({
            projectId: r.projectId,
            taskId: r.taskId || null,
            workDate: this.days()[j].iso,
            hours: +h,
            billable: r.billable,
            description: r.desc || null,
          });
      });
    return { weekStart: iso(this.start()), entries };
  }
  async save() {
    this.busy.set(true);
    try {
      await this.api.put('/api/v1/timesheets/me/entries', this.payload());
      this.host.toast('success', 'Draft saved');
      await this.loadWeek();
    } catch (e: any) {
      this.host.toast('error', e.fieldErrors ? Object.values(e.fieldErrors).join(', ') : e.message);
    } finally {
      this.busy.set(false);
    }
  }
  async submit() {
    this.busy.set(true);
    try {
      await this.api.put('/api/v1/timesheets/me/entries', this.payload());
      await this.api.post(`/api/v1/timesheets/me/week/${iso(this.start())}/submit`);
      this.host.toast('success', 'Timesheet submitted for approval');
      await this.loadWeek();
    } catch (e: any) {
      this.host.toast('error', e.message);
    } finally {
      this.busy.set(false);
    }
  }
  private ask(kind: string) {
    return confirmDialog(this.dialog, {
      title: kind[0].toUpperCase() + kind.slice(1),
      askReason: true,
      danger: kind === 'reject',
    });
  }
  cfgHistory = computed<CrudConfig>(() => ({
    title: 'History',
    singular: 'Timesheet',
    canWrite: false,
    hideHeader: true,
    list: { path: '/api/v1/timesheets/me', paged: true, query: { sort: 'weekStart,desc' } },
    columns: [
      { key: 'weekStart', header: 'Week of', type: 'date' },
      { key: 'totalHours', header: 'Total (h)' },
      { key: 'billableHours', header: 'Billable (h)' },
      { key: 'status', header: 'Status', type: 'status' },
      { key: 'submittedAt', header: 'Submitted', type: 'date' },
      { key: 'decisionComment', header: 'Reviewer comment' },
    ],
    fields: [],
  }));
  cfgApprovals = computed<CrudConfig>(() => ({
    title: 'Timesheets awaiting approval',
    singular: 'Timesheet',
    canWrite: false,
    list: { path: '/api/v1/timesheets/approvals/pending' },
    emptyHint: 'No timesheets are waiting for approval.',
    columns: [
      { key: 'employeeName', header: 'Employee' },
      { key: 'weekStart', header: 'Week of', type: 'date' },
      { key: 'totalHours', header: 'Total (h)' },
      { key: 'billableHours', header: 'Billable (h)' },
      { key: 'resubmissionCount', header: 'Resubmissions' },
    ],
    fields: [],
    rowActions: [
      {
        label: 'Approve',
        icon: 'check_circle',
        run: async (r) => {
          const c = await this.ask('approve');
          if (!c) return;
          await this.api.post(`/api/v1/timesheets/${r['id']}/approve`, { comment: c.reason || null });
          return 'Approved';
        },
      },
      {
        label: 'Reject',
        icon: 'cancel',
        run: async (r) => {
          const c = await this.ask('reject');
          if (!c) return;
          await this.api.post(`/api/v1/timesheets/${r['id']}/reject`, { comment: c.reason || null });
          return 'Rejected';
        },
      },
      {
        label: 'Reopen for editing',
        icon: 'lock_open',
        run: async (r) => {
          const c = await this.ask('reopen');
          if (!c) return;
          await this.api.post(`/api/v1/timesheets/${r['id']}/reopen`, {
            reason: c.reason || 'Reopened',
            comment: c.reason,
          });
          return 'Reopened';
        },
      },
    ],
  }));
  cfgTasks = computed<CrudConfig>(() => {
    const ps = this.allProjects();
    return {
      title: 'Timesheet tasks',
      singular: 'Task',
      list: { path: '/api/v1/timesheets/tasks', query: { projectId: this.taskProject() } },
      columns: [
        { key: 'code', header: 'Code' },
        { key: 'name', header: 'Task' },
        {
          key: 'project',
          header: 'Project',
          value: (t) => ps.find((p) => p.id === t['projectId'])?.name ?? 'All projects',
        },
        { key: 'billable', header: 'Billable', type: 'bool' },
        { key: 'active', header: 'Active', type: 'bool' },
      ],
      fields: [
        {
          key: 'projectId',
          label: 'Project',
          type: 'select',
          choices: ps.map((p) => ({ value: p.id, label: p.name })),
        },
        { key: 'code', label: 'Code', type: 'text', required: true },
        { key: 'name', label: 'Task name', type: 'text', required: true },
        { key: 'billable', label: 'Billable', type: 'bool' },
        { key: 'active', label: 'Active', type: 'bool' },
      ],
      toPayload: (v) => ({
        ...v,
        projectId: v['projectId'] || this.taskProject() || null,
        active: v['active'] !== false,
      }),
      create: { path: '/api/v1/timesheets/tasks' },
      update: { path: (r) => `/api/v1/timesheets/tasks/${r['id']}` },
    };
  });
  async loadReports() {
    const id = this.host.user()?.employeeId;
    if (!id) return;
    const r = await this.api.safe<any>(`/api/v1/timesheets/reports/employee/${id}`, {
      from: iso(add(new Date(), -30)),
      to: today(),
    });
    const names = new Map(this.projects().map((p) => [p.projectId, p.projectName]));
    if (r?.byProject?.length) {
      this.myOpt.set(
        barOption(
          r.byProject.map((p: any) => ({
            name: names.get(p.projectId) ?? p.projectId.slice(0, 6),
            billable: p.billableHours,
            nonBillable: p.nonBillableHours,
          })),
          [
            { key: 'billable', label: 'Billable' },
            { key: 'nonBillable', label: 'Non-billable' },
          ],
          { stacked: true }
        )
      );
      this.splitOpt.set({
        series: [
          {
            type: 'pie',
            radius: ['50%', '75%'],
            data: [
              { name: 'Billable', value: r.billableHours },
              { name: 'Non-billable', value: r.nonBillableHours },
            ],
          },
        ],
        tooltip: {},
        legend: { bottom: 0 },
      });
    }
  }
  async projectReport(p: any) {
    const r = await this.api.safe<any>(`/api/v1/timesheets/reports/project/${p.id}`, {
      from: iso(add(new Date(), -90)),
      to: today(),
    });
    this.projName.set(p.name);
    this.projOpt.set(
      barOption(
        (r?.byEmployee ?? []).map((e: any) => ({
          name: e.employeeId.slice(0, 6),
          billable: e.billableHours,
          total: e.totalHours,
        })),
        [
          { key: 'total', label: 'Total' },
          { key: 'billable', label: 'Billable' },
        ]
      )
    );
  }
}
