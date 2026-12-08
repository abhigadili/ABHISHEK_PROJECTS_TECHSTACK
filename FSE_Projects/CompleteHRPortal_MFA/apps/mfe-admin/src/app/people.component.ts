import { Component, computed, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import type { CrudConfig, Employee, FieldDef, UserAccount } from '@hrp/api-contract';
import { Api, CrudPageComponent, Directory, Host, PageHeaderComponent, openForm, type OrgRefs } from '@hrp/ui-angular';
import { today } from '@hrp/utils';
import { EmployeeManageComponent, roleChoices } from './employee-manage.component';
import { Employee360Component } from './employee360.component';

/** Super Admin console: employees / members (CRUD + access + assignments), users, customers, projects. */
@Component({
  selector: 'adm-people',
  standalone: true,
  imports: [MatTabsModule, PageHeaderComponent, CrudPageComponent],
  templateUrl: './people.component.html',
})
export class PeopleComponent {
  private api = inject(Api);
  private host = inject(Host);
  private dir = inject(Directory);
  private dialog = inject(MatDialog);
  tab = signal(0);
  reload = signal(0);
  org = signal<OrgRefs | null>(null);
  private ch = (m: Record<string, string>) => Object.entries(m).map(([value, label]) => ({ value, label }));

  employees = computed<CrudConfig<Employee> | null>(() => {
    const o = this.org();
    if (!o) return null;
    const dept = (id?: string) => (id && o.departments[id]) || '';
    const common: FieldDef[] = [
      { key: 'firstName', label: 'First name', type: 'text', required: true },
      { key: 'lastName', label: 'Last name', type: 'text', required: true },
      { key: 'workEmail', label: 'Work email', type: 'email', required: true },
      { key: 'phone', label: 'Phone', type: 'text' },
      { key: 'dateOfBirth', label: 'Date of birth', type: 'date' },
      { key: 'gender', label: 'Gender', type: 'select', options: ['MALE', 'FEMALE', 'OTHER', 'UNDISCLOSED'] },
      {
        key: 'employmentType',
        label: 'Employment type',
        type: 'select',
        options: ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN'],
        required: true,
      },
    ];
    const create: FieldDef[] = [
      ...common,
      { key: 'joiningDate', label: 'Joining date', type: 'date', required: true },
      { key: 'departmentId', label: 'Department', type: 'select', choices: this.ch(o.departments), required: true },
      { key: 'designationId', label: 'Designation', type: 'select', choices: this.ch(o.designations), required: true },
      { key: 'locationId', label: 'Location', type: 'select', choices: this.ch(o.locations), required: true },
      { key: 'managerId', label: 'Reporting manager', type: 'employee' },
    ];
    return {
      title: 'Employees',
      singular: 'Employee',
      hideHeader: true,
      list: { path: '/api/v1/employees', paged: true, query: { sort: 'firstName,asc' } },
      columns: [
        { key: 'employeeCode', header: 'Code' },
        { key: 'fullName', header: 'Name' },
        { key: 'workEmail', header: 'Email' },
        { key: 'dept', header: 'Department', value: (e) => dept(e.departmentId) },
        {
          key: 'desig',
          header: 'Designation',
          value: (e) => (e.designationId && o.designations[e.designationId]) || '',
        },
        { key: 'status', header: 'Status', type: 'status' },
      ],
      fields: create,
      toForm: (e) => ({ ...e, phone: e.contact?.phone ?? '' }),
      toPayload: (v, row) =>
        row
          ? {
              firstName: v['firstName'],
              lastName: v['lastName'],
              workEmail: v['workEmail'],
              dateOfBirth: v['dateOfBirth'] || null,
              gender: v['gender'] || null,
              employmentType: v['employmentType'],
              contact: { phone: v['phone'] || null },
            }
          : {
              firstName: v['firstName'],
              lastName: v['lastName'],
              workEmail: v['workEmail'],
              dateOfBirth: v['dateOfBirth'] || null,
              gender: v['gender'] || null,
              employmentType: v['employmentType'],
              joiningDate: v['joiningDate'] || today(),
              departmentId: v['departmentId'],
              designationId: v['designationId'],
              locationId: v['locationId'],
              managerId: v['managerId'] || null,
              contact: { phone: v['phone'] || null },
            },
      create: { path: '/api/v1/employees' },
      // editing an existing employee only changes the editable subset (organisation changes go through Transfer / Manager actions)
      update: { path: (e) => `/api/v1/employees/${e.id}` },
      rowActions: [
        {
          label: 'Access, roles & assignments…',
          icon: 'manage_accounts',
          run: async (e) => {
            this.dialog.open(EmployeeManageComponent, { data: e, maxWidth: '96vw' });
          },
        },
        {
          label: '360° view…',
          icon: 'person_search',
          run: async (e) => {
            this.dialog.open(Employee360Component, { data: e, maxWidth: '96vw' });
          },
        },
        {
          label: 'Employee summary',
          icon: 'badge',
          run: async (e) => {
            const s: any = await this.api.get(`/api/v1/employees/${e.id}/summary`);
            return `${s.fullName}: ${s.status}, notice ${s.noticePeriodDays}d`;
          },
        },
      ],
    };
  });

  users: CrudConfig<UserAccount> = {
    title: 'Users',
    singular: 'User',
    hideHeader: true,
    list: { path: '/api/v1/auth/users', paged: true },
    columns: [
      { key: 'username', header: 'Username' },
      { key: 'email', header: 'Email' },
      { key: 'roles', header: 'Roles', value: (u) => u.roles.map((r) => this.host.t(`role.${r}`, r)).join(', ') },
      { key: 'status', header: 'Status', type: 'status' },
      { key: 'lastLoginAt', header: 'Last login', type: 'date' },
    ],
    fields: [],
    canWrite: true,
    rowActions: [
      {
        label: 'Edit roles',
        icon: 'badge',
        run: async (u) => {
          const choices = await roleChoices(this.api);
          await openForm(this.dialog, {
            title: `Roles of ${u.username}`,
            fields: [
              {
                key: 'roles',
                label: 'Roles',
                type: 'multiselect',
                choices,
                full: true,
                required: true,
                hint: 'Select one or more roles',
              },
            ],
            defaults: { roles: u.roles },
            onSubmit: async (v) => {
              await this.api.put(`/api/v1/auth/users/${u.id}/roles`, { roles: v['roles'] });
            },
          });
        },
      },
      {
        label: 'Activate / deactivate',
        icon: 'power_settings_new',
        run: async (u) => {
          await this.api.patch(`/api/v1/auth/users/${u.id}/status`, {
            status: u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
          });
        },
      },
      {
        label: 'Unlock account',
        icon: 'lock_open',
        run: async (u) => {
          await this.api.post(`/api/v1/auth/users/${u.id}/unlock`);
        },
      },
      {
        label: 'Reset password',
        icon: 'key',
        run: async (u) => {
          await openForm(this.dialog, {
            title: `Reset password for ${u.username}`,
            fields: [{ key: 'newPassword', label: 'Temporary password', type: 'text', required: true, full: true }],
            onSubmit: async (v) => {
              await this.api.post(`/api/v1/auth/users/${u.id}/reset-password`, {
                newPassword: v['newPassword'],
                mustChangePassword: true,
              });
            },
          });
        },
      },
      {
        label: 'Link to employee…',
        icon: 'link',
        run: async (u) => {
          await openForm(this.dialog, {
            title: `Link ${u.username} to an employee`,
            fields: [{ key: 'employeeId', label: 'Employee', type: 'employee', required: true, full: true }],
            defaults: { employeeId: u.employeeId },
            onSubmit: async (v) => {
              await this.api.put(`/api/v1/auth/users/${u.id}/employee-mapping`, { employeeId: v['employeeId'] });
            },
          });
        },
      },
      {
        label: 'Revoke sessions',
        icon: 'phonelink_erase',
        confirm: 'Every active session of this user will be signed out.',
        run: async (u) => {
          await this.api.post(`/api/v1/auth/users/${u.id}/revoke-sessions`);
          return 'Sessions revoked';
        },
      },
    ],
  };

  customers: CrudConfig = {
    title: 'Customers',
    singular: 'Customer',
    hideHeader: true,
    list: { path: '/api/v1/customers', paged: true },
    columns: [
      { key: 'code', header: 'Code' },
      { key: 'name', header: 'Name' },
      { key: 'industry', header: 'Industry' },
      { key: 'billingEmail', header: 'Billing email' },
      { key: 'paymentTermsDays', header: 'Terms (days)' },
      { key: 'status', header: 'Status', type: 'status' },
    ],
    fields: [
      { key: 'code', label: 'Code', type: 'text', required: true },
      { key: 'name', label: 'Customer name', type: 'text', required: true },
      { key: 'industry', label: 'Industry', type: 'text' },
      { key: 'billingEmail', label: 'Billing email', type: 'email' },
      { key: 'paymentTermsDays', label: 'Payment terms (days)', type: 'number' },
      { key: 'creditLimit', label: 'Credit limit', type: 'money' },
      { key: 'status', label: 'Status', type: 'select', options: ['ACTIVE', 'INACTIVE'] },
      { key: 'notes', label: 'Notes', type: 'textarea' },
    ],
    toPayload: (v) => ({
      ...v,
      paymentTermsDays: v['paymentTermsDays'] === '' ? null : v['paymentTermsDays'],
      creditLimit: v['creditLimit'] === '' ? null : v['creditLimit'],
    }),
    create: { path: '/api/v1/customers' },
    update: { path: (r) => `/api/v1/customers/${r['id']}` },
    remove: { path: (r) => `/api/v1/customers/${r['id']}` },
    rowActions: [
      {
        label: 'Add contact',
        icon: 'contact_mail',
        run: async (c) => {
          await openForm(this.dialog, {
            title: `New contact for ${c['name']}`,
            fields: [
              { key: 'name', label: 'Name', type: 'text', required: true },
              { key: 'email', label: 'Email', type: 'email' },
              { key: 'phone', label: 'Phone', type: 'text' },
              { key: 'designation', label: 'Designation', type: 'text' },
              { key: 'primaryContact', label: 'Primary contact', type: 'bool' },
            ],
            onSubmit: async (v) => {
              await this.api.post(`/api/v1/customers/${c['id']}/contacts`, v);
            },
          });
        },
      },
    ],
  };

  projects = computed<CrudConfig | null>(() => {
    const cs = this.customerList();
    return {
      title: 'Projects',
      singular: 'Project',
      hideHeader: true,
      list: { path: '/api/v1/projects', paged: true },
      columns: [
        { key: 'code', header: 'Code' },
        { key: 'name', header: 'Project' },
        { key: 'customer', header: 'Customer', value: (p) => cs.find((c) => c.value === p['customerId'])?.label ?? '' },
        { key: 'startDate', header: 'Start', type: 'date' },
        { key: 'endDate', header: 'End', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ],
      fields: [
        { key: 'code', label: 'Code', type: 'text', required: true },
        { key: 'name', label: 'Project name', type: 'text', required: true },
        { key: 'customerId', label: 'Customer', type: 'select', choices: cs, required: true },
        { key: 'projectManagerId', label: 'Project manager', type: 'employee', required: true },
        { key: 'startDate', label: 'Start date', type: 'date', required: true },
        { key: 'endDate', label: 'End date', type: 'date' },
        { key: 'budget', label: 'Budget', type: 'money' },
        {
          key: 'billingModel',
          label: 'Billing model',
          type: 'select',
          options: ['TIME_AND_MATERIAL', 'FIXED_PRICE', 'RETAINER', 'NON_BILLABLE'],
        },
        { key: 'billingRate', label: 'Billing rate', type: 'money' },
        { key: 'description', label: 'Description', type: 'textarea' },
      ],
      toPayload: (v, row) => {
        const b: any = {
          ...v,
          currency: 'INR',
          budget: v['budget'] === '' ? null : v['budget'],
          billingRate: v['billingRate'] === '' ? null : v['billingRate'],
          endDate: v['endDate'] || null,
        };
        if (row) {
          return {
            name: b.name,
            description: b.description,
            endDate: b.endDate,
            budget: b.budget,
            billingModel: b.billingModel || null,
            billingRate: b.billingRate,
          };
        }
        return b;
      },
      create: { path: '/api/v1/projects' },
      update: { path: (r) => `/api/v1/projects/${r['id']}` },
      rowActions: [
        {
          label: 'Mark completed',
          icon: 'task_alt',
          run: async (p) => {
            await this.api.patch(`/api/v1/projects/${p['id']}/status`, { status: 'COMPLETED' });
          },
        },
        {
          label: 'Put on hold',
          icon: 'pause_circle',
          run: async (p) => {
            await this.api.patch(`/api/v1/projects/${p['id']}/status`, { status: 'ON_HOLD' });
          },
        },
        {
          label: 'Reactivate',
          icon: 'play_circle',
          run: async (p) => {
            await this.api.patch(`/api/v1/projects/${p['id']}/status`, { status: 'ACTIVE' });
          },
        },
        {
          label: 'Change project manager',
          icon: 'supervisor_account',
          run: async (p) => {
            await openForm(this.dialog, {
              title: 'Change project manager',
              fields: [
                { key: 'projectManagerId', label: 'Project manager', type: 'employee', required: true, full: true },
              ],
              defaults: { projectManagerId: p['projectManagerId'] },
              onSubmit: async (v) => {
                await this.api.patch(`/api/v1/projects/${p['id']}/manager`, {
                  projectManagerId: v['projectManagerId'],
                });
              },
            });
          },
        },
      ],
    };
  });
  customerList = signal<{ value: string; label: string }[]>([]);
  constructor() {
    this.dir
      .org()
      .then((o) => this.org.set(o))
      .catch(() => undefined);
    this.api
      .safe<{ content: { id: string; name: string }[] }>('/api/v1/customers', { size: 200 })
      .then((p) => this.customerList.set((p?.content ?? []).map((c) => ({ value: c.id, label: c.name }))));
  }
}
