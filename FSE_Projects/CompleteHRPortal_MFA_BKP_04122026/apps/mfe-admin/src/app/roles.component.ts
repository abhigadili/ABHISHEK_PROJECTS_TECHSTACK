import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import type { RoleInfo } from '@hrp/api-contract';
import { Api, Host, IconComponent, PageHeaderComponent, SkeletonRowsComponent, openForm } from '@hrp/ui-angular';

interface Perm { id: string; code: string; description: string }

/** Role x permission matrix (SUPER_ADMIN edits, HR_ADMIN views). */
@Component({
  selector: 'adm-roles', standalone: true, imports: [MatButtonModule, MatCheckboxModule, PageHeaderComponent, IconComponent, SkeletonRowsComponent],
  template: `<div class="hrp-page"><hrp-page-header title="Roles & Permissions" subtitle="Effective permission matrix. Frontend visibility is a convenience — the API enforces every permission.">
      @if (canEdit) { <button mat-flat-button (click)="newRole()"><hrp-icon name="add" /> New role</button> }</hrp-page-header>
    <div class="hrp-card flush">
      @if (loading()) { <hrp-skeleton-rows /> } @else {
        <div class="hrp-table-wrap"><table class="hrp-table">
          <thead><tr><th>Permission</th>@for (r of roles(); track r.id) { <th style="text-align:center">{{ label(r.name) }}</th> }</tr></thead>
          <tbody>@for (p of perms(); track p.id) { <tr><td><strong>{{ p.code }}</strong><br /><small class="hrp-muted">{{ p.description }}</small></td>
            @for (r of roles(); track r.id) { <td style="text-align:center"><mat-checkbox [checked]="has(r, p.code)" [disabled]="!canEdit || r.name === 'SUPER_ADMIN'" (change)="toggle(r, p.code, $event.checked)" /></td> }</tr> }</tbody>
        </table></div>
        @if (canEdit && dirty().size) { <div class="hrp-row" style="padding:14px;justify-content:flex-end"><span class="hrp-muted">{{ dirty().size }} role(s) changed</span><button mat-flat-button (click)="save()" [disabled]="busy()">Save changes</button></div> }
      }
    </div></div>`,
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
  async ngOnInit() { await this.load(); }
  async load() {
    this.loading.set(true);
    try { const [r, p] = await Promise.all([this.api.get<RoleInfo[]>('/api/v1/auth/roles'), this.api.get<Perm[]>('/api/v1/auth/permissions')]); this.roles.set(r); this.perms.set(p); this.dirty.set(new Set()); }
    catch (e: any) { this.host.toast('error', e.message); } finally { this.loading.set(false); }
  }
  toggle(r: RoleInfo, code: string, on: boolean) {
    r.permissions = on ? [...new Set([...(r.permissions ?? []), code])] : (r.permissions ?? []).filter((c) => c !== code);
    this.dirty.update((d) => new Set(d).add(r.id));
  }
  async save() {
    this.busy.set(true);
    try { for (const id of this.dirty()) { const r = this.roles().find((x) => x.id === id)!; await this.api.put(`/api/v1/auth/roles/${id}/permissions`, { permissions: r.permissions ?? [] }); } this.host.toast('success', this.host.t('toast.saved')); await this.load(); }
    catch (e: any) { this.host.toast('error', e.message); } finally { this.busy.set(false); }
  }
  async newRole() {
    const permChoices = this.perms().map((p) => ({ value: p.code, label: `${p.code}${p.description ? ' — ' + p.description : ''}` }));
    const ok = await openForm(this.dialog, { title: 'New role', fields: [{ key: 'name', label: 'Role name (UPPER_SNAKE)', type: 'text', required: true }, { key: 'description', label: 'Description', type: 'text', full: true }, { key: 'permissions', label: 'Initial permissions', type: 'multiselect', choices: permChoices, full: true, hint: 'Pick from the existing permission catalogue' }], defaults: { permissions: ['SELF_SERVICE'] },
      onSubmit: async (v) => { await this.api.post('/api/v1/auth/roles', { name: String(v['name']).toUpperCase(), description: v['description'], permissions: v['permissions'] }); this.host.toast('success', this.host.t('toast.created')); } });
    if (ok) this.load();
  }
}
