import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { toApiError } from '../../core/interceptors';
import { Notify } from '../../core/notify';
import { Col, Confirm, DtPipe, Empty, Files, Grid, InrPipe, PageHeader, StatusChip, TitlePipe } from '../../shared/ui';

const CAT_ICON: Record<string, string> = { TRAIN: 'train', BUS: 'directions_bus', FLIGHT: 'flight', HOTEL: 'hotel' };

@Component({
  selector: 'app-bookings',
  imports: [FormsModule, MatButtonModule, MatButtonToggleModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSelectModule, RouterLink, Grid, PageHeader],
  template: `<div class="page">
    <app-page-header [title]="scope0() === 'history' ? 'Travel history' : 'My bookings'" icon="confirmation_number" subtitle="Track, download and manage every booking.">
      <a mat-flat-button routerLink="/dashboard"><mat-icon>add</mat-icon>New booking</a></app-page-header>
    <div class="card filters">
      @if (scope0() !== 'history') { <mat-button-toggle-group [(ngModel)]="scope" (ngModelChange)="reset()" aria-label="Scope"><mat-button-toggle value="">All</mat-button-toggle><mat-button-toggle value="upcoming">Upcoming</mat-button-toggle><mat-button-toggle value="history">Completed</mat-button-toggle><mat-button-toggle value="cancelled">Cancelled</mat-button-toggle></mat-button-toggle-group> }
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Category</mat-label><mat-select [(ngModel)]="category" (ngModelChange)="reset()"><mat-option value="">All</mat-option><mat-option value="TRAIN">Train</mat-option><mat-option value="BUS">Bus</mat-option><mat-option value="FLIGHT">Flight</mat-option><mat-option value="HOTEL">Hotel</mat-option></mat-select></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Status</mat-label><mat-select [(ngModel)]="status" (ngModelChange)="reset()"><mat-option value="">Any</mat-option>@for (s of statuses; track s) {<mat-option [value]="s">{{ s }}</mat-option>}</mat-select></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Reference / route</mat-label><input matInput [(ngModel)]="q" (keyup.enter)="reset()"></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>From</mat-label><input matInput type="date" [(ngModel)]="from" (ngModelChange)="reset()"></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>To</mat-label><input matInput type="date" [(ngModel)]="to" (ngModelChange)="reset()"></mat-form-field>
      <button mat-stroked-button (click)="reset()"><mat-icon>search</mat-icon>Apply</button></div>
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <app-grid [columns]="cols" [rows]="rows()" [total]="total()" [pageIndex]="page() - 1" [pageSize]="size" [loading]="loading()" rowClickable emptyText="No bookings match your filters." (pageChange)="onPage($event)" (rowClick)="open($event)">
      <ng-template #actions let-r><a mat-button [routerLink]="['/bookings', r.id]">View</a>@if (r.can_cancel) { <a mat-button color="warn" [routerLink]="['/bookings', r.id, 'cancel']">Cancel</a> }</ng-template>
    </app-grid></div>`,
  styles: `.filters{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.filters mat-form-field{width:160px}`,
})
export class Bookings {
  scope0 = input<string>(undefined, { alias: 'scope' }); qIn = input<string>(undefined, { alias: 'q' });
  private api = inject(Api); private router = inject(Router);
  statuses = ['PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED', 'PARTIALLY_CANCELLED', 'EXPIRED', 'FAILED', 'COMPLETED'];
  scope = ''; category = ''; status = ''; q = ''; from = ''; to = ''; size = 15;
  page = signal(1); rows = signal<any[]>([]); total = signal(0); loading = signal(false); error = signal('');
  cols: Col[] = [{ key: 'booking_ref', label: 'Reference', cls: 'mono' }, { key: 'category', label: 'Type', get: (r) => r.category }, { key: 'summary', label: 'Trip / stay' }, { key: 'travel_start', label: 'Travel date', type: 'date' }, { key: 'passenger_count', label: 'Pax', type: 'num' }, { key: 'total_amount', label: 'Amount', type: 'money' }, { key: 'status', label: 'Status', type: 'chip' }];
  constructor() {
    effect(() => { this.q = this.qIn() ?? ''; if (this.scope0() === 'history') this.scope = 'history'; this.page.set(1); this.load(); });
  }
  reset(): void { this.page.set(1); this.load(); }
  onPage(e: PageEvent): void { this.page.set(e.pageIndex + 1); this.size = e.pageSize; this.load(); }
  open(r: any): void { this.router.navigate(['/bookings', r.id]); }
  load(): void {
    this.loading.set(true); this.error.set('');
    this.api.get('/bookings', { category: this.category, status: this.status, scope: this.scope, q: this.q, date_from: this.from, date_to: this.to, page: this.page(), page_size: this.size }).subscribe({
      next: (p) => { this.rows.set(p.items); this.total.set(p.total); this.loading.set(false); }, error: (e) => { this.error.set(toApiError(e).message); this.loading.set(false); } });
  }
}

