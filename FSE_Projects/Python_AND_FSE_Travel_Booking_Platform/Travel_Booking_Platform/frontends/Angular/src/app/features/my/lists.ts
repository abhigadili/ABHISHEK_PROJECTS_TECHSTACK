import { Component, effect, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PageEvent } from '@angular/material/paginator';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { toApiError } from '../../core/interceptors';
import { Notify } from '../../core/notify';
import { Col, Confirm, Countdown, DtPipe, Empty, Files, Grid, InrPipe, PageHeader, SimBanner, StatusChip } from '../../shared/ui';

/** Server-paged list helper shared by the customer list screens. */
class PagedList {
  protected api = inject(Api);
  rows = signal<any[]>([]); total = signal(0); page = signal(1); size = 15; loading = signal(false); error = signal('');
  constructor(private path: string) {}
  load(): void {
    this.loading.set(true); this.error.set('');
    this.api.get(this.path, { page: this.page(), page_size: this.size }).subscribe({ next: (p) => { this.rows.set(p.items); this.total.set(p.total); this.loading.set(false); }, error: (e) => { this.error.set(toApiError(e).message); this.loading.set(false); } });
  }
  onPage(e: PageEvent): void { this.page.set(e.pageIndex + 1); this.size = e.pageSize; this.load(); }
}

@Component({
  imports: [Grid, PageHeader, RouterLink, MatButtonModule],
  template: `<div class="page"><app-page-header title="Orders" icon="receipt_long" subtitle="Every checkout, grouped by payment." />
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <app-grid [columns]="cols" [rows]="rows()" [total]="total()" [pageIndex]="page() - 1" [pageSize]="size" [loading]="loading()" rowClickable emptyText="You have no orders yet." (pageChange)="onPage($event)" (rowClick)="go($event)">
      <ng-template #actions let-r><a mat-button [routerLink]="['/orders', r.id]">Details</a></ng-template></app-grid></div>`,
})
export class Orders extends PagedList {
  private router = inject(Router);
  cols: Col[] = [{ key: 'order_number', label: 'Order', cls: 'mono' }, { key: 'created_at', label: 'Placed', type: 'date' }, { key: 'items', label: 'Items', get: (r) => r.items.length, type: 'num' }, { key: 'discount_total', label: 'Discount', type: 'money' }, { key: 'total_amount', label: 'Total', type: 'money' }, { key: 'payment_status', label: 'Payment', type: 'chip' }, { key: 'status', label: 'Status', type: 'chip' }];
  constructor() { super('/orders'); this.load(); }
  go(r: any): void { this.router.navigate(['/orders', r.id]); }
}

@Component({
  imports: [MatButtonModule, MatIconModule, RouterLink, InrPipe, DtPipe, PageHeader, StatusChip],
  template: `<div class="page">
    @if (o(); as o) {
      <app-page-header [title]="'Order ' + o.order_number" icon="receipt_long" [subtitle]="'Placed ' + (o.created_at | dt)"><app-status [value]="o.payment_status" />
        @if (o.payment_status === 'PAID') { <button mat-flat-button (click)="invoice()"><mat-icon>description</mat-icon>Invoice (PDF)</button> }
        @if (o.payment_status === 'PENDING' && o.status !== 'EXPIRED') { <a mat-flat-button [routerLink]="['/checkout']" [queryParams]="{ order: o.id }"><mat-icon>payments</mat-icon>Pay now</a> }</app-page-header>
      @if (o.payment_simulated) { <div class="banner sim"><mat-icon>science</mat-icon>Simulated payment: no real money was charged.</div> }
      <div class="card"><div class="card-title"><mat-icon>list</mat-icon>Items</div>
        <div class="table-wrap"><table class="rt"><thead><tr><th>Booking</th><th>Description</th><th class="r">Base</th><th class="r">Tax</th><th class="r">Fee</th><th class="r">Discount</th><th class="r">Total</th><th>Status</th></tr></thead><tbody>
          @for (i of o.items; track i.id) { <tr><td><a [routerLink]="['/bookings', i.booking_id]" class="mono">{{ i.booking_ref }}</a></td><td>{{ i.description }}</td><td class="r">{{ i.base_amount | inr }}</td><td class="r">{{ i.tax_amount | inr }}</td><td class="r">{{ i.fee_amount | inr }}</td><td class="r">{{ i.discount_amount | inr }}</td><td class="r">{{ i.total_amount | inr }}</td><td><app-status [value]="i.status" /></td></tr> }</tbody></table></div>
        <dl class="kv mt"><dt>Subtotal</dt><dd class="right">{{ o.subtotal | inr }}</dd><dt>Taxes</dt><dd class="right">{{ o.tax_total | inr }}</dd><dt>Fees</dt><dd class="right">{{ o.fees_total | inr }}</dd><dt>Discount {{ o.coupon_code ? '(' + o.coupon_code + ')' : '' }}</dt><dd class="right">− {{ o.discount_total | inr }}</dd><dt><b>Total</b></dt><dd class="right"><b>{{ o.total_amount | inr }}</b></dd></dl></div>
    } @else if (error()) { <div class="banner err">{{ error() }}</div> }</div>`,
  styles: `.rt{width:100%;border-collapse:collapse}.rt th{background:#f4f7fb;text-align:left;padding:7px 10px;font-size:12px}.rt td{padding:8px 10px;border-top:1px solid #edf1f6}.r{text-align:right!important}`,
})
export class OrderDetail {
  id = input.required<string>(); private api = inject(Api); private files = inject(Files);
  o = signal<any>(null); error = signal('');
  constructor() { effect(() => this.api.get(`/orders/${this.id()}`).subscribe({ next: (o) => this.o.set(o), error: (e) => this.error.set(toApiError(e).message) })); }
  invoice(): void { this.files.download(`/orders/${this.id()}/invoice`, `invoice-${this.o().order_number}.pdf`); }
}

