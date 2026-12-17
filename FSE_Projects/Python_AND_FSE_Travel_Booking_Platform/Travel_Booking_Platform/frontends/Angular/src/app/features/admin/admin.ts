import { TitleCasePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialog } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { toApiError } from '../../core/interceptors';
import { Notify } from '../../core/notify';
import { NAME_RE, PHONE_RE } from '../../shared/booking-kit';
import { Bars, Col, Confirm, DtPipe, Empty, Files, Grid, InrPipe, Line, PageHeader, SimBanner, StatusChip, TitlePipe } from '../../shared/ui';
import { Lookup } from '../../shared/lookup';

/** Server-paged list helper for admin grids. */
class Paged {
  protected api = inject(Api);
  rows = signal<any[]>([]); total = signal(0); page = signal(1); size = 15; loading = signal(false); error = signal('');
  constructor(protected path: string) {}
  protected params(): Record<string, any> { return {}; }
  load(): void {
    this.loading.set(true); this.error.set('');
    this.api.get(this.path, { ...this.params(), page: this.page(), page_size: this.size }).subscribe({ next: (p) => { this.rows.set(p.items); this.total.set(p.total); this.loading.set(false); }, error: (e) => { this.error.set(toApiError(e).message); this.loading.set(false); } });
  }
  reset(): void { this.page.set(1); this.load(); }
  onPage(e: PageEvent): void { this.page.set(e.pageIndex + 1); this.size = e.pageSize; this.load(); }
}

// ================================================================= dashboard
@Component({
  imports: [FormsModule, MatFormFieldModule, MatSelectModule, MatIconModule, PageHeader, InrPipe, Bars, Line, Grid, SimBanner],
  template: `<div class="page"><app-page-header title="Operations dashboard" icon="space_dashboard" subtitle="Bookings, revenue and risk indicators."><mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:140px"><mat-label>Window</mat-label><mat-select [(ngModel)]="days" (ngModelChange)="load()"><mat-option [value]="7">7 days</mat-option><mat-option [value]="14">14 days</mat-option><mat-option [value]="30">30 days</mat-option><mat-option [value]="60">60 days</mat-option></mat-select></mat-form-field></app-page-header>
    <app-sim-banner title="Simulated platform." text="Revenue and bookings reflect simulated inventory and payments." />
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    @if (d(); as x) {
      <div class="grid-kpi"><div class="kpi"><small>Users</small><b>{{ x.total_users }}</b><span>+{{ x.new_users_7d }} this week</span></div><div class="kpi"><small>Bookings</small><b>{{ x.total_bookings }}</b><span>{{ x.bookings_today }} today</span></div>
        <div class="kpi good"><small>Confirmed</small><b>{{ x.confirmed_bookings }}</b></div><div class="kpi warn"><small>Cancelled</small><b>{{ x.cancelled_bookings }}</b></div>
        <div class="kpi"><small>Gross revenue</small><b>{{ x.gross_revenue | inr }}</b></div><div class="kpi"><small>Refunded</small><b>{{ x.refunded_amount | inr }}</b></div><div class="kpi good"><small>Net revenue</small><b>{{ x.net_revenue | inr }}</b></div>
        <div class="kpi warn"><small>Pending refunds</small><b>{{ x.pending_refunds }}</b></div><div class="kpi bad"><small>Failed payments (7d)</small><b>{{ x.failed_payments_7d }}</b></div><div class="kpi"><small>Active holds</small><b>{{ x.active_holds }}</b></div></div>
      <div class="row"><div class="card grow"><div class="card-title"><mat-icon>show_chart</mat-icon>Revenue trend (₹)</div><app-line [data]="x.revenue_trend" label="Revenue trend" /></div>
        <div class="card grow"><div class="card-title"><mat-icon>bar_chart</mat-icon>Bookings per day</div><app-bars [data]="x.bookings_trend" label="Bookings per day" /></div></div>
      <div class="row"><div class="card grow"><div class="card-title"><mat-icon>category</mat-icon>Bookings by category</div><app-bars [data]="cat()" color="#0e7490" label="Bookings by category" /></div>
        <div class="card grow"><div class="card-title"><mat-icon>payments</mat-icon>Revenue by category (₹)</div><app-bars [data]="rev()" color="#15803d" label="Revenue by category" /></div>
        <div class="card grow"><div class="card-title"><mat-icon>fact_check</mat-icon>Bookings by status</div><app-bars [data]="st()" color="#7c3aed" label="Bookings by status" /></div></div>
      <div class="card"><div class="card-title"><mat-icon>alt_route</mat-icon>Top routes / stays</div><app-grid [columns]="topCols" [rows]="x.top_routes" emptyText="No data yet." /></div> }</div>`,
})
export class AdminDashboard {
  private api = inject(Api); days = 14; d = signal<any>(null); error = signal('');
  topCols: Col[] = [{ key: 'label', label: 'Route / property' }, { key: 'value', label: 'Bookings', type: 'num' }];
  private toSeries = (o: any) => Object.entries(o ?? {}).map(([label, value]) => ({ label, value: value as number }));
  cat = computed(() => this.toSeries(this.d()?.bookings_by_category)); rev = computed(() => this.toSeries(this.d()?.revenue_by_category)); st = computed(() => this.toSeries(this.d()?.bookings_by_status));
  constructor() { this.load(); }
  load(): void { this.api.get('/admin/dashboard', { days: this.days }).subscribe({ next: (r) => this.d.set(r), error: (e) => this.error.set(toApiError(e).message) }); }
}

