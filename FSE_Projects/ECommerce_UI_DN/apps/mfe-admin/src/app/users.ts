import { Component, OnInit, inject } from '@angular/core';
import { api } from '@ecom/api-contract';
import { fmtDate } from '@ecom/i18n';
import { ConfirmComponent, Host, FormDialogComponent, IconComponent, PageHeaderComponent, PagerComponent, StatComponent, TableComponent, TPipe, type Col, type Field } from '@ecom/ui-angular';
import { signal } from '@angular/core';
import { Paged } from './util';

const ROLE_OPTIONS = ['Customer', 'Manager', 'Admin'].map((r) => ({ value: r, label: r }));

@Component({
  selector: 'ecom-users', standalone: true, imports: [ConfirmComponent, FormDialogComponent, IconComponent, PageHeaderComponent, PagerComponent, StatComponent, TableComponent, TPipe],
  template: `<ecom-page-header title="Registered users" subtitle="Accounts, roles and access (Admin only)"><button class="btn primary" (click)="create.set(true)"><ecom-icon name="userPlus" [size]="16"/>{{ 'Create user' | t }}</button></ecom-page-header>
  @if (stats()) { <div class="grid kpi mb-2"><ecom-stat label="Total users" [value]="stats().totalUsers" icon="users"/><ecom-stat label="New in 7 days" [value]="stats().newUsersLast7Days" icon="userPlus"/>@for (r of roleEntries(); track r[0]) { <ecom-stat [label]="r[0]" [value]="r[1]" icon="shield"/> }</div> }
  <div class="row mb-1"><input class="input" style="max-width:340px" type="search" [attr.aria-label]="'Search users' | t" [placeholder]="'Search name, e-mail, username…' | t" (input)="onSearch($any($event.target).value)"/></div>
  <ecom-table [columns]="cols" [rows]="p.items()" [loading]="p.loading()" [sort]="p.sort()" [desc]="p.desc()" (sortBy)="p.toggleSort($event)">
    <ng-template #actions let-r><button class="btn sm" (click)="rolesFor.set(r)">{{ 'Roles' | t }}</button> <button class="btn sm" [class.danger]="r.isActive" (click)="lockTarget.set(r)">{{ (r.isActive ? 'Lock' : 'Unlock') | t }}</button></ng-template></ecom-table>
  <ecom-pager [page]="p.page()" [pageSize]="p.pageSize" [total]="p.total()" (pageChange)="p.setPage($event)"/>
  @if (create()) { <ecom-form-dialog title="Create user" size="wide" [fields]="createFields" [value]="{ roles: ['Customer'] }" [submit]="doCreate" (closed)="create.set(false)" (saved)="create.set(false); refresh()"/> }
  @if (rolesFor(); as u) { <ecom-form-dialog title="Edit roles" [fields]="roleFields" [value]="{ roles: u.roles?.length ? u.roles : ['Customer'] }" [submit]="doRoles(u)" (closed)="rolesFor.set(null)" (saved)="rolesFor.set(null); refresh()"/> }
  @if (lockTarget(); as u) { <ecom-confirm [danger]="u.isActive" [message]="(u.isActive ? 'Lock this account? The user will be signed out of new sessions.' : 'Unlock this account?')" [confirmText]="u.isActive ? 'Lock' : 'Unlock'" (no)="lockTarget.set(null)" (yes)="doLock(u)"/> }`,
})
export class UsersComponent implements OnInit {
  host = inject(Host); stats = signal<any>(null); create = signal(false); rolesFor = signal<any>(null); lockTarget = signal<any>(null);
  p = new Paged(this.host, ({ page, pageSize, q }) => api.identity.getAdminUsers({ query: { page, pageSize, q: q || undefined } }));
  cols: Col[] = [{ key: 'userName', label: 'Username', sortable: true }, { key: 'email', label: 'E-mail', sortable: true }, { key: 'firstName', label: 'Name', format: (r) => `${r.firstName ?? ''} ${r.lastName ?? ''}` }, { key: 'roles', label: 'Roles', html: (r) => `<span class="badge-list">${(r.roles?.length ? r.roles : []).map((x: string) => `<span class="badge ${x === 'Admin' ? 'err' : x === 'Manager' ? 'warn' : 'info'}">${this.host.t(x)}</span>`).join('') || '<span class="muted">—</span>'}</span>` }, { key: 'isActive', label: 'Status', html: (r) => `<span class="badge ${r.isActive ? 'ok' : 'err'}">${this.host.t(r.isActive ? 'Active' : 'Locked')}</span>` }, { key: 'createdAt', label: 'Registered', sortable: true, format: (r) => fmtDate(r.createdAt) }];
  createFields: Field[] = [{ key: 'firstName', label: 'First name', required: true }, { key: 'lastName', label: 'Last name', required: true }, { key: 'userName', label: 'Username', required: true, minLength: 3 }, { key: 'email', label: 'E-mail', type: 'email', required: true }, { key: 'password', label: 'Password', type: 'password', required: true, minLength: 8, hint: 'At least 8 characters with upper, lower, digit and symbol' }, { key: 'roles', label: 'Roles', type: 'multicheck', required: true, full: true, hint: 'Pick one or more roles', options: ROLE_OPTIONS }];
  roleFields: Field[] = [{ key: 'roles', label: 'Roles', type: 'multicheck', required: true, full: true, hint: 'Pick one or more roles', options: ROLE_OPTIONS }];
  roleEntries = (): [string, number][] => Object.entries<number>(this.stats()?.usersPerRole || {});
  ngOnInit() { void this.p.load(); this.loadStats(); }
  loadStats() { api.identity.getAdminUsersStats<any>().then((s) => this.stats.set(s)).catch(() => undefined); }
  refresh() { void this.p.load(); this.loadStats(); }
  private t: any; onSearch(v: string) { clearTimeout(this.t); this.t = setTimeout(() => this.p.search(v), 300); }
  doCreate = async (v: Record<string, any>) => { await api.identity.postAdminUsers({ body: { ...v, roles: v['roles'] } }); this.host.toast('success', this.host.t('User created')); };
  doRoles = (u: any) => async (v: Record<string, any>) => { await api.identity.putAdminUsersByIdRoles({ path: { id: u.id }, body: { roles: v['roles'] } }); this.host.toast('success', this.host.t('Roles updated')); const me = this.host.user(); if (me && me.id === u.id) this.host.ctx.session.refresh?.(); };
  doLock(u: any) { api.identity.postAdminUsersByIdLock({ path: { id: u.id }, query: { locked: u.isActive } }).then(() => { this.lockTarget.set(null); this.host.toast('success', this.host.t(u.isActive ? 'User locked' : 'User unlocked')); this.refresh(); }).catch((e) => this.host.toast('error', e.message)); }
}
