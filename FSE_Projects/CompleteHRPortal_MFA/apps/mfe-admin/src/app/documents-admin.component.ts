import { Component, computed, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import type { CrudConfig } from '@hrp/api-contract';
import {
  Api,
  CrudPageComponent,
  EmployeePickerComponent,
  Host,
  PageHeaderComponent,
  confirmDialog,
  openForm,
} from '@hrp/ui-angular';
import { download } from '@hrp/utils';

/** HR document management: verification queue, expiring documents, per-employee view, versions, access permissions, categories. */
@Component({
  selector: 'adm-documents',
  standalone: true,
  imports: [
    MatTabsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    PageHeaderComponent,
    CrudPageComponent,
    EmployeePickerComponent,
  ],
  templateUrl: './documents-admin.component.html',
})
export class DocumentsAdminComponent {
  private api = inject(Api);
  private host = inject(Host);
  private dialog = inject(MatDialog);
  tab = signal(0);
  days = signal(60);
  emp = signal<string | null>(null);
  private cols = [
    { key: 'title', header: 'Document' },
    { key: 'categoryCode', header: 'Category' },
    { key: 'ownerEmployeeId', header: 'Owner', value: (r: any) => String(r['ownerEmployeeId']).slice(0, 8) },
    { key: 'fileName', header: 'File' },
    { key: 'status', header: 'Status', type: 'status' as const },
    { key: 'expiryDate', header: 'Expires', type: 'date' as const },
    { key: 'versionNumber', header: 'Ver.' },
  ];
  private reason = async (title: string, danger = false) =>
    confirmDialog(this.dialog, { title, askReason: true, danger });
  private acts = (staff: boolean): CrudConfig['rowActions'] => [
    {
      label: 'Download',
      icon: 'download',
      run: async (r) => {
        download(await this.api.blob(`/api/v1/documents/${r['id']}/download`), r['fileName']);
        return 'Download started';
      },
    },
    ...(staff
      ? [
          {
            label: 'Verify',
            icon: 'verified',
            show: (r: any) => ['UPLOADED', 'PENDING', 'PENDING_VERIFICATION'].includes(String(r['status'])),
            run: async (r: any) => {
              await this.api.post(`/api/v1/documents/${r['id']}/verify`, {});
              return 'Verified';
            },
          },
          {
            label: 'Approve',
            icon: 'check_circle',
            run: async (r: any) => {
              await this.api.post(`/api/v1/documents/${r['id']}/approve`, {});
              return 'Approved';
            },
          },
          {
            label: 'Reject',
            icon: 'cancel',
            run: async (r: any) => {
              const c = await this.reason('Reject document', true);
              if (!c) return undefined;
              await this.api.post(`/api/v1/documents/${r['id']}/reject`, { reason: c.reason || 'Not acceptable' });
              return 'Rejected';
            },
          },
          {
            label: 'Share access…',
            icon: 'share',
            run: async (r: any) => {
              await openForm(this.dialog, {
                title: 'Grant document access',
                fields: [
                  {
                    key: 'granteeType',
                    label: 'Grant to',
                    type: 'select',
                    options: ['EMPLOYEE', 'ROLE'],
                    required: true,
                  },
                  { key: 'granteeId', label: 'Employee id or role name', type: 'text', required: true },
                  { key: 'accessLevel', label: 'Access', type: 'select', options: ['VIEW', 'DOWNLOAD'] },
                ],
                defaults: { granteeType: 'ROLE', accessLevel: 'VIEW' },
                onSubmit: async (v) => {
                  await this.api.post(`/api/v1/documents/${r['id']}/permissions`, {
                    granteeType: v['granteeType'],
                    granteeId: v['granteeId'],
                    accessLevel: v['accessLevel'] || 'VIEW',
                    expiresAt: null,
                  });
                  this.host.toast('success', 'Access granted');
                },
              });
            },
          },
          {
            label: 'Permissions…',
            icon: 'lock_person',
            run: async (r: any) => {
              const p = await this.api.get<any[]>(`/api/v1/documents/${r['id']}/permissions`);
              if (!p.length) {
                this.host.toast('info', 'No explicit grants');
                return undefined;
              }
              const first = p[0];
              const c = await confirmDialog(this.dialog, {
                title: `${p.length} grant(s)`,
                text:
                  p.map((x) => `${x.granteeType}:${x.granteeId} (${x.accessLevel})`).join(', ') +
                  ' — revoke the first one?',
                confirmLabel: 'Revoke first',
              });
              if (c) {
                await this.api.del(`/api/v1/documents/${r['id']}/permissions/${first.id}`);
                return 'Permission revoked';
              }
              return undefined;
            },
          },
        ]
      : []),
    {
      label: 'Versions',
      icon: 'layers',
      run: async (r) => {
        const v = await this.api.get<any[]>(`/api/v1/documents/${r['id']}/versions`);
        this.host.toast('info', `${v.length} version(s): ` + v.map((x) => `v${x.versionNumber}`).join(', '));
      },
    },
    {
      label: 'History',
      icon: 'history',
      run: async (r) => {
        const h = await this.api.get<any[]>(`/api/v1/documents/${r['id']}/history`);
        this.host.toast(
          'info',
          h
            .slice(0, 4)
            .map((x) => `${x.action}${x.detail ? ' (' + x.detail + ')' : ''}`)
            .join(' → ') || 'No history'
        );
      },
    },
  ];
  pending: CrudConfig = {
    title: 'Pending',
    singular: 'Document',
    hideHeader: true,
    canWrite: false,
    list: { path: '/api/v1/documents/pending-verification' },
    columns: this.cols,
    fields: [],
    rowActions: this.acts(true),
    emptyHint: 'No documents are waiting for verification.',
  };
  expiring = computed<CrudConfig>(() => ({
    title: 'Expiring',
    singular: 'Document',
    hideHeader: true,
    canWrite: false,
    list: { path: '/api/v1/documents/expiring', query: { days: this.days() } },
    columns: this.cols,
    fields: [],
    rowActions: this.acts(true),
    emptyHint: 'Nothing expires in this window.',
  }));
  byEmp = computed<CrudConfig | null>(() =>
    this.emp()
      ? {
          title: 'Employee documents',
          singular: 'Document',
          hideHeader: true,
          canWrite: false,
          list: { path: `/api/v1/documents/employee/${this.emp()}` },
          columns: this.cols,
          fields: [],
          rowActions: this.acts(true),
        }
      : null
  );
  categories: CrudConfig = {
    title: 'Categories',
    singular: 'Category',
    hideHeader: true,
    list: { path: '/api/v1/documents/categories' },
    columns: [
      { key: 'code', header: 'Code' },
      { key: 'name', header: 'Name' },
      { key: 'sensitive', header: 'Sensitive', type: 'bool' },
      { key: 'requiresVerification', header: 'Needs verification', type: 'bool' },
      { key: 'selfUploadAllowed', header: 'Self upload', type: 'bool' },
      { key: 'readRoles', header: 'Read roles' },
      { key: 'defaultExpiryMonths', header: 'Default expiry (mo)' },
    ],
    fields: [
      { key: 'code', label: 'Code (UPPER_SNAKE)', type: 'text', required: true },
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'text', full: true },
      { key: 'sensitive', label: 'Sensitive', type: 'bool' },
      { key: 'requiresVerification', label: 'Requires verification', type: 'bool' },
      { key: 'selfUploadAllowed', label: 'Employees may upload', type: 'bool' },
      { key: 'readRoles', label: 'Read roles (comma separated)', type: 'text' },
      { key: 'defaultExpiryMonths', label: 'Default expiry (months)', type: 'number' },
      { key: 'active', label: 'Active', type: 'bool' },
    ],
    toPayload: (v) => ({
      ...v,
      readRoles: v['readRoles'] || 'HR_ADMIN,SUPER_ADMIN',
      defaultExpiryMonths: v['defaultExpiryMonths'] === '' ? null : Number(v['defaultExpiryMonths']),
      active: v['active'] !== false,
    }),
    create: { path: '/api/v1/documents/categories' },
    update: { path: (r) => `/api/v1/documents/categories/${r['id']}` },
  };
}