// ================================================================= users
@Component({
  imports: [ReactiveFormsModule, FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule, MatSlideToggleModule, Grid, PageHeader],
  template: `<div class="page"><app-page-header title="Users &amp; roles" icon="manage_accounts" subtitle="Search accounts, assign roles and activate or deactivate access.">@if (auth.can('user:manage')) { <button mat-flat-button (click)="creating.set(!creating())"><mat-icon>person_add</mat-icon>New user</button> }</app-page-header>
    @if (creating()) { <form class="card" [formGroup]="cf" (ngSubmit)="create()"><div class="card-title"><mat-icon>person_add</mat-icon>Create user</div>
      <div class="grid-3"><mat-form-field appearance="outline"><mat-label>Full name</mat-label><input matInput formControlName="full_name"><mat-error>Letters only</mat-error></mat-form-field><mat-form-field appearance="outline"><mat-label>Email</mat-label><input matInput formControlName="email"><mat-error>Valid email</mat-error></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Phone</mat-label><input matInput formControlName="phone"><mat-error>Valid mobile</mat-error></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Initial password</mat-label><input matInput type="password" formControlName="password" autocomplete="new-password"><mat-hint>8+ chars, letter and digit</mat-hint><mat-error>Too weak</mat-error></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Roles</mat-label><mat-select multiple formControlName="roles">@for (r of roles(); track r.name) {<mat-option [value]="r.name">{{ r.name }}</mat-option>}</mat-select></mat-form-field></div>
      <button mat-flat-button [disabled]="cf.invalid">Create</button></form> }
    <div class="card filters"><mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Name or email</mat-label><input matInput [(ngModel)]="q" (keyup.enter)="reset()"></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Role</mat-label><mat-select [(ngModel)]="role" (ngModelChange)="reset()"><mat-option value="">Any</mat-option>@for (r of roles(); track r.name) {<mat-option [value]="r.name">{{ r.name }}</mat-option>}</mat-select></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Status</mat-label><mat-select [(ngModel)]="active" (ngModelChange)="reset()"><mat-option value="">Any</mat-option><mat-option value="true">Active</mat-option><mat-option value="false">Inactive</mat-option></mat-select></mat-form-field><button mat-stroked-button (click)="reset()"><mat-icon>search</mat-icon>Search</button></div>
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <app-grid [columns]="cols" [rows]="rows()" [total]="total()" [pageIndex]="page() - 1" [pageSize]="size" [loading]="loading()" (pageChange)="onPage($event)">
      <ng-template #actions let-r>@if (auth.can('role:assign_staff', 'role:manage')) { <button mat-button (click)="edit(r)"><mat-icon>shield_person</mat-icon>Roles</button> }@if (auth.can('user:manage')) { <button mat-button (click)="toggle(r)">{{ r.is_active ? 'Deactivate' : 'Activate' }}</button> }</ng-template></app-grid>
    @if (editing(); as u) { <div class="card"><div class="card-title"><mat-icon>shield_person</mat-icon>Roles for {{ u.full_name }} ({{ u.email }})</div>
      @for (r of roles(); track r.name) { <mat-checkbox [checked]="picked().includes(r.name)" (change)="pick(r.name, $event.checked)">{{ r.name }} <span class="muted small">{{ r.description }}</span></mat-checkbox><br> }
      <div class="row mt"><button mat-flat-button (click)="saveRoles()" [disabled]="!picked().length">Save roles</button><button mat-button (click)="editing.set(null)">Close</button></div></div> }</div>`,
  styles: `.filters{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.filters mat-form-field{width:200px}`,
})
export class AdminUsers extends Paged {
  auth = inject(Auth); private fb = inject(FormBuilder); private notify = inject(Notify);
  q = ''; role = ''; active = ''; creating = signal(false); roles = signal<any[]>([]); editing = signal<any>(null); picked = signal<string[]>([]);
  cf = this.fb.nonNullable.group({ full_name: ['', [Validators.required, Validators.pattern(NAME_RE)]], email: ['', [Validators.required, Validators.email]], phone: ['', Validators.pattern(PHONE_RE)], password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]], roles: [['CUSTOMER'], Validators.required] });
  cols: Col[] = [{ key: 'full_name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'roles', label: 'Roles', get: (u) => u.roles.join(', ') }, { key: 'is_active', label: 'Active', type: 'bool' }, { key: 'is_email_verified', label: 'Verified', type: 'bool' }, { key: 'last_login_at', label: 'Last login', type: 'date' }, { key: 'created_at', label: 'Joined', type: 'date' }];
  constructor() { super('/admin/users'); this.api.get('/admin/roles').subscribe((r) => this.roles.set(r)); this.load(); }
  protected override params() { return { q: this.q, role: this.role, active: this.active }; }
  create(): void { const v = this.cf.getRawValue(); this.api.post('/admin/users', { ...v, phone: v.phone || null }).subscribe({ next: () => { this.notify.ok('User created'); this.creating.set(false); this.cf.reset({ roles: ['CUSTOMER'] }); this.load(); }, error: (e) => this.notify.error(e) }); }
  edit(u: any): void { this.editing.set(u); this.picked.set([...u.roles]); }
  pick(n: string, on: boolean): void { this.picked.set(on ? [...this.picked(), n] : this.picked().filter((x) => x !== n)); }
  saveRoles(): void { this.api.put(`/admin/users/${this.editing().id}/roles`, { roles: this.picked() }).subscribe({ next: () => { this.notify.ok('Roles updated'); this.editing.set(null); this.load(); }, error: (e) => this.notify.error(e) }); }
  toggle(u: any): void { this.api.patch(`/admin/users/${u.id}`, { is_active: !u.is_active }).subscribe({ next: () => { this.notify.ok(u.is_active ? 'User deactivated' : 'User activated'); this.load(); }, error: (e) => this.notify.error(e) }); }
}

// ================================================================= bookings
@Component({
  imports: [FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, Grid, PageHeader, RouterLink],
  template: `<div class="page"><app-page-header title="All bookings" icon="confirmation_number" subtitle="Platform-wide bookings with customer and refund totals." />
    <div class="card filters"><mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Reference / customer</mat-label><input matInput [(ngModel)]="q" (keyup.enter)="reset()"></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Category</mat-label><mat-select [(ngModel)]="category" (ngModelChange)="reset()"><mat-option value="">All</mat-option>@for (c of ['TRAIN','BUS','FLIGHT','HOTEL']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Status</mat-label><mat-select [(ngModel)]="status" (ngModelChange)="reset()"><mat-option value="">Any</mat-option>@for (c of ['PENDING_PAYMENT','CONFIRMED','CANCELLED','PARTIALLY_CANCELLED','EXPIRED','FAILED','COMPLETED']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field><button mat-stroked-button (click)="reset()"><mat-icon>search</mat-icon>Search</button></div>
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <app-grid [columns]="cols" [rows]="rows()" [total]="total()" [pageIndex]="page() - 1" [pageSize]="size" [loading]="loading()" (pageChange)="onPage($event)"><ng-template #actions let-r><a mat-button [routerLink]="['/bookings', r.id]">Open</a></ng-template></app-grid></div>`,
  styles: `.filters{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.filters mat-form-field{width:200px}`,
})
export class AdminBookings extends Paged {
  q = ''; category = ''; status = '';
  cols: Col[] = [{ key: 'booking_ref', label: 'Reference', cls: 'mono' }, { key: 'category', label: 'Type' }, { key: 'summary', label: 'Summary' }, { key: 'customer', label: 'Customer', get: (r) => `${r.customer} (${r.customer_email})` }, { key: 'travel_start', label: 'Travel', type: 'date' }, { key: 'total_amount', label: 'Amount', type: 'money' }, { key: 'refunded_amount', label: 'Refunded', type: 'money' }, { key: 'status', label: 'Status', type: 'chip' }];
  constructor() { super('/admin/bookings'); this.load(); }
  protected override params() { return { q: this.q, category: this.category, status: this.status }; }
}

// ================================================================= payments
@Component({
  imports: [FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatSelectModule, Grid, PageHeader],
  template: `<div class="page"><app-page-header title="All payments" icon="payments" subtitle="Payment attempts across the platform. Reconcile re-checks the provider status." />
    <div class="card"><mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:200px"><mat-label>Status</mat-label><mat-select [(ngModel)]="status" (ngModelChange)="reset()"><mat-option value="">Any</mat-option>@for (c of ['CREATED','PENDING','SUCCESS','FAILED','REFUNDED','PARTIALLY_REFUNDED']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field></div>
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <app-grid [columns]="cols" [rows]="rows()" [total]="total()" [pageIndex]="page() - 1" [pageSize]="size" [loading]="loading()" (pageChange)="onPage($event)"><ng-template #actions let-r>@if (auth.can('refund:manage')) { <button mat-button (click)="reconcile(r)"><mat-icon>sync</mat-icon>Reconcile</button> }</ng-template></app-grid></div>`,
})
export class AdminPayments extends Paged {
  auth = inject(Auth); private notify = inject(Notify); status = '';
  cols: Col[] = [{ key: 'payment_ref', label: 'Reference', cls: 'mono' }, { key: 'order_id', label: 'Order', type: 'num' }, { key: 'created_at', label: 'Created', type: 'date' }, { key: 'provider', label: 'Provider', get: (r) => (r.is_simulated ? r.provider + ' (sim)' : r.provider) }, { key: 'method', label: 'Method' }, { key: 'amount', label: 'Amount', type: 'money' }, { key: 'refunded_amount', label: 'Refunded', type: 'money' }, { key: 'status', label: 'Status', type: 'chip' }, { key: 'failure_reason', label: 'Note' }];
  constructor() { super('/admin/payments'); this.load(); }
  protected override params() { return { status: this.status }; }
  reconcile(p: any): void { this.api.post(`/payments/${p.id}/reconcile`).subscribe({ next: (r) => { this.notify.ok(`Payment is ${r.status ?? 'reconciled'}`); this.load(); }, error: (e) => this.notify.error(e) }); }
}

// ================================================================= refunds
@Component({
  imports: [FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, Grid, PageHeader],
  template: `<div class="page"><app-page-header title="All refunds" icon="currency_rupee" subtitle="Refund pipeline with provider status, retry and reversal." />
    <div class="card"><mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:200px"><mat-label>Status</mat-label><mat-select [(ngModel)]="status" (ngModelChange)="reset()"><mat-option value="">Any</mat-option>@for (c of ['PENDING','PROCESSING','SUCCESS','FAILED','REVERSED']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field></div>
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <app-grid [columns]="cols" [rows]="rows()" [total]="total()" [pageIndex]="page() - 1" [pageSize]="size" [loading]="loading()" (pageChange)="onPage($event)">
      <ng-template #actions let-r><button mat-button (click)="act(r, 'refresh')"><mat-icon>sync</mat-icon>Status</button>@if (auth.can('refund:manage')) { @if (r.status === 'FAILED') { <button mat-button (click)="act(r, 'retry')"><mat-icon>replay</mat-icon>Retry</button> } @if (r.status !== 'REVERSED') { <button mat-button color="warn" (click)="reverse(r)">Reverse</button> } }</ng-template></app-grid>
    @if (rev(); as r) { <div class="card"><div class="card-title"><mat-icon>undo</mat-icon>Reverse refund {{ r.refund_ref }}</div><mat-form-field appearance="outline" class="full"><mat-label>Reason (required)</mat-label><input matInput [(ngModel)]="reason" maxlength="200"></mat-form-field><button mat-flat-button color="warn" (click)="doReverse()" [disabled]="reason.trim().length < 3">Reverse</button> <button mat-button (click)="rev.set(null)">Cancel</button></div> }</div>`,
})
export class AdminRefunds extends Paged {
  auth = inject(Auth); private notify = inject(Notify); status = ''; rev = signal<any>(null); reason = '';
  cols: Col[] = [{ key: 'refund_ref', label: 'Reference', cls: 'mono' }, { key: 'booking_ref', label: 'Booking', cls: 'mono' }, { key: 'created_at', label: 'Requested', type: 'date' }, { key: 'amount', label: 'Amount', type: 'money' }, { key: 'provider', label: 'Provider', get: (r) => (r.is_simulated ? r.provider + ' (sim)' : r.provider) }, { key: 'attempts', label: 'Tries', type: 'num' }, { key: 'status', label: 'Status', type: 'chip' }, { key: 'failure_reason', label: 'Note' }];
  constructor() { super('/admin/refunds'); this.load(); }
  protected override params() { return { status: this.status }; }
  act(r: any, a: string): void { this.api.post(`/refunds/${r.id}/${a}`).subscribe({ next: (x) => { this.notify.ok(`Refund is ${x.status}`); this.load(); }, error: (e) => this.notify.error(e) }); }
  reverse(r: any): void { this.reason = ''; this.rev.set(r); }
  doReverse(): void { this.api.post(`/refunds/${this.rev().id}/reverse`, { reason: this.reason.trim() }).subscribe({ next: () => { this.notify.ok('Refund reversed'); this.rev.set(null); this.load(); }, error: (e) => this.notify.error(e) }); }
}

// ================================================================= coupons + offers
@Component({
  imports: [ReactiveFormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggleModule, MatTabsModule, Grid, PageHeader],
  template: `<div class="page"><app-page-header title="Coupons &amp; offers" icon="local_offer" subtitle="Create promotions and control their validity." />
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <mat-tab-group animationDuration="0ms"><mat-tab label="Coupons">
      <form class="card" [formGroup]="cf" (ngSubmit)="saveCoupon()"><div class="card-title"><mat-icon>add_circle</mat-icon>{{ editC() ? 'Edit coupon ' + editC().code : 'New coupon' }}</div>
        <div class="grid-3"><mat-form-field appearance="outline"><mat-label>Code</mat-label><input matInput formControlName="code" style="text-transform:uppercase"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Description</mat-label><input matInput formControlName="description"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Type</mat-label><mat-select formControlName="discount_type"><mat-option value="PERCENT">Percent</mat-option><mat-option value="FLAT">Flat amount</mat-option></mat-select></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Value</mat-label><input matInput type="number" formControlName="discount_value"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Max discount ₹</mat-label><input matInput type="number" formControlName="max_discount"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Min booking ₹</mat-label><input matInput type="number" formControlName="min_booking_amount"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Category</mat-label><mat-select formControlName="category"><mat-option [value]="null">All</mat-option>@for (c of ['TRAIN','BUS','FLIGHT','HOTEL']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Valid from</mat-label><input matInput type="datetime-local" formControlName="valid_from"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Valid to</mat-label><input matInput type="datetime-local" formControlName="valid_to"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Total usage limit</mat-label><input matInput type="number" formControlName="usage_limit"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Per-user limit</mat-label><input matInput type="number" formControlName="per_user_limit"></mat-form-field>
          <mat-slide-toggle formControlName="is_active">Active</mat-slide-toggle></div>
        <button mat-flat-button [disabled]="cf.invalid">{{ editC() ? 'Update' : 'Create' }}</button> @if (editC()) { <button mat-button type="button" (click)="resetC()">Cancel</button> }</form>
      <div class="card"><app-grid [columns]="cCols" [rows]="coupons()" [total]="cTotal()" [pageSize]="15" [pageIndex]="cPage() - 1" (pageChange)="cPage.set($event.pageIndex + 1); loadC()"><ng-template #actions let-r><button mat-button (click)="beginC(r)"><mat-icon>edit</mat-icon>Edit</button><button mat-button (click)="flipC(r)">{{ r.is_active ? 'Disable' : 'Enable' }}</button></ng-template></app-grid></div></mat-tab>
    <mat-tab label="Offers">
      <form class="card" [formGroup]="of" (ngSubmit)="saveOffer()"><div class="card-title"><mat-icon>campaign</mat-icon>{{ editO() ? 'Edit offer' : 'New offer' }}</div>
        <div class="grid-3"><mat-form-field appearance="outline"><mat-label>Title</mat-label><input matInput formControlName="title"></mat-form-field><mat-form-field appearance="outline"><mat-label>Subtitle</mat-label><input matInput formControlName="subtitle"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Category</mat-label><mat-select formControlName="category"><mat-option [value]="null">All</mat-option>@for (c of ['TRAIN','BUS','FLIGHT','HOTEL']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Linked coupon</mat-label><mat-select formControlName="coupon_id"><mat-option [value]="null">None</mat-option>@for (c of coupons(); track c.id) {<mat-option [value]="c.id">{{ c.code }}</mat-option>}</mat-select></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Banner colour</mat-label><input matInput formControlName="banner_color" placeholder="#1d4ed8"><mat-error>Use a hex colour like #1d4ed8</mat-error></mat-form-field><mat-form-field appearance="outline"><mat-label>Sort order</mat-label><input matInput type="number" formControlName="sort_order"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Valid from</mat-label><input matInput type="datetime-local" formControlName="valid_from"></mat-form-field><mat-form-field appearance="outline"><mat-label>Valid to</mat-label><input matInput type="datetime-local" formControlName="valid_to"></mat-form-field><mat-slide-toggle formControlName="is_active">Active</mat-slide-toggle></div>
        <mat-form-field appearance="outline" class="full"><mat-label>Description</mat-label><textarea matInput rows="2" formControlName="description"></textarea></mat-form-field>
        <button mat-flat-button [disabled]="of.invalid">{{ editO() ? 'Update' : 'Create' }}</button> @if (editO()) { <button mat-button type="button" (click)="resetO()">Cancel</button> }</form>
      <div class="card"><app-grid [columns]="oCols" [rows]="offers()"><ng-template #actions let-r><button mat-button (click)="beginO(r)"><mat-icon>edit</mat-icon>Edit</button><button mat-button color="warn" (click)="delO(r)"><mat-icon>delete</mat-icon>Delete</button></ng-template></app-grid></div></mat-tab></mat-tab-group></div>`,
})
export class AdminCoupons {
  private api = inject(Api); private fb = inject(FormBuilder); private notify = inject(Notify); private ask = inject(Confirm);
  error = signal(''); coupons = signal<any[]>([]); cTotal = signal(0); cPage = signal(1); offers = signal<any[]>([]); editC = signal<any>(null); editO = signal<any>(null);
  private iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  cf = this.fb.group({ code: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9_-]{3,30}$/)]], description: ['', Validators.required], discount_type: ['PERCENT'], discount_value: [10 as number | null, [Validators.required, Validators.min(1)]], max_discount: [null as number | null], min_booking_amount: [0], category: [null as string | null], valid_from: [this.iso(new Date()), Validators.required], valid_to: [this.iso(new Date(Date.now() + 90 * 864e5)), Validators.required], usage_limit: [null as number | null], per_user_limit: [1], is_active: [true] });
  of = this.fb.group({ title: ['', Validators.required], subtitle: [''], description: [''], category: [null as string | null], coupon_id: [null as number | null], banner_color: ['#1d4ed8', Validators.pattern(/^#[0-9a-fA-F]{6}$/)], valid_from: [this.iso(new Date()), Validators.required], valid_to: [this.iso(new Date(Date.now() + 90 * 864e5)), Validators.required], sort_order: [0], is_active: [true] });
  cCols: Col[] = [{ key: 'code', label: 'Code', cls: 'mono' }, { key: 'description', label: 'Description' }, { key: 'discount', label: 'Discount', get: (c) => (c.discount_type === 'PERCENT' ? c.discount_value + '%' : '₹' + c.discount_value) }, { key: 'category', label: 'Category', get: (c) => c.category ?? 'All' }, { key: 'used_count', label: 'Used', type: 'num' }, { key: 'valid_to', label: 'Valid to', type: 'date' }, { key: 'is_active', label: 'Active', type: 'bool' }];
  oCols: Col[] = [{ key: 'title', label: 'Title' }, { key: 'category', label: 'Category', get: (o) => o.category ?? 'All' }, { key: 'coupon_code', label: 'Coupon', cls: 'mono' }, { key: 'valid_to', label: 'Valid to', type: 'date' }, { key: 'sort_order', label: 'Order', type: 'num' }, { key: 'is_active', label: 'Active', type: 'bool' }];
  constructor() { this.loadC(); this.loadO(); }
  loadC(): void { this.api.get('/admin/coupons', { page: this.cPage(), page_size: 15 }).subscribe({ next: (p) => { this.coupons.set(p.items); this.cTotal.set(p.total); }, error: (e) => this.error.set(toApiError(e).message) }); }
  loadO(): void { this.api.get('/admin/offers').subscribe((o) => this.offers.set(o)); }
  private num = (v: any) => (v === null || v === '' || v === undefined ? null : Number(v));
  private dt = (v: string) => new Date(v).toISOString();
  saveCoupon(): void {
    const v: any = this.cf.getRawValue(); const e = this.editC();
    const body = { ...v, code: String(v.code).toUpperCase(), discount_value: this.num(v.discount_value), max_discount: this.num(v.max_discount), min_booking_amount: this.num(v.min_booking_amount) ?? 0, usage_limit: this.num(v.usage_limit), valid_from: this.dt(v.valid_from), valid_to: this.dt(v.valid_to) };
    const upd = { description: body.description, discount_value: body.discount_value, max_discount: body.max_discount, min_booking_amount: body.min_booking_amount, valid_to: body.valid_to, usage_limit: body.usage_limit, per_user_limit: body.per_user_limit, is_active: body.is_active };
    (e ? this.api.patch(`/admin/coupons/${e.id}`, upd) : this.api.post('/admin/coupons', body)).subscribe({ next: () => { this.notify.ok('Coupon saved'); this.resetC(); this.loadC(); }, error: (er) => this.notify.error(er) });
  }
  beginC(c: any): void { this.editC.set(c); this.cf.patchValue({ ...c, valid_from: this.iso(new Date(c.valid_from)), valid_to: this.iso(new Date(c.valid_to)) }); this.cf.controls.code.disable(); this.cf.controls.discount_type.disable(); this.cf.controls.category.disable(); this.cf.controls.valid_from.disable(); }
  resetC(): void { this.editC.set(null); this.cf.enable(); this.cf.patchValue({ code: '', description: '', discount_value: 10, max_discount: null, min_booking_amount: 0, usage_limit: null, per_user_limit: 1, is_active: true, category: null, discount_type: 'PERCENT' }); }
  flipC(c: any): void { this.api.patch(`/admin/coupons/${c.id}`, { is_active: !c.is_active }).subscribe({ next: () => this.loadC(), error: (e) => this.notify.error(e) }); }
  saveOffer(): void { const v: any = this.of.getRawValue(); const body = { ...v, subtitle: v.subtitle || null, description: v.description || null, valid_from: this.dt(v.valid_from), valid_to: this.dt(v.valid_to) }; const e = this.editO();
    (e ? this.api.put(`/admin/offers/${e.id}`, body) : this.api.post('/admin/offers', body)).subscribe({ next: () => { this.notify.ok('Offer saved'); this.resetO(); this.loadO(); }, error: (er) => this.notify.error(er) }); }
  beginO(o: any): void { this.editO.set(o); this.of.patchValue({ ...o, valid_from: this.iso(new Date(o.valid_from)), valid_to: this.iso(new Date(o.valid_to)) }); }
  resetO(): void { this.editO.set(null); this.of.reset({ title: '', subtitle: '', description: '', category: null, coupon_id: null, banner_color: '#1d4ed8', valid_from: this.iso(new Date()), valid_to: this.iso(new Date(Date.now() + 90 * 864e5)), sort_order: 0, is_active: true }); }
  async delO(o: any): Promise<void> { if (await this.ask.ask('Delete offer', `Delete "${o.title}"?`, 'Delete')) this.api.delete(`/admin/offers/${o.id}`).subscribe({ next: () => { this.notify.ok('Offer deleted'); this.loadO(); }, error: (e) => this.notify.error(e) }); }
}

// ================================================================= settings
@Component({
  imports: [FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, PageHeader],
  template: `<div class="page"><app-page-header title="Pricing settings" icon="tune" subtitle="Platform-wide fee and pricing rules. Changes apply to new quotes immediately and are audited." />
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    @for (s of items(); track s.key) { <div class="card row center"><div class="grow"><b>{{ label(s.key) }}</b><div class="muted small">{{ s.description }} <span class="mono">({{ s.key }})</span></div></div>
      @if (isBool(s.key)) { <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:140px"><mat-select [(ngModel)]="s.value"><mat-option value="true">Enabled</mat-option><mat-option value="false">Disabled</mat-option></mat-select></mat-form-field> }
      @else { <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:140px"><input matInput type="number" step="0.01" min="0" [(ngModel)]="s.value"></mat-form-field> }
      <button mat-flat-button (click)="save(s)">Save</button></div> } @empty { <div class="muted">No settings available.</div> }</div>`,
})
export class AdminSettings {
  private api = inject(Api); private notify = inject(Notify); items = signal<any[]>([]); error = signal('');
  isBool = (k: string) => k === 'flight_dynamic_pricing';
  label = (k: string) => k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
  constructor() { this.api.get('/admin/settings').subscribe({ next: (s) => this.items.set(s), error: (e) => this.error.set(toApiError(e).message) }); }
  save(s: any): void { this.api.put(`/admin/settings/${s.key}`, { value: String(s.value) }).subscribe({ next: () => this.notify.ok('Setting saved'), error: (e) => this.notify.error(e) }); }
}

// ================================================================= audit
@Component({
  imports: [FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, Grid, PageHeader],
  template: `<div class="page"><app-page-header title="Audit log" icon="policy" subtitle="Who did what, and when." />
    <div class="card" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Action</mat-label><input matInput [(ngModel)]="action" placeholder="e.g. booking.cancel" (keyup.enter)="reset()"></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Entity type</mat-label><input matInput [(ngModel)]="entity" (keyup.enter)="reset()"></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Actor user ID</mat-label><input matInput type="number" [(ngModel)]="actor" (keyup.enter)="reset()"></mat-form-field><button mat-stroked-button (click)="reset()"><mat-icon>search</mat-icon>Filter</button></div>
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <app-grid [columns]="cols" [rows]="rows()" [total]="total()" [pageIndex]="page() - 1" [pageSize]="size" [loading]="loading()" (pageChange)="onPage($event)" /></div>`,
})
export class AdminAudit extends Paged {
  action = ''; entity = ''; actor: number | null = null;
  cols: Col[] = [{ key: 'created_at', label: 'When', type: 'date' }, { key: 'actor_user_id', label: 'Actor', type: 'num' }, { key: 'action', label: 'Action', cls: 'mono' }, { key: 'entity', label: 'Entity', get: (r) => `${r.entity_type ?? ''}${r.entity_id ? ' #' + r.entity_id : ''}` }, { key: 'ip_address', label: 'IP' }, { key: 'details', label: 'Details', get: (r) => (r.details ? JSON.stringify(r.details).slice(0, 120) : '') }];
  constructor() { super('/admin/audit-logs'); this.load(); }
  protected override params() { return { action: this.action, entity_type: this.entity, actor_id: this.actor }; }
}

// ================================================================= reports
@Component({
  imports: [FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, PageHeader, TitleCasePipe],
  template: `<div class="page"><app-page-header title="Reports" icon="assessment" subtitle="Preview a report, then export it as CSV, Excel or PDF." />
    <div class="card" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Report</mat-label><mat-select [(ngModel)]="kind">@for (k of kinds; track k) {<mat-option [value]="k">{{ k | titlecase }}</mat-option>}</mat-select></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Category</mat-label><mat-select [(ngModel)]="category"><mat-option value="">All</mat-option>@for (c of ['TRAIN','BUS','FLIGHT','HOTEL']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Start</mat-label><input matInput type="date" [(ngModel)]="start"></mat-form-field><mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>End</mat-label><input matInput type="date" [(ngModel)]="end"></mat-form-field>
      <button mat-flat-button (click)="preview()"><mat-icon>visibility</mat-icon>Preview</button>
      <button mat-stroked-button (click)="download('csv')"><mat-icon>download</mat-icon>CSV</button><button mat-stroked-button (click)="download('xlsx')"><mat-icon>download</mat-icon>Excel</button><button mat-stroked-button (click)="download('pdf')"><mat-icon>picture_as_pdf</mat-icon>PDF</button></div>
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    @if (data(); as d) { <div class="card"><div class="card-title"><mat-icon>table_chart</mat-icon>{{ d.title }} <span class="muted small">· showing {{ d.rows.length }} of {{ d.total_rows }} rows</span></div>
      <div class="table-wrap"><table class="rt"><thead><tr>@for (h of d.headers; track $index) { <th>{{ h }}</th> }</tr></thead><tbody>@for (r of d.rows; track $index) { <tr>@for (c of r; track $index) { <td>{{ c }}</td> }</tr> } @empty { <tr><td [attr.colspan]="d.headers.length">No data for this selection.</td></tr> }</tbody></table></div></div> }</div>`,
  styles: `.rt{width:100%;border-collapse:collapse}.rt th{background:#f4f7fb;text-align:left;padding:7px 10px;font-size:12px;white-space:nowrap}.rt td{padding:6px 10px;border-top:1px solid #edf1f6;font-size:12.5px}`,
})
export class AdminReports {
  private api = inject(Api); private files = inject(Files);
  kinds = ['bookings', 'revenue', 'cancellations', 'refunds', 'payments']; kind = 'bookings'; category = ''; start = ''; end = ''; data = signal<any>(null); error = signal('');
  private q(format: string) { return { format, start: this.start, end: this.end, category: this.category }; }
  preview(): void { this.error.set(''); this.api.get(`/reports/${this.kind}`, this.q('json')).subscribe({ next: (d) => this.data.set(d), error: (e) => this.error.set(toApiError(e).message) }); }
  download(f: string): void { this.files.download(`/reports/${this.kind}`, `${this.kind}-report.${f}`, this.q(f)); }
}

// ================================================================= catalogue
@Component({
  imports: [FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggleModule, MatTabsModule, PageHeader, Lookup, InrPipe],
  template: `<div class="page"><app-page-header title="Catalogue controls" icon="inventory_2" subtitle="Activate or deactivate inventory and adjust base prices. Changes are audited." />
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <mat-tab-group animationDuration="0ms">
      <mat-tab label="Activate / deactivate"><div class="card"><div class="row center">
        <mat-form-field appearance="outline"><mat-label>Catalogue</mat-label><mat-select [(ngModel)]="kind"><mat-option value="trains">Train</mat-option><mat-option value="buses">Bus</mat-option><mat-option value="flights">Flight</mat-option><mat-option value="hotels">Hotel</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Item ID</mat-label><input matInput type="number" [(ngModel)]="itemId" min="1"></mat-form-field>
        <mat-slide-toggle [(ngModel)]="isActive">{{ isActive ? 'Active' : 'Inactive' }}</mat-slide-toggle><button mat-flat-button (click)="setActive()" [disabled]="!itemId">Apply</button></div>
        <div class="muted small">Find IDs from the customer search results (train /trains/:id, hotel /hotels/:id, etc.). Deactivated items disappear from search.</div></div></mat-tab>
      <mat-tab label="Train class fare"><div class="card"><div class="row center"><mat-form-field appearance="outline"><mat-label>Train class ID</mat-label><input matInput type="number" [(ngModel)]="classId" min="1"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Base fare ₹</mat-label><input matInput type="number" [(ngModel)]="baseFare" min="0"></mat-form-field><mat-form-field appearance="outline"><mat-label>Rate per km ₹</mat-label><input matInput type="number" step="0.01" [(ngModel)]="rate" min="0"></mat-form-field>
        <button mat-flat-button (click)="saveFare()" [disabled]="!classId || baseFare == null || rate == null">Save fare</button></div></div></mat-tab>
      <mat-tab label="Hotel rooms"><div class="card"><div class="row center"><div class="grow"><app-lookup label="Destination" icon="place" [search]="dests" [display]="hd" [sub]="hs" [(value)]="city" (valueChange)="loadHotels()" /></div>
          <mat-form-field appearance="outline" class="grow"><mat-label>Hotel</mat-label><mat-select [value]="hotel()" (selectionChange)="hotel.set($event.value); loadRooms()">@for (h of hotelList(); track h.id) {<mat-option [value]="h">{{ h.name }}</mat-option>}</mat-select></mat-form-field></div>
        @if (rooms().length) { <div class="table-wrap mt"><table class="rt"><thead><tr><th>Room</th><th>Base price</th><th></th></tr></thead><tbody>@for (r of rooms(); track r.id) { <tr><td>{{ r.name }} <span class="muted small">#{{ r.id }}</span></td><td>{{ r.base_price | inr }}</td><td><button mat-button (click)="pick(r)">Edit</button></td></tr> }</tbody></table></div> }
        @if (room(); as r) { <div class="mt"><b>{{ r.name }}</b>
          <div class="row center mt"><mat-form-field appearance="outline"><mat-label>New base price ₹</mat-label><input matInput type="number" min="1" [(ngModel)]="newPrice"></mat-form-field><button mat-flat-button (click)="savePrice()" [disabled]="!newPrice">Update price</button></div>
          <div class="row center"><mat-form-field appearance="outline"><mat-label>From</mat-label><input matInput type="date" [(ngModel)]="aStart"></mat-form-field><mat-form-field appearance="outline"><mat-label>To</mat-label><input matInput type="date" [(ngModel)]="aEnd"></mat-form-field>
            <mat-slide-toggle [(ngModel)]="stop">Stop sell</mat-slide-toggle><mat-form-field appearance="outline"><mat-label>Price override ₹ (optional)</mat-label><input matInput type="number" min="1" [(ngModel)]="override"></mat-form-field><button mat-stroked-button (click)="saveAvail()" [disabled]="!aStart || !aEnd">Apply to dates</button></div></div> }</div></mat-tab>
    </mat-tab-group></div>`,
  styles: `.rt{width:100%;border-collapse:collapse}.rt th{background:#f4f7fb;text-align:left;padding:7px 10px;font-size:12px}.rt td{padding:6px 10px;border-top:1px solid #edf1f6}`,
})
export class AdminCatalog {
  private api = inject(Api); private notify = inject(Notify); error = signal('');
  kind = 'trains'; itemId: number | null = null; isActive = false;
  classId: number | null = null; baseFare: number | null = null; rate: number | null = null;
  hotel = signal<any>(null); rooms = signal<any[]>([]); room = signal<any>(null); newPrice: number | null = null; aStart = ''; aEnd = ''; stop = true; override: number | null = null;
  dests = (q: string) => this.api.get('/hotels/destinations', { q }); hd = (d: any) => d.city; hs = (d: any) => `${d.hotel_count} hotels`;
  city = signal<any>(null); hotelList = signal<any[]>([]);
  loadHotels(): void { const c = this.city(); this.hotel.set(null); this.rooms.set([]); this.room.set(null); if (!c) { this.hotelList.set([]); return; } const ci = new Date(Date.now() + 864e5).toISOString().slice(0, 10), co = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10); this.api.get('/hotels/search', { city: c.city, check_in: ci, check_out: co, page_size: 50 }).subscribe((r) => this.hotelList.set(r.results)); }
  setActive(): void { this.api.patch(`/catalog/${this.kind}/${this.itemId}/active`, { is_active: this.isActive }).subscribe({ next: () => this.notify.ok('Catalogue updated'), error: (e) => this.notify.error(e) }); }
  saveFare(): void { this.api.put(`/catalog/train-classes/${this.classId}/fare`, { base_fare: this.baseFare, rate_per_km: this.rate }).subscribe({ next: () => this.notify.ok('Fare updated'), error: (e) => this.notify.error(e) }); }
  loadRooms(): void { const h = this.hotel(); this.room.set(null); if (!h) { this.rooms.set([]); return; } this.api.get(`/hotels/${h.id}`).subscribe((d) => this.rooms.set(d.rooms)); }
  pick(r: any): void { this.room.set(r); this.newPrice = r.base_price; }
  savePrice(): void { this.api.put(`/catalog/hotel-rooms/${this.room().id}/price`, { base_price: this.newPrice }).subscribe({ next: () => { this.notify.ok('Price updated'); this.loadRooms(); }, error: (e) => this.notify.error(e) }); }
  saveAvail(): void { this.api.put(`/catalog/hotel-rooms/${this.room().id}/availability`, { start: this.aStart, end: this.aEnd, stop_sell: this.stop, price_override: this.override || null }).subscribe({ next: () => this.notify.ok('Availability updated'), error: (e) => this.notify.error(e) }); }
}
