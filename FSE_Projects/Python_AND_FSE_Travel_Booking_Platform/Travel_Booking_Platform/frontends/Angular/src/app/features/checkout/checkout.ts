import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Api } from '../../core/api';
import { toApiError } from '../../core/interceptors';
import { Notify } from '../../core/notify';
import { Countdown, DtPipe, Empty, Files, InrPipe, PageHeader, StatusChip, TitlePipe } from '../../shared/ui';

@Component({
  imports: [FormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule, MatButtonToggleModule, RouterLink, InrPipe, DtPipe, PageHeader, StatusChip, Countdown, Empty],
  template: `<div class="page">
    <app-page-header title="Checkout" icon="shopping_cart" subtitle="Review your bookings, apply a coupon and pay."></app-page-header>
    <div class="steps"><span [class.on]="phase() === 'review'">1 · Review</span><mat-icon>chevron_right</mat-icon><span [class.on]="phase() === 'pay'">2 · Payment</span><mat-icon>chevron_right</mat-icon><span [class.on]="phase() === 'failed'">3 · Confirmation</span></div>
    @if (error()) { <div class="banner err"><mat-icon>error</mat-icon>{{ error() }}</div> }
    @if (loading()) { <div class="card"><mat-spinner diameter="26" /></div> }
    @else if (!bookings().length) { <div class="card"><app-empty text="Nothing to check out." icon="shopping_cart"><a mat-flat-button routerLink="/dashboard">Back to dashboard</a></app-empty></div> }
    @else {
    <div class="layout">
      <div>
        @for (b of bookings(); track b.id) {
          <div class="card"><div class="row between center"><div class="card-title"><mat-icon>{{ icon(b.category) }}</mat-icon>{{ b.summary }}</div>@if (b.expires_at && phase() !== 'failed') {<app-countdown [seconds]="secs(b.expires_at)" (expired)="holdExpired.set(true)" />}</div>
            <div class="row small muted"><span>Ref <b class="mono">{{ b.booking_ref }}</b></span><span>Travel {{ b.travel_start | dt }}</span><span>{{ b.passengers.length }} {{ b.category === 'HOTEL' ? 'guest(s)' : 'passenger(s)' }}</span><app-status [value]="b.status" /></div>
            <div class="small mt">@for (p of b.passengers; track p.id) {<span class="tag">{{ p.full_name }}{{ p.seat_label ? ' · ' + p.seat_label : '' }}</span>}</div>
            <div class="row between mt"><span class="muted small">Base {{ b.base_amount | inr }} · Tax {{ b.tax_amount | inr }} · Fee {{ b.fee_amount | inr }}</span><b>{{ b.total_amount | inr }}</b></div></div>
        }
        @if (phase() === 'review') {
          <div class="card"><div class="card-title"><mat-icon>local_offer</mat-icon>Coupon</div>
            <div class="row center"><mat-form-field appearance="outline" style="max-width:240px" subscriptSizing="dynamic"><mat-label>Coupon code</mat-label><input matInput [(ngModel)]="code" (ngModelChange)="preview.set(null)" style="text-transform:uppercase"></mat-form-field>
              <button mat-stroked-button (click)="applyCoupon()" [disabled]="!code.trim() || busy()">Apply</button>
              @if (preview(); as p) { <span [class]="p.valid ? 'ok' : 'bad'"><mat-icon>{{ p.valid ? 'check_circle' : 'error' }}</mat-icon>{{ p.message }}</span> }</div>
            @if (coupons().length) { <div class="mt small muted">Available to you:</div>@for (c of coupons(); track c.id) { <button class="cp" (click)="code = c.code; applyCoupon()"><b>{{ c.code }}</b> {{ c.description }}</button> } }
          </div>
        }
        @if (phase() === 'pay' && init(); as i) {
          <div class="card pay"><div class="card-title"><mat-icon>account_balance</mat-icon>Payment gateway</div>
            @if (i.simulated) { <div class="banner sim"><mat-icon>science</mat-icon><div><b>Simulated payment.</b> {{ i.notice }} No card, UPI or bank details are collected and no real money moves.</div></div> }
            @else { <div class="banner info">This environment is configured for the <b>{{ i.client_params.mode }}</b> gateway. The live checkout widget is not embedded in this portal; switch the backend to PAYMENT_MODE=mock to use the simulated gateway.</div> }
            <div class="row center"><span class="muted">Pay using (informational)</span>
              <mat-button-toggle-group [(ngModel)]="method" aria-label="Payment method"><mat-button-toggle value="UPI">UPI</mat-button-toggle><mat-button-toggle value="CARD">Card</mat-button-toggle><mat-button-toggle value="NETBANKING">Net banking</mat-button-toggle><mat-button-toggle value="WALLET">Wallet</mat-button-toggle></mat-button-toggle-group></div>
            <div class="amount">Amount payable <b>{{ i.payment.amount | inr }}</b><span class="muted small mono"> · {{ i.payment.payment_ref }}</span></div>
            @if (i.simulated) { <div class="row"><button mat-flat-button color="primary" (click)="complete('success')" [disabled]="busy()"><mat-icon>check_circle</mat-icon>Simulate successful payment</button>
              <button mat-stroked-button (click)="complete('failure')" [disabled]="busy()"><mat-icon>cancel</mat-icon>Simulate failed payment</button></div> }
          </div>
        }
        @if (phase() === 'failed') {
          <div class="card"><div class="banner err"><mat-icon>error</mat-icon><div><b>Payment failed.</b> {{ failMsg() }}</div></div>
            <p>Your seats or rooms were released. You can start a new search; nothing has been charged.</p><div class="row"><a mat-flat-button routerLink="/dashboard">Back to dashboard</a><a mat-stroked-button routerLink="/payments">Payment history</a></div></div>
        }
      </div>
      <aside class="card sum"><div class="card-title"><mat-icon>receipt</mat-icon>Order summary</div>
        <dl class="kv"><dt>Subtotal</dt><dd class="right">{{ order()?.subtotal ?? baseSum() | inr }}</dd><dt>Taxes</dt><dd class="right">{{ order()?.tax_total ?? taxSum() | inr }}</dd><dt>Convenience fees</dt><dd class="right">{{ order()?.fees_total ?? feeSum() | inr }}</dd>
          <dt>Discount</dt><dd class="right disc">− {{ (order()?.discount_total ?? preview()?.discount_total ?? 0) | inr }}</dd></dl>
        <div class="total"><span>Total payable</span><b>{{ payable() | inr }}</b></div>
        @if (phase() === 'review') { <button mat-flat-button class="full" (click)="createOrder()" [disabled]="busy() || holdExpired()">@if (busy()) { Processing… } @else { Proceed to payment }<mat-icon iconPositionEnd>lock</mat-icon></button>
          <button mat-button class="full mt" (click)="discard()" [disabled]="busy()">Release holds &amp; cancel</button> }
        @if (order(); as o) { <div class="small muted mt">Order <b class="mono">{{ o.order_number }}</b> · <app-status [value]="o.payment_status" /></div> }
        <div class="small muted mt">Prices, taxes, fees and discounts are computed by the platform.</div>
      </aside>
    </div>}
  </div>`,
  styles: `.steps{display:flex;align-items:center;gap:6px;margin-bottom:12px;color:#64748b}.steps .on{color:#1d4ed8;font-weight:700}.layout{display:grid;grid-template-columns:1fr 330px;gap:14px;align-items:start}@media(max-width:960px){.layout{grid-template-columns:1fr}}.sum{position:sticky;top:64px}.total{display:flex;justify-content:space-between;font-size:17px;padding:10px 0;border-top:2px solid #0f1b33;margin-top:8px}.total b{color:#1d4ed8}.disc{color:#15803d}.ok{color:#15803d;display:inline-flex;gap:4px;align-items:center}.bad{color:#b91c1c;display:inline-flex;gap:4px;align-items:center}.cp{display:block;background:#f1f6ff;border:1px dashed #94b4ee;border-radius:4px;padding:5px 10px;margin:5px 0;cursor:pointer;text-align:left;width:100%}.amount{font-size:15px;margin:14px 0}.amount b{font-size:22px;color:#1d4ed8}.pay{border-color:#1d4ed8}`,
})
export class Checkout {
  bookings0 = input<string>(undefined, { alias: 'bookings' }); order0 = input<string>(undefined, { alias: 'order' });
  private api = inject(Api); private router = inject(Router); private notify = inject(Notify);
  loading = signal(true); busy = signal(false); error = signal(''); holdExpired = signal(false);
  bookings = signal<any[]>([]); order = signal<any>(null); init = signal<any>(null); preview = signal<any>(null); coupons = signal<any[]>([]);
  phase = signal<'review' | 'pay' | 'failed'>('review'); failMsg = signal('');
  code = ''; method: string | null = 'UPI';
  baseSum = computed(() => this.bookings().reduce((a, b) => a + b.base_amount, 0)); taxSum = computed(() => this.bookings().reduce((a, b) => a + b.tax_amount, 0)); feeSum = computed(() => this.bookings().reduce((a, b) => a + b.fee_amount, 0));
  payable = computed(() => this.order()?.total_amount ?? this.preview()?.payable ?? this.bookings().reduce((a, b) => a + b.total_amount, 0));
  constructor() {
    effect(() => {
      const ids = this.bookings0(); const oid = this.order0();
      this.loading.set(true);
      if (oid) this.api.get(`/orders/${oid}`).subscribe({ next: (o) => { this.order.set(o); this.loadBookings(o.items.map((i: any) => i.booking_id), () => this.startPayment(o)); }, error: (e) => this.fail(e) });
      else if (ids) this.loadBookings(ids.split(',').map(Number), () => {});
      else this.loading.set(false);
    });
    this.api.get('/coupons').subscribe({ next: (c) => this.coupons.set(c.slice(0, 4)), error: () => {} });
  }
  private loadBookings(ids: number[], then: () => void): void {
    forkJoin(ids.map((id) => this.api.get(`/bookings/${id}`))).subscribe({ next: (bs) => { this.bookings.set(bs); this.loading.set(false); then(); }, error: (e) => this.fail(e) });
  }
  private fail(e: unknown): void { this.error.set(toApiError(e).message); this.loading.set(false); this.busy.set(false); }
  icon(c: string): string { return { TRAIN: 'train', BUS: 'directions_bus', FLIGHT: 'flight', HOTEL: 'hotel' }[c] ?? 'confirmation_number'; }
  secs(iso: string): number { return Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 1000)); }

  applyCoupon(): void {
    const code = this.code.trim().toUpperCase(); if (!code) return;
    this.busy.set(true);
    this.api.post('/coupons/validate', { code, booking_ids: this.bookings().map((b) => b.id) }).subscribe({ next: (p) => { this.preview.set(p); this.busy.set(false); }, error: (e) => { this.fail(e); } });
  }
  createOrder(): void {
    this.busy.set(true); this.error.set('');
    const coupon = this.preview()?.valid ? this.preview().code : null;
    this.api.post('/orders', { booking_ids: this.bookings().map((b) => b.id), coupon_code: coupon, idempotency_key: `ord-${this.bookings().map((b) => b.id).join('-')}` }).subscribe({
      next: (o) => { this.order.set(o); this.startPayment(o); }, error: (e) => this.fail(e) });
  }
  private startPayment(o: any): void {
    if (['PAID'].includes(o.payment_status)) { this.router.navigate(['/confirmation', o.id]); return; }
    this.busy.set(true);
    this.api.post('/payments/initiate', { order_id: o.id, method: this.method, idempotency_key: `pay-${o.id}` }).subscribe({ next: (i) => { this.init.set(i); this.phase.set('pay'); this.busy.set(false); }, error: (e) => this.fail(e) });
  }
  complete(outcome: 'success' | 'failure'): void {
    const i = this.init(); this.busy.set(true); this.error.set('');
    this.api.post(`/payments/${i.payment.id}/mock-gateway`, { outcome }).subscribe({
      next: (g) => {
        if (outcome === 'failure') { this.failMsg.set(g.message ?? 'The simulated gateway declined the payment.'); this.phase.set('failed'); this.busy.set(false); return; }
        this.api.post('/payments/verify', { payment_id: i.payment.id, provider_payment_id: g.provider_payment_id, signature: g.signature }).subscribe({
          next: () => this.router.navigate(['/confirmation', this.order().id]), error: (e) => this.fail(e) });
      }, error: (e) => this.fail(e) });
  }
  discard(): void {
    const o = this.order();
    const rel = o ? this.api.post(`/orders/${o.id}/discard`) : forkJoin(this.bookings().map((b) => this.api.get(`/bookings/${b.id}`)));
    this.busy.set(true);
    if (o) rel.subscribe({ next: () => this.router.navigate(['/dashboard']), error: (e) => this.fail(e) });
    else this.api.get('/reservations', { active_only: true }).subscribe((rs) => { forkJoin(rs.map((r: any) => this.api.delete(`/reservations/${r.id}`))).subscribe({ next: () => { this.notify.ok('Holds released'); this.router.navigate(['/dashboard']); }, error: (e) => this.fail(e) }); if (!rs.length) this.router.navigate(['/dashboard']); });
  }
}