@Component({
  imports: [Grid, PageHeader, MatButtonModule, MatIconModule],
  template: `<div class="page"><app-page-header title="Active holds" icon="timer" subtitle="Seats and rooms held while you complete your booking. Unpaid holds expire automatically." />
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <app-grid [columns]="cols" [rows]="rows()" [loading]="loading()" emptyText="You have no active holds.">
      <ng-template #actions let-r><button mat-button color="warn" (click)="release(r)"><mat-icon>lock_open</mat-icon>Release</button></ng-template></app-grid></div>`,
})
export class Reservations {
  private api = inject(Api); private ask = inject(Confirm); private notify = inject(Notify);
  rows = signal<any[]>([]); loading = signal(true); error = signal('');
  cols: Col[] = [{ key: 'id', label: 'Hold #', type: 'num' }, { key: 'category', label: 'Type' }, { key: 'summary', label: 'Selection', get: (r) => (r.selection?.seats?.map((s: any) => s.label).join(', ') || r.selection?.room_name || r.selection?.hotel_name || '—') }, { key: 'total', label: 'Quote', type: 'money', get: (r) => r.quote?.total }, { key: 'expires_at', label: 'Expires', type: 'date' }, { key: 'status', label: 'Status', type: 'chip' }];
  constructor() { this.load(); }
  load(): void { this.loading.set(true); this.api.get('/reservations', { active_only: true }).subscribe({ next: (r) => { this.rows.set(r); this.loading.set(false); }, error: (e) => { this.error.set(toApiError(e).message); this.loading.set(false); } }); }
  async release(r: any): Promise<void> { if (!(await this.ask.ask('Release hold', 'The held seats or rooms will become available to others.', 'Release'))) return; this.api.delete(`/reservations/${r.id}`).subscribe({ next: () => { this.notify.ok('Hold released'); this.load(); }, error: (e) => this.notify.error(e) }); }
}

@Component({
  imports: [Grid, PageHeader, MatButtonModule, RouterLink],
  template: `<div class="page"><app-page-header title="Cancellations" icon="event_busy" subtitle="Cancellation records with charges and refund amounts." />
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <app-grid [columns]="cols" [rows]="rows()" [total]="total()" [pageIndex]="page() - 1" [pageSize]="size" [loading]="loading()" emptyText="No cancellations." (pageChange)="onPage($event)">
      <ng-template #actions let-r><a mat-button [routerLink]="['/bookings', r.booking_id]">Booking</a></ng-template></app-grid></div>`,
})
export class Cancellations extends PagedList {
  cols: Col[] = [{ key: 'cancellation_ref', label: 'Reference', cls: 'mono' }, { key: 'booking_ref', label: 'Booking', cls: 'mono' }, { key: 'created_at', label: 'Date', type: 'date' }, { key: 'is_partial', label: 'Partial', type: 'bool' }, { key: 'gross_amount', label: 'Paid', type: 'money' }, { key: 'charge_amount', label: 'Charges', type: 'money' }, { key: 'refund_amount', label: 'Refund', type: 'money' }, { key: 'refund_status', label: 'Refund status', type: 'chip' }, { key: 'status', label: 'Status', type: 'chip' }];
  constructor() { super('/cancellations'); this.load(); }
}

