import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import type { RoleInfo } from '@hrp/api-contract';
import { Api, Host, IconComponent, PageHeaderComponent, SkeletonRowsComponent, openForm } from '@hrp/ui-angular';

interface Perm {
  id: string;
  code: string;
  description: string;
}

/** Role x permission matrix (SUPER_ADMIN edits, HR_ADMIN views). */
@Component({
  selector: 'adm-roles',
  standalone: true,
  imports: [MatButtonModule, MatCheckboxModule, PageHeaderComponent, IconComponent, SkeletonRowsComponent],
  templateUrl: './roles.component.html',
})
export class RolesComponent implements OnInit {
  private api = inject(Api);
  private host = inject(Host);
  private dialog = inject(MatDialog);
  roles = signal<RoleInfo[]>([]);
  perms = signal<Perm[]>([]);
  dirty = signal(new Set<string>());
  loading = signal(true);
  busy = signal(false);
  canEdit = this.host.ctx.session.hasRole('SUPER_ADMIN');
  label = (r: string) => this.host.t(`role.${r}`, r);
  has = (r: RoleInfo, code: string) => !!r.permissions?.includes(code);
  async ngOnInit() {
    await this.load();
  }
  async load() {
    this.loading.set(true);
    try {
      const [r, p] = await Promise.all([
        this.api.get<RoleInfo[]>('/api/v1/auth/roles'),
        this.api.get<Perm[]>('/api/v1/auth/permissions'),
      ]);
      this.roles.set(r);
      this.perms.set(p);
      this.dirty.set(new Set());
    } catch (e: any) {
      this.host.toast('error', e.message);
    } finally {
      this.loading.set(false);
    }
  }
  toggle(r: RoleInfo, code: string, on: boolean) {
    r.permissions = on
      ? [...new Set([...(r.permissions ?? []), code])]
      : (r.permissions ?? []).filter((c) => c !== code);
    this.dirty.update((d) => new Set(d).add(r.id));
  }
  async save() {
    this.busy.set(true);
    try {
      for (const id of this.dirty()) {
        const r = this.roles().find((x) => x.id === id)!;
        await this.api.put(`/api/v1/auth/roles/${id}/permissions`, { permissions: r.permissions ?? [] });
      }
      this.host.toast('success', this.host.t('toast.saved'));
      await this.load();
    } catch (e: any) {
      this.host.toast('error', e.message);
    } finally {
      this.busy.set(false);
    }
  }
  async newRole() {
    const permChoices = this.perms().map((p) => ({
      value: p.code,
      label: `${p.code}${p.description ? ' — ' + p.description : ''}`,
    }));
    const ok = await openForm(this.dialog, {
      title: 'New role',
      fields: [
        { key: 'name', label: 'Role name (UPPER_SNAKE)', type: 'text', required: true },
        { key: 'description', label: 'Description', type: 'text', full: true },
        {
          key: 'permissions',
          label: 'Initial permissions',
          type: 'multiselect',
          choices: permChoices,
          full: true,
          hint: 'Pick from the existing permission catalogue',
        },
      ],
      defaults: { permissions: ['SELF_SERVICE'] },
      onSubmit: async (v) => {
        await this.api.post('/api/v1/auth/roles', {
          name: String(v['name']).toUpperCase(),
          description: v['description'],
          permissions: v['permissions'],
        });
        this.host.toast('success', this.host.t('toast.created'));
      },
    });
    if (ok) this.load();
  }
}