@Component({ imports: [Bookings], template: `<app-bookings scope="history" />` })
export class TravelHistory {}

@Component({
  imports: [FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, RouterLink, InrPipe, DtPipe, PageHeader, StatusChip, TitlePipe, Empty],
  template: `<div class="page">
    @if (b(); as bk) {
      <app-page-header [title]="bk.summary" icon="{{ icon(bk.category) }}" [subtitle]="'Reference ' + bk.booking_ref + (bk.order_number ? ' · Order ' + bk.order_number : '')">
        <app-status [value]="bk.status" />
        @if (bk.ticket_available) { <button mat-flat-button (click)="ticket()"><mat-icon>download</mat-icon>Ticket (PDF)</button> }
        @if (bk.status === 'PENDING_PAYMENT') { <a mat-flat-button [routerLink]="['/checkout']" [queryParams]="{ bookings: bk.id }"><mat-icon>payments</mat-icon>Pay now</a> }
        @if (bk.can_cancel) { <a mat-stroked-button color="warn" [routerLink]="['/bookings', bk.id, 'cancel']"><mat-icon>event_busy</mat-icon>Cancel</a> }</app-page-header>
      @if (bk.simulated_payment || bk.inventory_source) { <div class="banner sim"><mat-icon>science</mat-icon>Simulated booking: inventory and payment are demonstration data. This is not valid for real travel.</div> }
      @if (error()) { <div class="banner err">{{ error() }}</div> }
      <div class="row">
        <div class="card grow"><div class="card-title"><mat-icon>info</mat-icon>Booking</div>
          <dl class="kv"><dt>Category</dt><dd>{{ bk.category | title }}</dd><dt>Travel</dt><dd>{{ bk.travel_start | dt }}{{ bk.travel_end ? ' → ' + (bk.travel_end | dt) : '' }}</dd><dt>Booked on</dt><dd>{{ bk.created_at | dt }}</dd>
            <dt>Contact</dt><dd>{{ bk.contact_name }} · {{ bk.contact_email }} · {{ bk.contact_phone }}</dd>
            @for (d of detailRows(); track d[0]) { <dt>{{ d[0] }}</dt><dd>{{ d[1] }}</dd> }</dl></div>
        <div class="card grow"><div class="card-title"><mat-icon>receipt</mat-icon>Charges</div>
          <dl class="kv"><dt>Base</dt><dd class="right">{{ bk.base_amount | inr }}</dd><dt>Taxes</dt><dd class="right">{{ bk.tax_amount | inr }}</dd><dt>Fees</dt><dd class="right">{{ bk.fee_amount | inr }}</dd><dt><b>Total</b></dt><dd class="right"><b>{{ bk.total_amount | inr }}</b></dd>
            @if (bk.refunded_amount) { <dt>Refunded</dt><dd class="right">{{ bk.refunded_amount | inr }}</dd> }</dl></div></div>
      <div class="card"><div class="card-title"><mat-icon>groups</mat-icon>{{ bk.category === 'HOTEL' ? 'Guests' : 'Passengers' }}</div>
        <div class="table-wrap"><table class="rt"><thead><tr><th>Name</th><th>Age / type</th><th>Gender</th>@if (bk.category !== 'HOTEL') {<th>Seat</th>}@if (bk.category === 'HOTEL') {<th>Room</th>}<th>Extras</th><th class="r">Paid</th><th>Status</th></tr></thead><tbody>
          @for (p of bk.passengers; track p.id) { <tr><td>{{ p.full_name }}@if (p.is_primary) {<span class="tag">Primary</span>}<div class="small muted mono">{{ p.ticket_number }}</div></td><td>{{ p.age }} · {{ p.passenger_type | title }}</td><td>{{ p.gender }}</td>
            @if (bk.category !== 'HOTEL') {<td>{{ p.seat_label || '—' }}</td>}@if (bk.category === 'HOTEL') {<td>{{ p.room_index ?? '—' }}</td>}
            <td class="small">{{ p.preference }} {{ p.meal_preference && p.meal_preference !== 'NONE' ? p.meal_preference : '' }} {{ p.extra_baggage_kg ? p.extra_baggage_kg + ' kg bag' : '' }}</td><td class="r">{{ p.paid_amount | inr }}</td><td><app-status [value]="p.status" /></td></tr> }</tbody></table></div></div>
      @if (bk.category === 'HOTEL' && canCheck() && bk.status === 'CONFIRMED') { <div class="card"><div class="card-title"><mat-icon>badge</mat-icon>Front desk</div><div class="row"><button mat-flat-button (click)="front('check-in')"><mat-icon>login</mat-icon>Check in guest</button><button mat-stroked-button (click)="front('check-out')"><mat-icon>logout</mat-icon>Check out guest</button></div></div> }
      @if (bk.can_review) { <div class="card"><div class="card-title"><mat-icon>rate_review</mat-icon>Rate your experience</div>
        <div class="row center"><mat-form-field appearance="outline" style="width:120px"><mat-label>Rating</mat-label><mat-select [(ngModel)]="rv.rating">@for (n of [5,4,3,2,1]; track n) {<mat-option [value]="n">{{ n }} ★</mat-option>}</mat-select></mat-form-field>
          <mat-form-field appearance="outline" class="grow"><mat-label>Title</mat-label><input matInput maxlength="120" [(ngModel)]="rv.title"></mat-form-field></div>
        <mat-form-field appearance="outline" class="full"><mat-label>Comment</mat-label><textarea matInput rows="2" maxlength="1000" [(ngModel)]="rv.comment"></textarea></mat-form-field>
        <button mat-flat-button (click)="review()" [disabled]="!rv.rating">Submit review</button></div> }
      <div class="card"><div class="card-title"><mat-icon>history</mat-icon>Status history</div>
        @for (h of hist(); track $index) { <div class="small"><b>{{ h.created_at | dt }}</b> · {{ h.from_status || 'NEW' }} → <b>{{ h.to_status }}</b> <span class="muted">{{ h.reason }}</span></div> } @empty { <app-empty text="No history yet." icon="history" /> }</div>
    } @else if (error()) { <div class="banner err">{{ error() }}</div> }</div>`,
  styles: `.rt{width:100%;border-collapse:collapse}.rt th{background:#f4f7fb;text-align:left;padding:7px 10px;font-size:12px}.rt td{padding:8px 10px;border-top:1px solid #edf1f6}.r{text-align:right!important}`,
})
export class BookingDetail {
  id = input.required<string>();
  private api = inject(Api); private files = inject(Files); private notify = inject(Notify); private auth = inject(Auth);
  b = signal<any>(null); hist = signal<any[]>([]); error = signal(''); rv = { rating: 5, title: '', comment: '' };
  canCheck = computed(() => this.auth.can('hotel:checkin'));
  icon = (c: string) => CAT_ICON[c] ?? 'confirmation_number';
  detailRows = computed(() => Object.entries(this.b()?.details ?? {}).filter(([, v]) => v !== null && typeof v !== 'object').map(([k, v]) => [k.replace(/_/g, ' '), String(v)]));
  constructor() { effect(() => this.load()); }
  load(): void {
    this.api.get(`/bookings/${this.id()}`).subscribe({ next: (b) => this.b.set(b), error: (e) => this.error.set(toApiError(e).message) });
    this.api.get(`/bookings/${this.id()}/history`).subscribe((h) => this.hist.set(h));
  }
  ticket(): void { this.files.download(`/bookings/${this.id()}/ticket`, `ticket-${this.b().booking_ref}.pdf`); }
  front(a: string): void { this.api.post(`/hotels/bookings/${this.id()}/${a}`).subscribe({ next: () => { this.notify.ok(a === 'check-in' ? 'Guest checked in' : 'Guest checked out'); this.load(); }, error: (e) => this.error.set(this.notify.error(e)) }); }
  review(): void { this.api.post('/reviews', { booking_id: +this.id(), rating: this.rv.rating, title: this.rv.title || null, comment: this.rv.comment || null }).subscribe({ next: () => { this.notify.ok('Thanks for your review'); this.load(); }, error: (e) => this.notify.error(e) }); }
}

