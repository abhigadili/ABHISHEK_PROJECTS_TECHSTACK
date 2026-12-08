import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import type { Employee, PageOf, UserAccount } from '@hrp/api-contract';
import { Api, ChipComponent, Directory, Host, IconComponent, StatusChipComponent, confirmDialog, openForm, type OrgRefs } from '@hrp/ui-angular';
import { fmtDateTime, today } from '@hrp/utils';

/** Dropdown options for role pickers: the built-in assignable roles plus any custom roles defined in Roles & Permissions. */
export const roleChoices = async (api: Api): Promise<{ value: string; label: string }[]> => {
  let names: string[] = [];
  try { names = (await api.get<{ name: string }[]>('/api/v1/auth/roles')).map((r) => r.name); } catch { /* fall back to the built-in list */ }
  const all = [...new Set([...ASSIGNABLE_ROLES, ...names])];
  return all.map((r) => ({ value: r, label: r.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\b(Hr|It)\b/g, (c) => c.toUpperCase()) }));
};
export const ASSIGNABLE_ROLES = ['EMPLOYEE', 'MANAGER', 'HR_ADMIN', 'HR_EXECUTIVE', 'PAYROLL_ADMIN', 'FINANCE_ADMIN', 'PROJECT_MANAGER', 'RECRUITER', 'IT_ADMIN', 'SUPER_ADMIN'];
interface Alloc { projectId: string; projectCode: string; projectName: string; role: string; allocationPercent: number; startDate: string; endDate?: string; customerId?: string; allocationStatus: string }
interface ProjectLite { id: string; code: string; name: string; customerId?: string; status: string }
interface CustomerLite { id: string; code: string; name: string; industry?: string }