@Component({
  imports: [MatButtonModule, MatIconModule, RouterLink, InrPipe, DtPipe, PageHeader, StatusChip, MatProgressSpinnerModule],
  template: `<div class="page">
    @if (order(); as o) {
      <app-page-header [title]="o.payment_status === 'PAID' ? 'Booking confirmed' : 'Order ' + o.order_number" icon="task_alt" [subtitle]="'Order ' + o.order_number + ' · paid ' + (o.paid_at | dt)">
        <button mat-stroked-button (click)="invoice()"><mat-icon>description</mat-icon>Invoice (PDF)</button></app-page-header>
      @if (o.payment_status === 'PAID') { <div class="banner ok"><mat-icon>check_circle</mat-icon><div><b>Payment received: {{ o.total_amount | inr }}.</b> Your tickets are ready and a confirmation was sent to your notifications.</div></div> }
      @if (o.payment_simulated) { <div class="banner sim"><mat-icon>science</mat-icon><div><b>Simulated payment.</b> No real money was charged. This booking uses simulated inventory and is not valid for real travel.</div></div> }
      @for (b of bookings(); track b.id) {
        <div class="card"><div class="row between center"><div class="card-title"><mat-icon>confirmation_number</mat-icon>{{ b.summary }}</div><app-status [value]="b.status" /></div>
          <div class="row small"><span>Reference <b class="mono">{{ b.booking_ref }}</b></span><span>Travel {{ b.travel_start | dt }}</span><span>Total <b>{{ b.total_amount | inr }}</b></span></div>
          <div class="mt">@for (p of b.passengers; track p.id) { <span class="tag">{{ p.full_name }}{{ p.seat_label ? ' · ' + p.seat_label : '' }}{{ p.ticket_number ? ' · ' + p.ticket_number : '' }}</span> }</div>
          <div class="row mt"><button mat-flat-button (click)="ticket(b)" [disabled]="!b.ticket_available"><mat-icon>download</mat-icon>Download ticket (PDF)</button><a mat-stroked-button [routerLink]="['/bookings', b.id]">Booking details</a></div></div>
      }
      <div class="row"><a mat-button routerLink="/bookings">My bookings</a><a mat-button routerLink="/dashboard">Dashboard</a></div>
    } @else { <mat-spinner diameter="28" /> }
  </div>`,
})
export class Confirmation {
  orderId = input.required<string>();
  private api = inject(Api); private files = inject(Files);
  order = signal<any>(null); bookings = signal<any[]>([]);
  constructor() { effect(() => this.api.get(`/orders/${this.orderId()}`).subscribe((o) => { this.order.set(o); forkJoin(o.items.map((i: any) => this.api.get(`/bookings/${i.booking_id}`))).subscribe((b: any) => this.bookings.set(b)); })); }
  ticket(b: any): void { this.files.download(`/bookings/${b.id}/ticket`, `ticket-${b.booking_ref}.pdf`); }
  invoice(): void { this.files.download(`/orders/${this.order().id}/invoice`, `invoice-${this.order().order_number}.pdf`); }
}