@Component({
  imports: [FormsModule, MatButtonModule, MatCheckboxModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, RouterLink, InrPipe, PageHeader],
  template: `<div class="page">
    <app-page-header title="Cancel booking" icon="event_busy" [subtitle]="b()?.summary ?? ''"><a mat-stroked-button [routerLink]="['/bookings', id()]">Back to booking</a></app-page-header>
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    @if (done(); as d) {
      <div class="card"><div class="banner ok"><mat-icon>check_circle</mat-icon><div><b>Cancellation {{ d.cancellation_ref }} recorded.</b> Refund of {{ d.refund_amount | inr }} {{ d.refund_status ? '(' + d.refund_status + ')' : '' }}. Refunds from the simulated gateway start as PROCESSING and complete after provider confirmation.</div></div>
        <div class="row mt"><a mat-flat-button routerLink="/refunds">View refunds</a><a mat-stroked-button routerLink="/bookings">My bookings</a></div></div>
    } @else if (b(); as bk) {
      <div class="card"><div class="card-title"><mat-icon>checklist</mat-icon>What do you want to cancel?</div>
        @if (bk.category === 'HOTEL') {
          <mat-form-field appearance="outline" style="width:220px"><mat-label>Rooms to cancel</mat-label><mat-select [(ngModel)]="rooms" (ngModelChange)="quote()"><mat-option [value]="0">Entire booking</mat-option>@for (n of roomOpts(); track n) {<mat-option [value]="n">{{ n }} room(s)</mat-option>}</mat-select></mat-form-field>
        } @else {
          @for (p of active(); track p.id) { <div><mat-checkbox [checked]="sel().includes(p.id)" (change)="toggle(p.id, $event.checked)">{{ p.full_name }} · {{ p.seat_label || p.passenger_type }} · {{ p.paid_amount | inr }}</mat-checkbox></div> }
          <div class="small muted mt">Select none to cancel the entire booking.</div>
        }</div>
      @if (q(); as qt) {
        <div class="card"><div class="card-title"><mat-icon>calculate</mat-icon>Refund quote @if (qt.policy_name) { <span class="tag">{{ qt.policy_name }}</span> }</div>
          @if (!qt.eligible) { <div class="banner err">{{ qt.reason_not_eligible || 'This booking cannot be cancelled.' }}</div> }
          @else {
            <div class="table-wrap"><table class="rt"><thead><tr><th>Item</th><th class="r">Paid</th><th class="r">Non-refundable fee</th><th class="r">Charge</th><th class="r">Refund</th><th>Rule</th></tr></thead><tbody>
              @for (u of qt.units; track $index) { <tr><td>{{ u.label }}</td><td class="r">{{ u.paid | inr }}</td><td class="r">{{ u.non_refundable_fee | inr }}</td><td class="r">{{ u.charge | inr }}</td><td class="r">{{ u.refund | inr }}</td><td class="small">{{ u.rule }}</td></tr> }</tbody></table></div>
            <dl class="kv mt"><dt>Gross</dt><dd class="right">{{ qt.gross_amount | inr }}</dd><dt>Cancellation charges</dt><dd class="right">{{ qt.charge_amount | inr }}</dd><dt><b>Refund</b></dt><dd class="right"><b>{{ qt.refund_amount | inr }}</b></dd></dl>
            @if (qt.refund_simulated) { <div class="banner sim"><mat-icon>science</mat-icon>This refund is simulated; no real money will be returned.</div> }
            @if (qt.note) { <div class="small muted">{{ qt.note }}</div> }
            <mat-form-field appearance="outline" class="full mt"><mat-label>Reason (optional)</mat-label><input matInput maxlength="300" [(ngModel)]="reason"></mat-form-field>
            <button mat-flat-button color="warn" (click)="confirm()" [disabled]="busy()"><mat-icon>event_busy</mat-icon>Confirm cancellation</button> }</div>
      } @else if (loadingQ()) { <div class="muted">Calculating refund…</div> }
    }</div>`,
  styles: `.rt{width:100%;border-collapse:collapse}.rt th{background:#f4f7fb;text-align:left;padding:7px 10px;font-size:12px}.rt td{padding:8px 10px;border-top:1px solid #edf1f6}.r{text-align:right!important}`,
})
export class CancelBooking {
  id = input.required<string>();
  private api = inject(Api); private ask = inject(Confirm); private notify = inject(Notify);
  b = signal<any>(null); q = signal<any>(null); sel = signal<number[]>([]); rooms = 0; reason = ''; busy = signal(false); error = signal(''); done = signal<any>(null); loadingQ = signal(false);
  active = computed(() => (this.b()?.passengers ?? []).filter((p: any) => !['CANCELLED', 'REFUNDED'].includes(p.status)));
  roomOpts = computed(() => { const n = new Set((this.b()?.passengers ?? []).filter((p: any) => !['CANCELLED'].includes(p.status)).map((p: any) => p.room_index ?? 0)).size; return Array.from({ length: Math.max(0, n - 1) }, (_, i) => i + 1); });
  constructor() { effect(() => this.api.get(`/bookings/${this.id()}`).subscribe({ next: (b) => { this.b.set(b); this.quote(); }, error: (e) => this.error.set(toApiError(e).message) })); }
  toggle(id: number, on: boolean): void { this.sel.set(on ? [...this.sel(), id] : this.sel().filter((x) => x !== id)); this.quote(); }
  private body(): any { const body: any = { booking_id: +this.id() }; if (this.b()?.category === 'HOTEL') { if (this.rooms) body.rooms_to_cancel = this.rooms; } else if (this.sel().length && this.sel().length < this.active().length) body.passenger_ids = this.sel(); return body; }
  quote(): void {
    this.loadingQ.set(true); this.error.set('');
    this.api.get('/cancellations/quote', this.body()).subscribe({ next: (q) => { this.q.set(q); this.loadingQ.set(false); }, error: (e) => { this.error.set(toApiError(e).message); this.q.set(null); this.loadingQ.set(false); } });
  }
  async confirm(): Promise<void> {
    const q = this.q(); if (!(await this.ask.ask('Confirm cancellation', `You will be refunded ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(q.refund_amount)} after charges. This cannot be undone.`, 'Cancel booking'))) return;
    this.busy.set(true);
    this.api.post('/cancellations', { ...this.body(), reason: this.reason || null }).subscribe({ next: (c) => { this.done.set(c); this.busy.set(false); }, error: (e) => { this.error.set(this.notify.error(e)); this.busy.set(false); } });
  }
}