/** Everything a Super Admin does to ONE employee: login/roles, project and customer assignment, employment changes. */
@Component({
  selector: 'adm-employee-manage', standalone: true,
  imports: [FormsModule, MatDialogModule, MatButtonModule, MatTabsModule, MatSelectModule, MatFormFieldModule, MatInputModule, MatChipsModule, IconComponent, StatusChipComponent, ChipComponent],
  template: `
    <h2 mat-dialog-title style="display:flex;align-items:center;gap:12px"><span class="hrp-avatar">{{ initials }}</span><span>{{ emp.fullName }} <small class="hrp-muted">· {{ emp.employeeCode }} · {{ emp.workEmail }}</small></span></h2>
    <mat-dialog-content style="min-width:min(860px,88vw);min-height:420px">
      <mat-tab-group animationDuration="120ms">
        <mat-tab label="Login & roles"><div class="pane">
          @if (user(); as u) {
            <div class="hrp-row" style="flex-wrap:wrap"><strong>{{ u.username }}</strong><hrp-status-chip [status]="u.status" />@if (u.lockedUntil) { <hrp-chip tone="danger">Locked</hrp-chip> } @if (u.lastLoginAt) { <span class="hrp-muted">Last login {{ dt(u.lastLoginAt) }}</span> }</div>
            <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:100%"><mat-label>Roles</mat-label>
              <mat-select multiple [(ngModel)]="roles">@for (r of allRoles; track r) { <mat-option [value]="r">{{ roleLabel(r) }}</mat-option> }</mat-select></mat-form-field>
            <div class="hrp-actions">
              <button mat-flat-button (click)="saveRoles(u)" [disabled]="busy() || own(u)" [title]="own(u) ? 'You cannot change your own roles' : ''">Save roles</button>
              <button mat-stroked-button (click)="rename(u)">Change username</button>
              <button mat-stroked-button (click)="resetPwd(u)">Reset password</button>
              <button mat-stroked-button (click)="toggleStatus(u)" [disabled]="own(u)">{{ u.status === 'ACTIVE' ? 'Deactivate' : 'Activate' }}</button>
              @if (u.lockedUntil || u.status === 'LOCKED') { <button mat-stroked-button (click)="unlock(u)">Unlock</button> }
              <button mat-stroked-button (click)="revoke(u)">Revoke sessions</button>
            </div>
            <h3>Recent sign-ins</h3>
            @for (h of history(); track h.at) { <div class="hrp-row" style="font-size:13px"><hrp-chip [tone]="h.success ? 'success' : 'danger'">{{ h.success ? 'Success' : 'Failed' }}</hrp-chip><span>{{ dt(h.at) }}</span><span class="hrp-muted">{{ h.ipAddress }}</span></div> } @empty { <div class="hrp-muted">No sign-ins yet.</div> }
          } @else { <p class="hrp-muted">No login account is linked to this employee.</p><button mat-flat-button (click)="createLogin()">Create login</button> }
        </div></mat-tab>
        <mat-tab label="Projects"><div class="pane">
          @for (a of allocs(); track a.projectId + a.startDate) {
            <div class="hrp-card hrp-row" style="padding:12px"><div style="flex:1"><strong>{{ a.projectName }}</strong> <span class="hrp-muted">{{ a.projectCode }}</span><br /><small class="hrp-muted">{{ a.role }} · {{ a.allocationPercent }}% · {{ a.startDate }} → {{ a.endDate || 'open' }}</small></div><hrp-status-chip [status]="a.allocationStatus" /><button mat-button (click)="unassign(a)">Unassign</button></div>
          } @empty { <div class="hrp-muted">Not allocated to any project.</div> }
          <div><button mat-flat-button (click)="assignProject()"><hrp-icon name="add" /> Assign to project</button></div>
        </div></mat-tab>
        <mat-tab label="Customers"><div class="pane">
          <p class="hrp-muted">Customers are linked through project allocations. Pick a customer and one of its projects to map this employee.</p>
          @for (c of customersOf(); track c.id) { <div class="hrp-card hrp-row" style="padding:12px"><hrp-icon name="business" /><strong>{{ c.name }}</strong><span class="hrp-muted">{{ c.industry }}</span></div> } @empty { <div class="hrp-muted">No customer mapping yet.</div> }
          <div><button mat-flat-button (click)="assignCustomer()"><hrp-icon name="add" /> Map to customer</button></div>
        </div></mat-tab>
        <mat-tab label="Employment"><div class="pane">
          <div class="hrp-row"><span>Status</span><hrp-status-chip [status]="emp.status" /><span class="hrp-muted">{{ orgName('d', emp.departmentId) }} · {{ orgName('g', emp.designationId) }} · {{ orgName('l', emp.locationId) }}</span></div>
          <div class="hrp-actions">
            <button mat-stroked-button (click)="changeStatus()">Change status</button>
            <button mat-stroked-button (click)="changeManager()">Change reporting manager</button>
            <button mat-stroked-button (click)="transfer()">Transfer / promote</button>
          </div>
        </div></mat-tab>
      </mat-tab-group>
    </mat-dialog-content>
    <mat-dialog-actions align="end"><button mat-button mat-dialog-close>Close</button></mat-dialog-actions>`,
  styles: ['.pane{display:flex;flex-direction:column;gap:12px;padding:16px 4px}h3{margin:8px 0 0;font-size:14px}'],
})
export class EmployeeManageComponent {
  emp = inject<Employee>(MAT_DIALOG_DATA);
  private api = inject(Api);
  private host = inject(Host);
  private dir = inject(Directory);
  private dialog = inject(MatDialog);
  allRoles = ASSIGNABLE_ROLES;
  user = signal<UserAccount | null>(null);
  roles: string[] = [];
  history = signal<{ at: string; success: boolean; ipAddress?: string }[]>([]);
  allocs = signal<Alloc[]>([]);
  customers = signal<CustomerLite[]>([]);
  busy = signal(false);
  org: OrgRefs | null = null;
  initials = (this.emp.fullName || '?').split(' ').map((p) => p[0]).slice(0, 2).join('');
  dt = (v: string) => fmtDateTime(v, this.host.bcp47());
  roleLabel = (r: string) => this.host.t(`role.${r}`, r);
  customersOf = () => { const ids = new Set(this.allocs().map((a) => a.customerId).filter(Boolean)); return this.customers().filter((c) => ids.has(c.id)); };
  orgName(k: 'd' | 'g' | 'l', id?: string) { if (!id || !this.org) return '—'; return (k === 'd' ? this.org.departments : k === 'g' ? this.org.designations : this.org.locations)[id] ?? '—'; }
  constructor() { this.init(); }
  async init() {
    this.org = await this.dir.org().catch(() => null);
    await Promise.all([this.loadUser(), this.loadAllocs(), this.api.safe<PageOf<CustomerLite>>('/api/v1/customers', { size: 200 }).then((p) => this.customers.set(p?.content ?? []))]);
  }
  async loadUser() {
    const u = await this.api.safe<UserAccount>(`/api/v1/auth/users/by-employee/${this.emp.id}`);
    this.user.set(u && (u as any).id ? u : null);
    this.roles = [...(this.user()?.roles ?? [])];
    if (this.user()) this.history.set(((await this.api.safe<any[]>(`/api/v1/auth/users/${this.user()!.id}/login-history`)) ?? []).slice(0, 6));
  }
  async loadAllocs() { this.allocs.set((await this.api.safe<Alloc[]>(`/api/v1/projects/employees/${this.emp.id}`)) ?? []); }
  private async run(fn: () => Promise<unknown>, ok = this.host.t('toast.updated')) {
    this.busy.set(true);
    try { await fn(); this.host.toast('success', ok); } catch (e: any) { this.host.toast('error', e.message); } finally { this.busy.set(false); }
  }
  own = (u: UserAccount) => u.id === this.host.user()?.id;
  saveRoles(u: UserAccount) { return this.run(async () => { await this.api.put(`/api/v1/auth/users/${u.id}/roles`, { roles: this.roles }); await this.loadUser(); }); }
  async rename(u: UserAccount) {
    await openForm(this.dialog, { title: 'Change username', fields: [{ key: 'username', label: 'New username', type: 'text', required: true, full: true }], defaults: { username: u.username },
      onSubmit: async (v) => { await this.api.patch(`/api/v1/auth/users/${u.id}/username`, { username: v['username'] }); this.host.toast('success', this.host.t('toast.updated')); await this.loadUser(); } });
  }
  async resetPwd(u: UserAccount) {
    await openForm(this.dialog, { title: 'Reset password', fields: [{ key: 'newPassword', label: 'Temporary password', type: 'text', required: true, full: true, hint: 'Min 8 chars with upper, lower, digit and special character.' }, { key: 'mustChangePassword', label: 'Force change at next sign-in', type: 'bool' }], defaults: { mustChangePassword: true },
      onSubmit: async (v) => { await this.api.post(`/api/v1/auth/users/${u.id}/reset-password`, { newPassword: v['newPassword'], mustChangePassword: !!v['mustChangePassword'] }); this.host.toast('success', 'Password reset'); } });
  }
  toggleStatus(u: UserAccount) { return this.run(async () => { await this.api.patch(`/api/v1/auth/users/${u.id}/status`, { status: u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' }); await this.loadUser(); }); }
  unlock(u: UserAccount) { return this.run(async () => { await this.api.post(`/api/v1/auth/users/${u.id}/unlock`); await this.loadUser(); }); }
  revoke(u: UserAccount) { return this.run(() => this.api.post(`/api/v1/auth/users/${u.id}/revoke-sessions`), 'Sessions revoked'); }
  async createLogin() {
    const choices = await roleChoices(this.api);
    await openForm(this.dialog, { title: 'Create login', fields: [{ key: 'username', label: 'Username', type: 'text', required: true }, { key: 'password', label: 'Initial password', type: 'text', required: true }, { key: 'roles', label: 'Roles', type: 'multiselect', choices, full: true, required: true, hint: 'Select one or more roles' }], defaults: { roles: ['EMPLOYEE'], username: this.emp.workEmail.split('@')[0] },
      onSubmit: async (v) => { await this.api.post('/api/v1/auth/register', { username: v['username'], email: this.emp.workEmail, password: v['password'], employeeId: this.emp.id, roles: v['roles'], mustChangePassword: false }); this.host.toast('success', 'Login created'); await this.loadUser(); } });
  }
  async assignProject() {
    const ps = await this.api.get<PageOf<ProjectLite>>('/api/v1/projects', { size: 200 });
    const choices = ps.content.map((p) => ({ value: p.id, label: `${p.code} — ${p.name}` }));
    await openForm(this.dialog, { title: 'Assign to project', fields: [{ key: 'projectId', label: 'Project', type: 'select', choices, required: true, full: true }, { key: 'role', label: 'Role in project', type: 'text', required: true }, { key: 'allocationPercent', label: 'Allocation %', type: 'number', required: true }, { key: 'startDate', label: 'Start date', type: 'date', required: true }, { key: 'endDate', label: 'End date', type: 'date' }, { key: 'billable', label: 'Billable', type: 'bool' }],
      defaults: { role: 'Team member', allocationPercent: 50, startDate: today(), billable: true },
      onSubmit: async (v) => { await this.api.post(`/api/v1/projects/${v['projectId']}/allocations`, { employeeId: this.emp.id, role: v['role'], allocationPercent: Number(v['allocationPercent']), startDate: v['startDate'], endDate: v['endDate'] || null, billable: !!v['billable'] }); this.host.toast('success', 'Allocated'); await this.loadAllocs(); } });
  }
  async assignCustomer() {
    const customers = this.customers();
    const projects = (await this.api.get<PageOf<ProjectLite>>('/api/v1/projects', { size: 200 })).content;
    await openForm(this.dialog, { title: 'Map to customer', fields: [
        { key: 'customerId', label: 'Customer', type: 'select', required: true, choices: customers.map((c) => ({ value: c.id, label: c.name })) },
        { key: 'projectId', label: 'Customer project', type: 'select', required: true, choices: projects.filter((p) => p.customerId).map((p) => ({ value: p.id, label: `${p.code} — ${p.name} (${customers.find((c) => c.id === p.customerId)?.name ?? ''})` })), hint: 'Mapping is recorded as an allocation on a project of the customer.' },
        { key: 'allocationPercent', label: 'Allocation %', type: 'number', required: true }, { key: 'startDate', label: 'Start date', type: 'date', required: true }],
      defaults: { allocationPercent: 25, startDate: today() },
      onSubmit: async (v) => { await this.api.post(`/api/v1/projects/${v['projectId']}/allocations`, { employeeId: this.emp.id, role: 'Team member', allocationPercent: Number(v['allocationPercent']), startDate: v['startDate'], billable: true }); this.host.toast('success', 'Mapped'); await this.loadAllocs(); } });
  }
  async unassign(a: Alloc) {
    if (!(await confirmDialog(this.dialog, { title: 'Unassign from project?', text: `${this.emp.fullName} will be removed from ${a.projectName}.`, danger: true, confirmLabel: 'Unassign' }))) return;
    await this.run(async () => {
      const list = await this.api.get<{ id: string; employeeId: string }[]>(`/api/v1/projects/${a.projectId}/allocations`);
      const mine = list.find((x) => x.employeeId === this.emp.id);
      if (mine) await this.api.del(`/api/v1/projects/${a.projectId}/allocations/${mine.id}`);
      await this.loadAllocs();
    });
  }
  async changeStatus() {
    await openForm(this.dialog, { title: 'Change employee status', fields: [{ key: 'status', label: 'Status', type: 'select', options: ['ACTIVE', 'INACTIVE', 'ON_NOTICE', 'RESIGNED', 'TERMINATED'], required: true }, { key: 'effectiveDate', label: 'Effective date', type: 'date' }, { key: 'reason', label: 'Reason', type: 'textarea' }], defaults: { status: this.emp.status, effectiveDate: today() },
      onSubmit: async (v) => { const r = await this.api.patch<Employee>(`/api/v1/employees/${this.emp.id}/status`, { status: v['status'], reason: v['reason'] || null, effectiveDate: v['effectiveDate'] || null }); this.emp.status = r.status; this.host.toast('success', this.host.t('toast.updated')); } });
  }
  async changeManager() {
    await openForm(this.dialog, { title: 'Change reporting manager', fields: [{ key: 'managerId', label: 'New manager', type: 'employee', required: true, full: true }, { key: 'reason', label: 'Reason', type: 'textarea' }], defaults: { managerId: this.emp.managerId },
      onSubmit: async (v) => { await this.api.patch(`/api/v1/employees/${this.emp.id}/manager`, { managerId: v['managerId'], reason: v['reason'] || null }); this.emp.managerId = v['managerId']; this.host.toast('success', this.host.t('toast.updated')); } });
  }
  async transfer() {
    const o = this.org ?? (await this.dir.org());
    const ch = (m: Record<string, string>) => Object.entries(m).map(([value, label]) => ({ value, label }));
    await openForm(this.dialog, { title: 'Transfer / promote', fields: [
        { key: 'departmentId', label: 'Department', type: 'select', choices: ch(o.departments) }, { key: 'designationId', label: 'Designation', type: 'select', choices: ch(o.designations) }, { key: 'locationId', label: 'Location', type: 'select', choices: ch(o.locations) },
        { key: 'effectiveDate', label: 'Effective date', type: 'date', required: true }, { key: 'promotion', label: 'This is a promotion', type: 'bool' }, { key: 'reason', label: 'Reason', type: 'textarea' }],
      defaults: { departmentId: this.emp.departmentId, designationId: this.emp.designationId, locationId: this.emp.locationId, effectiveDate: today() },
      onSubmit: async (v) => { const r = await this.api.patch<Employee>(`/api/v1/employees/${this.emp.id}/transfer`, { departmentId: v['departmentId'] || null, designationId: v['designationId'] || null, locationId: v['locationId'] || null, effectiveDate: v['effectiveDate'], promotion: !!v['promotion'], reason: v['reason'] || null }); Object.assign(this.emp, r); this.host.toast('success', this.host.t('toast.updated')); } });
  }
}
