import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import type { Employee } from '@hrp/api-contract';
import { Api, IconComponent, StatusChipComponent } from '@hrp/ui-angular';
import { fmtDate, today } from '@hrp/utils';

/** Read-only 360° of one employee for HR / Super Admin: attendance, leave, payroll, performance, timesheets, shifts. */
@Component({
  selector: 'adm-employee-360',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatTabsModule, IconComponent, StatusChipComponent],
  templateUrl: './employee360.component.html',
  styles: [
    '.p{display:flex;flex-direction:column;gap:6px;padding:14px 4px}.r{display:flex;gap:14px;align-items:center;font-size:13.5px;padding:3px 0;border-bottom:1px dashed var(--hrp-border)}h4{margin:10px 0 2px;font-size:13px;color:var(--hrp-text-muted)}',
  ],
})
export class Employee360Component {
  emp = inject<Employee>(MAT_DIALOG_DATA);
  private api = inject(Api);
  att = signal<any>(null);
  cal = signal<any[]>([]);
  recs = signal<any[]>([]);
  shifts = signal<any[]>([]);
  leaves = signal<any[]>([]);
  recon = signal<any[]>([]);
  unpaid = signal('—');
  slips = signal<any[]>([]);
  sheets = signal<any[]>([]);
  reviews = signal<any[]>([]);
  goals = signal<any[]>([]);
  feedback = signal<any[]>([]);
  private done = new Set<number>();
  time = (v?: string) => (v ? new Date(v).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—');
  constructor() {
    this.load(0);
  }
  async load(i: number) {
    if (this.done.has(i)) return;
    this.done.add(i);
    const id = this.emp.id,
      m = today().slice(0, 7);
    if (i === 0) {
      this.att.set(await this.api.safe(`/api/v1/attendance/monthly/${id}`, { month: m }));
      this.cal.set(
        ((await this.api.safe<any[]>(`/api/v1/attendance/calendar/${id}`, { month: m })) ?? [])
          .filter((c) => c.status && c.type !== 'FUTURE')
          .slice(-8)
          .reverse()
      );
      this.recs.set(
        (
          (await this.api.safe<any[]>(`/api/v1/attendance/employees/${id}`, {
            from: new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10),
            to: today(),
          })) ?? []
        ).slice(0, 6)
      );
      this.shifts.set((await this.api.safe<any[]>(`/api/v1/attendance/shifts/assignments/${id}`)) ?? []);
    } else if (i === 1) {
      const l = await this.api.safe<any>(`/api/v1/leaves/applications/employee/${id}`, { size: 8 });
      this.leaves.set(l?.content ?? l ?? []);
      this.recon.set((await this.api.safe<any[]>(`/api/v1/leaves/balances/${id}/reconciliation`)) ?? []);
      const u = await this.api.safe<any>('/api/v1/leaves/unpaid-days', { employeeId: id, month: m });
      this.unpaid.set(u ? `${u.unpaidDays ?? u.days ?? JSON.stringify(u)} day(s) in ${m}` : 'n/a');
    } else if (i === 2) {
      this.slips.set((await this.api.safe<any[]>(`/api/v1/payroll/payslips/employee/${id}`)) ?? []);
      const t = await this.api.safe<any>(`/api/v1/timesheets/employee/${id}`, { size: 6 });
      this.sheets.set(t?.content ?? t ?? []);
    } else {
      this.reviews.set((await this.api.safe<any[]>(`/api/v1/performance/reviews/employee/${id}`)) ?? []);
      this.goals.set((await this.api.safe<any[]>(`/api/v1/performance/goals/employee/${id}`)) ?? []);
      this.feedback.set((await this.api.safe<any[]>(`/api/v1/performance/feedback/employee/${id}`)) ?? []);
    }
    void fmtDate;
  }
}