@Component({
  imports: [Grid, PageHeader, MatButtonModule, MatIconModule, SimBanner],
  template: `<div class="page"><app-page-header title="Refunds" icon="currency_rupee" subtitle="Refunds are marked successful only after the payment provider confirms them." />
    <app-sim-banner title="Simulated refunds." text="Refunds against the simulated gateway start as PROCESSING; use Check status to poll the provider." />
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <app-grid [columns]="cols" [rows]="rows()" [total]="total()" [pageIndex]="page() - 1" [pageSize]="size" [loading]="loading()" emptyText="No refunds." (pageChange)="onPage($event)">
      <ng-template #actions let-r>@if (r.status === 'PROCESSING' || r.status === 'PENDING') { <button mat-button (click)="refresh(r)"><mat-icon>sync</mat-icon>Check status</button> }</ng-template></app-grid></div>`,
})
export class Refunds extends PagedList {
  private notify = inject(Notify);
  cols: Col[] = [{ key: 'refund_ref', label: 'Reference', cls: 'mono' }, { key: 'booking_ref', label: 'Booking', cls: 'mono' }, { key: 'created_at', label: 'Requested', type: 'date' }, { key: 'amount', label: 'Amount', type: 'money' }, { key: 'provider', label: 'Provider' }, { key: 'attempts', label: 'Attempts', type: 'num' }, { key: 'processed_at', label: 'Processed', type: 'date' }, { key: 'status', label: 'Status', type: 'chip' }, { key: 'failure_reason', label: 'Note' }];
  constructor() { super('/refunds'); this.load(); }
  refresh(r: any): void { this.api.post(`/refunds/${r.id}/refresh`).subscribe({ next: (x) => { this.notify.ok(`Refund is ${x.status}`); this.load(); }, error: (e) => this.notify.error(e) }); }
}

@Component({
  imports: [Grid, PageHeader, MatButtonModule, MatIconModule, DtPipe, InrPipe, StatusChip],
  template: `<div class="page"><app-page-header title="Payments" icon="payments" subtitle="Payment attempts for your orders." />
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <app-grid [columns]="cols" [rows]="rows()" [total]="total()" [pageIndex]="page() - 1" [pageSize]="size" [loading]="loading()" emptyText="No payments." (pageChange)="onPage($event)">
      <ng-template #actions let-r><button mat-button (click)="tx(r)"><mat-icon>list_alt</mat-icon>Transactions</button></ng-template></app-grid>
    @if (sel(); as p) { <div class="card"><div class="card-title"><mat-icon>list_alt</mat-icon>Transactions for {{ p.payment_ref }}</div>
      @for (t of txs(); track t.id) { <div class="small"><b>{{ t.created_at | dt }}</b> · {{ t.kind }} · <app-status [value]="t.status" /> @if (t.amount != null) { · {{ t.amount | inr }} } <span class="muted mono">{{ t.provider_reference }}</span></div> } @empty { <span class="muted">No transactions.</span> }</div> }</div>`,
})
export class Payments extends PagedList {
  sel = signal<any>(null); txs = signal<any[]>([]);
  cols: Col[] = [{ key: 'payment_ref', label: 'Reference', cls: 'mono' }, { key: 'created_at', label: 'Date', type: 'date' }, { key: 'method', label: 'Method' }, { key: 'provider', label: 'Provider', get: (r) => (r.is_simulated ? r.provider + ' (simulated)' : r.provider) }, { key: 'amount', label: 'Amount', type: 'money' }, { key: 'refunded_amount', label: 'Refunded', type: 'money' }, { key: 'status', label: 'Status', type: 'chip' }, { key: 'failure_reason', label: 'Note' }];
  constructor() { super('/payments'); this.load(); }
  tx(p: any): void { this.sel.set(p); this.api.get(`/payments/${p.id}/transactions`).subscribe((t) => this.txs.set(t)); }
}
