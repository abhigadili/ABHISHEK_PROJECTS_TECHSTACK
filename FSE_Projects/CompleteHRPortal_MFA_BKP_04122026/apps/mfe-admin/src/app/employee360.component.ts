import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import type { Employee } from '@hrp/api-contract';
import { Api, IconComponent, StatusChipComponent } from '@hrp/ui-angular';
import { fmtDate, today } from '@hrp/utils';

/** Read-only 360° of one employee for HR / Super Admin: attendance, leave, payroll, performance, timesheets, shifts. */
@Component({
  selector: 'adm-employee-360', standalone: true, imports: [MatDialogModule, MatButtonModule, MatTabsModule, IconComponent, StatusChipComponent],
  template: `<h2 mat-dialog-title><hrp-icon name="person_search" /> 360° view — {{ emp.fullName }}</h2>
    <mat-dialog-content style="min-width:min(900px,90vw);min-height:360px"><mat-tab-group (selectedIndexChange)="load($event)" animationDuration="100ms">
      <mat-tab label="Attendance"><div class="p">@if (att(); as a) { <div class="hrp-grid cols-4"><div><b>{{ a.presentDays }}</b><br /><small class="hrp-muted">present</small></div><div><b>{{ a.absentDays }}</b><br /><small class="hrp-muted">absent</small></div><div><b>{{ a.leaveDays }}</b><br /><small class="hrp-muted">leave</small></div><div><b>{{ a.lateCount }}</b><br /><small class="hrp-muted">late</small></div></div> }
        <h4>Recent days</h4>@for (c of cal(); track c.date) { <div class="r"><span>{{ c.date }}</span><hrp-status-chip [status]="c.status" /><span class="hrp-muted">{{ c.workedMinutes ? (c.workedMinutes / 60).toFixed(1) + ' h' : '' }}</span></div> } @empty { <span class="hrp-muted">No data</span> }
        <h4>Recent punches</h4>@for (r of recs(); track r.id) { <div class="r"><span>{{ r.workDate }}</span><span>{{ time(r.checkIn) }} – {{ time(r.checkOut) }}</span><span class="hrp-muted">{{ r.workMode }}</span></div> }
        <h4>Shift assignments</h4>@for (s of shifts(); track s.id) { <div class="r"><span>{{ s.shiftId.slice(0, 8) }}</span><span>{{ s.effectiveFrom }} → {{ s.effectiveTo || 'open' }}</span></div> } @empty { <span class="hrp-muted">Default shift</span> }</div></mat-tab>
      <mat-tab label="Leave"><div class="p"><h4>Applications</h4>@for (l of leaves(); track l.id) { <div class="r"><span>{{ l.leaveTypeName }}</span><span>{{ l.fromDate }} → {{ l.toDate }} ({{ l.days }}d)</span><hrp-status-chip [status]="l.status" /></div> } @empty { <span class="hrp-muted">No applications</span> }
        <h4>Balance reconciliation</h4>@for (b of recon(); track b.leaveTypeCode) { <div class="r"><span>{{ b.leaveTypeCode }}</span><span>recorded {{ b.recordedBalance ?? b.available }} · computed {{ b.computedBalance ?? '—' }}</span><span class="hrp-chip" [class]="b.consistent === false ? 'danger' : 'success'">{{ b.consistent === false ? 'mismatch' : 'ok' }}</span></div> }
        <h4>Unpaid days (payroll)</h4><div>{{ unpaid() }}</div></div></mat-tab>
      <mat-tab label="Payroll & timesheets"><div class="p"><h4>Payslips</h4>@for (p of slips(); track p.id) { <div class="r"><span>{{ p.payrollMonth }}</span><span>gross {{ p.gross }}</span><b>net {{ p.net }}</b></div> } @empty { <span class="hrp-muted">No payslips or no access</span> }
        <h4>Timesheets</h4>@for (t of sheets(); track t.id) { <div class="r"><span>{{ t.weekStart }}</span><span>{{ t.totalHours }} h</span><hrp-status-chip [status]="t.status" /></div> } @empty { <span class="hrp-muted">No timesheets</span> }</div></mat-tab>
      <mat-tab label="Performance"><div class="p"><h4>Reviews</h4>@for (r of reviews(); track r.id) { <div class="r"><span>{{ r.cycleId.slice(0, 8) }}</span><hrp-status-chip [status]="r.status" /><span>final {{ r.finalRating ?? '—' }}</span></div> } @empty { <span class="hrp-muted">No reviews</span> }
        <h4>Goals</h4>@for (g of goals(); track g.id) { <div class="r"><span>{{ g.title }}</span><span>{{ g.progress }}%</span><hrp-status-chip [status]="g.status" /></div> } @empty { <span class="hrp-muted">No goals</span> }
        <h4>Feedback received</h4>@for (f of feedback(); track f.id) { <div class="r"><span>{{ f.type }}</span><span>{{ f.comment }}</span><span>{{ f.rating }}★</span></div> } @empty { <span class="hrp-muted">None</span> }</div></mat-tab>
    </mat-tab-group></mat-dialog-content><mat-dialog-actions align="end"><button mat-button mat-dialog-close>Close</button></mat-dialog-actions>`,
  styles: ['.p{display:flex;flex-direction:column;gap:6px;padding:14px 4px}.r{display:flex;gap:14px;align-items:center;font-size:13.5px;padding:3px 0;border-bottom:1px dashed var(--hrp-border)}h4{margin:10px 0 2px;font-size:13px;color:var(--hrp-text-muted)}'],
})
export class Employee360Component {
  emp = inject<Employee>(MAT_DIALOG_DATA);
  private api = inject(Api);
  att = signal<any>(null); cal = signal<any[]>([]); recs = signal<any[]>([]); shifts = signal<any[]>([]);
  leaves = signal<any[]>([]); recon = signal<any[]>([]); unpaid = signal('—');
  slips = signal<any[]>([]); sheets = signal<any[]>([]);
  reviews = signal<any[]>([]); goals = signal<any[]>([]); feedback = signal<any[]>([]);
  private done = new Set<number>();
  time = (v?: string) => (v ? new Date(v).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—');
  constructor() { this.load(0); }
  async load(i: number) {
    if (this.done.has(i)) return; this.done.add(i);
    const id = this.emp.id, m = today().slice(0, 7);
    if (i === 0) {
      this.att.set(await this.api.safe(`/api/v1/attendance/monthly/${id}`, { month: m }));
      this.cal.set(((await this.api.safe<any[]>(`/api/v1/attendance/calendar/${id}`, { month: m })) ?? []).filter((c) => c.status && c.type !== 'FUTURE').slice(-8).reverse());
      this.recs.set(((await this.api.safe<any[]>(`/api/v1/attendance/employees/${id}`, { from: new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10), to: today() })) ?? []).slice(0, 6));
      this.shifts.set((await this.api.safe<any[]>(`/api/v1/attendance/shifts/assignments/${id}`)) ?? []);
    } else if (i === 1) {
      const l = await this.api.safe<any>(`/api/v1/leaves/applications/employee/${id}`, { size: 8 }); this.leaves.set(l?.content ?? l ?? []);
      this.recon.set((await this.api.safe<any[]>(`/api/v1/leaves/balances/${id}/reconciliation`)) ?? []);
      const u = await this.api.safe<any>('/api/v1/leaves/unpaid-days', { employeeId: id, month: m }); this.unpaid.set(u ? `${u.unpaidDays ?? u.days ?? JSON.stringify(u)} day(s) in ${m}` : 'n/a');
    } else if (i === 2) {
      this.slips.set((await this.api.safe<any[]>(`/api/v1/payroll/payslips/employee/${id}`)) ?? []);
      const t = await this.api.safe<any>(`/api/v1/timesheets/employee/${id}`, { size: 6 }); this.sheets.set(t?.content ?? t ?? []);
    } else {
      this.reviews.set((await this.api.safe<any[]>(`/api/v1/performance/reviews/employee/${id}`)) ?? []);
      this.goals.set((await this.api.safe<any[]>(`/api/v1/performance/goals/employee/${id}`)) ?? []);
      this.feedback.set((await this.api.safe<any[]>(`/api/v1/performance/feedback/employee/${id}`)) ?? []);
    }
    void fmtDate;
  }
}
