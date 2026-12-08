import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import type { CrudConfig } from '@hrp/api-contract';
import { CrudPageComponent, PageHeaderComponent } from '@hrp/ui-angular';

export const AUDIT_SOURCES: { label: string; path: string }[] = [
  { label: 'Authentication & users', path: '/api/v1/auth/audit' }, { label: 'Employees', path: '/api/v1/employees/audit' }, { label: 'Organization', path: '/api/v1/organization/audit' }, { label: 'Leave', path: '/api/v1/leaves/audit' },
  { label: 'Attendance', path: '/api/v1/attendance/audit' }, { label: 'Holidays', path: '/api/v1/holidays/audit' }, { label: 'Payroll', path: '/api/v1/payroll/audit' }, { label: 'Tax', path: '/api/v1/tax/audit' },
  { label: 'Performance', path: '/api/v1/performance/audit' }, { label: 'Projects & customers', path: '/api/v1/projects/audit' }, { label: 'Timesheets', path: '/api/v1/timesheets/audit' }, { label: 'Exit', path: '/api/v1/exit/audit' },
  { label: 'Documents', path: '/api/v1/documents/audit' }, { label: 'Notifications', path: '/api/v1/notifications/audit' }, { label: 'Reporting', path: '/api/v1/reports/audit' }, { label: 'Recruitment & onboarding', path: '/api/v1/recruitment/audit' }, { label: 'Expenses, benefits & payroll extras', path: '/api/v1/expenses/audit' },
  { label: 'Engagement & learning', path: '/api/v1/engagement/audit' }, { label: 'Helpdesk & assets', path: '/api/v1/helpdesk/audit' }, { label: 'Configuration, workforce, talent, time', path: '/api/v1/config/audit' },
];

/** Read-only, append-only audit trail of any service + admin activity tracking. */
@Component({
  selector: 'adm-audit', standalone: true, imports: [FormsModule, MatFormFieldModule, MatSelectModule, PageHeaderComponent, CrudPageComponent],
  template: `<div class="hrp-page"><hrp-page-header title="Audit & Activity" subtitle="Immutable history of who changed what. Records cannot be edited or deleted — enforced by database triggers." />
    <mat-form-field appearance="outline" style="max-width:420px" subscriptSizing="dynamic"><mat-label>Source</mat-label><mat-select [ngModel]="source()" (ngModelChange)="source.set($event)">@for (s of sources; track s.path) { <mat-option [value]="s.path">{{ s.label }}</mat-option> }</mat-select></mat-form-field>
    @if (cfg(); as c) { <hrp-crud-page [cfg]="c" /> }</div>`,
})
export class AuditComponent {
  sources = AUDIT_SOURCES;
  source = signal(AUDIT_SOURCES[0].path);
  cfg = computed<CrudConfig | null>(() => ({
    title: 'Audit', singular: 'Entry', hideHeader: true, canWrite: false, list: { path: this.source(), paged: true, searchParam: 'action', query: { sort: 'createdAt,desc' } },
    columns: [{ key: 'createdAt', header: 'When', value: (r) => new Date(r['createdAt']).toLocaleString() }, { key: 'userId', header: 'User' }, { key: 'entityType', header: 'Entity' }, { key: 'action', header: 'Action' }, { key: 'entityId', header: 'Entity id', value: (r) => String(r['entityId'] ?? '').slice(0, 13) },
      { key: 'newValue', header: 'Detail', value: (r) => String(r['newValue'] ?? '').slice(0, 90) }],
    fields: [], emptyHint: 'No audit entries for this source (or you lack the AUDIT_VIEW permission).',
  }));
}
