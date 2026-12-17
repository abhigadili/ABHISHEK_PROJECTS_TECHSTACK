import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { toApiError } from '../../core/interceptors';
import { Notify } from '../../core/notify';
import { NAME_RE, PHONE_RE } from '../../shared/booking-kit';
import { Col, Confirm, DtPipe, Empty, Grid, InrPipe, PageHeader, StatusChip, TitlePipe } from '../../shared/ui';

@Component({
  imports: [MatButtonModule, MatIconModule, MatTabsModule, DtPipe, PageHeader, Empty, Grid],
  template: `<div class="page"><app-page-header title="Offers &amp; coupons" icon="local_offer" subtitle="Promotions currently available and your coupon usage." />
    <div class="grid-3">@for (o of offers(); track o.id) { <div class="card offer" [style.border-top-color]="o.banner_color"><b>{{ o.title }}</b><div class="muted small">{{ o.subtitle }}</div><p class="small">{{ o.description }}</p>
      @if (o.coupon_code) { <button class="code" (click)="copy(o.coupon_code)" title="Copy code"><mat-icon>content_copy</mat-icon>{{ o.coupon_code }}</button> }<div class="muted small">{{ o.category || 'All categories' }} · valid till {{ o.valid_to | dt:'d' }}</div></div> } @empty { <div class="card"><app-empty text="No offers right now." icon="local_offer" /></div> }</div>
    <mat-tab-group animationDuration="0ms"><mat-tab label="Available coupons"><div class="card"><app-grid [columns]="cCols" [rows]="coupons()" emptyText="No coupons available." /></div></mat-tab>
      <mat-tab label="Coupon history"><div class="card"><app-grid [columns]="hCols" [rows]="hist()" emptyText="You have not used any coupons yet." /></div></mat-tab></mat-tab-group></div>`,
  styles: `.offer{border-top:4px solid #1d4ed8}.code{display:inline-flex;gap:4px;align-items:center;background:#eef4ff;border:1px dashed #1d4ed8;border-radius:4px;padding:3px 10px;font-family:monospace;cursor:pointer;margin:4px 0}.code mat-icon{font-size:14px;width:14px;height:14px}`,
})
export class Offers {
  private api = inject(Api); private notify = inject(Notify);
  offers = signal<any[]>([]); coupons = signal<any[]>([]); hist = signal<any[]>([]);
  cCols: Col[] = [{ key: 'code', label: 'Code', cls: 'mono' }, { key: 'description', label: 'Description' }, { key: 'discount', label: 'Discount', get: (c) => (c.discount_type === 'PERCENT' ? `${c.discount_value}%${c.max_discount ? ' up to ₹' + c.max_discount : ''}` : `₹${c.discount_value}`) }, { key: 'min_booking_amount', label: 'Min booking', type: 'money' }, { key: 'category', label: 'Applies to', get: (c) => c.category ?? 'All' }, { key: 'valid_to', label: 'Valid till', type: 'date' }];
  hCols: Col[] = [{ key: 'created_at', label: 'Date', type: 'date' }, { key: 'code', label: 'Code', cls: 'mono' }, { key: 'discount_amount', label: 'Saved', type: 'money' }, { key: 'status', label: 'Status', type: 'chip' }];
  constructor() { this.api.get('/offers').subscribe((o) => this.offers.set(o)); this.api.get('/coupons').subscribe((o) => this.coupons.set(o)); this.api.get('/coupons/history').subscribe((p) => this.hist.set(p.items)); }
  copy(c: string): void { navigator.clipboard?.writeText(c).then(() => this.notify.ok(`Copied ${c}. Paste it at checkout.`)); }
}

@Component({
  imports: [MatButtonModule, MatIconModule, MatButtonToggleModule, FormsModule, DtPipe, PageHeader, Empty, TitlePipe],
  template: `<div class="page"><app-page-header title="Wishlist" icon="favorite" subtitle="Saved hotels, routes and destinations." />
    <div class="card"><mat-button-toggle-group [(ngModel)]="type" (ngModelChange)="load()" aria-label="Type"><mat-button-toggle value="">All</mat-button-toggle><mat-button-toggle value="HOTEL">Hotels</mat-button-toggle><mat-button-toggle value="ROUTE">Routes</mat-button-toggle><mat-button-toggle value="AIRLINE">Airlines</mat-button-toggle><mat-button-toggle value="BUS_OPERATOR">Bus operators</mat-button-toggle><mat-button-toggle value="DESTINATION">Destinations</mat-button-toggle></mat-button-toggle-group></div>
    <div class="grid-3">@for (w of items(); track w.id) { <div class="card"><div class="row between"><span class="tag">{{ w.item_type.replace('_', ' ') | title }}</span><button mat-icon-button (click)="remove(w)" aria-label="Remove"><mat-icon>delete</mat-icon></button></div>
      <b>{{ w.label }}</b><div class="muted small">Saved {{ w.created_at | dt:'d' }}</div><div class="mt"><button mat-stroked-button (click)="open(w)">Open</button></div></div> } @empty { <div class="card"><app-empty text="Nothing saved yet. Use the heart on hotels or Save route on search results." icon="favorite_border" /></div> }</div></div>`,
})
export class Wishlist {
  private api = inject(Api); private router = inject(Router); private notify = inject(Notify);
  type = ''; items = signal<any[]>([]);
  constructor() { this.load(); }
  load(): void { this.api.get('/users/me/wishlist', { item_type: this.type }).subscribe((i) => this.items.set(i)); }
  remove(w: any): void { this.api.delete(`/users/me/wishlist/${w.id}`).subscribe({ next: () => { this.notify.ok('Removed'); this.load(); }, error: (e) => this.notify.error(e) }); }
  open(w: any): void {
    const m = w.meta ?? {};
    if (w.item_type === 'HOTEL') this.router.navigate(['/hotels', m.hotel_id ?? w.ref_key]);
    else if (w.item_type === 'ROUTE' && m.category === 'TRAIN') this.router.navigate(['/trains']);
    else if (w.item_type === 'ROUTE' && m.category) this.router.navigate(['/' + m.category.toLowerCase() + 's']);
    else this.router.navigate(['/dashboard']);
  }
}

@Component({
  imports: [MatButtonModule, MatIconModule, MatButtonToggleModule, FormsModule, DtPipe, PageHeader, Empty],
  template: `<div class="page"><app-page-header title="Notifications" icon="notifications" subtitle="Booking, payment and refund updates."><button mat-stroked-button (click)="readAll()"><mat-icon>done_all</mat-icon>Mark all read</button></app-page-header>
    <div class="card"><mat-button-toggle-group [(ngModel)]="unread" (ngModelChange)="reset()"><mat-button-toggle [value]="false">All</mat-button-toggle><mat-button-toggle [value]="true">Unread</mat-button-toggle></mat-button-toggle-group></div>
    @for (n of items(); track n.id) { <div class="card nt" [class.unread]="!n.is_read"><mat-icon>{{ icon(n.type) }}</mat-icon><div class="grow"><b>{{ n.title }}</b><div>{{ n.message }}</div><div class="muted small">{{ n.created_at | dt }}</div></div>
      @if (!n.is_read) { <button mat-button (click)="read(n)">Mark read</button> }<button mat-icon-button (click)="remove(n)" aria-label="Delete"><mat-icon>delete</mat-icon></button></div> } @empty { <div class="card"><app-empty text="You're all caught up." icon="notifications_none" /></div> }
    @if (items().length < total()) { <button mat-stroked-button (click)="more()">Load more</button> }</div>`,
  styles: `.nt{display:flex;gap:12px;align-items:flex-start}.unread{border-left:4px solid #1d4ed8;background:#f5f9ff}`,
})
export class Notifications {
  private api = inject(Api); private notify = inject(Notify);
  unread = false; items = signal<any[]>([]); total = signal(0); page = 1;
  icon = (t: string) => (t.includes('PAYMENT') ? 'payments' : t.includes('REFUND') ? 'currency_rupee' : t.includes('CANCEL') ? 'event_busy' : 'confirmation_number');
  constructor() { this.load(); }
  reset(): void { this.page = 1; this.items.set([]); this.load(); }
  more(): void { this.page++; this.load(); }
  load(): void { this.api.get('/notifications', { unread_only: this.unread || null, page: this.page, page_size: 20 }).subscribe((p) => { this.items.set(this.page === 1 ? p.items : [...this.items(), ...p.items]); this.total.set(p.total); }); }
  read(n: any): void { this.api.post(`/notifications/${n.id}/read`).subscribe(() => { n.is_read = true; this.items.set([...this.items()]); }); }
  readAll(): void { this.api.post('/notifications/read-all').subscribe(() => { this.notify.ok('All marked as read'); this.reset(); }); }
  remove(n: any): void { this.api.delete(`/notifications/${n.id}`).subscribe(() => this.items.set(this.items().filter((x) => x.id !== n.id))); }
}

@Component({
  imports: [FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, DtPipe, PageHeader, Empty, RouterLink],
  template: `<div class="page"><app-page-header title="My reviews" icon="rate_review" subtitle="Reviews you have posted. New reviews are posted from a completed booking." />
    @for (r of items(); track r.id) { <div class="card">
      @if (editing()?.id === r.id) { <div class="row center"><mat-form-field appearance="outline" style="width:110px"><mat-label>Rating</mat-label><mat-select [(ngModel)]="edit.rating">@for (n of [5,4,3,2,1]; track n) {<mat-option [value]="n">{{ n }} ★</mat-option>}</mat-select></mat-form-field><mat-form-field appearance="outline" class="grow"><mat-label>Title</mat-label><input matInput [(ngModel)]="edit.title"></mat-form-field></div>
        <mat-form-field appearance="outline" class="full"><mat-label>Comment</mat-label><textarea matInput rows="2" [(ngModel)]="edit.comment"></textarea></mat-form-field><button mat-flat-button (click)="save(r)">Save</button> <button mat-button (click)="editing.set(null)">Cancel</button>
      } @else { <div class="row between"><div><b>{{ '★'.repeat(r.rating) }}</b> {{ r.title }} <span class="tag">{{ r.target_type }}</span><div>{{ r.comment }}</div><div class="muted small">{{ r.created_at | dt }}</div></div>
        <div><a mat-button [routerLink]="['/bookings', r.booking_id]">Booking</a><button mat-button (click)="begin(r)"><mat-icon>edit</mat-icon>Edit</button><button mat-button color="warn" (click)="remove(r)"><mat-icon>delete</mat-icon>Delete</button></div></div> }</div> } @empty { <div class="card"><app-empty text="You have not reviewed anything yet." icon="rate_review" /></div> }</div>`,
})
export class Reviews {
  private api = inject(Api); private notify = inject(Notify); private ask = inject(Confirm);
  items = signal<any[]>([]); editing = signal<any>(null); edit = { rating: 5, title: '', comment: '' };
  constructor() { this.load(); }
  load(): void { this.api.get('/reviews/mine', { page_size: 50 }).subscribe((p) => this.items.set(p.items)); }
  begin(r: any): void { this.edit = { rating: r.rating, title: r.title ?? '', comment: r.comment ?? '' }; this.editing.set(r); }
  save(r: any): void { this.api.put(`/reviews/${r.id}`, { rating: this.edit.rating, title: this.edit.title || null, comment: this.edit.comment || null }).subscribe({ next: () => { this.editing.set(null); this.notify.ok('Review updated'); this.load(); }, error: (e) => this.notify.error(e) }); }
  async remove(r: any): Promise<void> { if (await this.ask.ask('Delete review', 'This cannot be undone.', 'Delete')) this.api.delete(`/reviews/${r.id}`).subscribe({ next: () => { this.notify.ok('Review deleted'); this.load(); }, error: (e) => this.notify.error(e) }); }
}

@Component({
  imports: [ReactiveFormsModule, FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatTabsModule, PageHeader, Empty, DtPipe, Grid],
  template: `<div class="page"><app-page-header title="Profile &amp; settings" icon="account_circle" subtitle="Personal details, preferences, saved travellers and security." />
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <mat-tab-group animationDuration="0ms" dynamicHeight>
      <mat-tab label="Personal"><div class="row">
        <div class="card" style="min-width:240px;text-align:center"><div class="card-title"><mat-icon>photo_camera</mat-icon>Profile picture</div>
          @if (auth.picture()) { <img [src]="auth.picture()" class="av" alt="Profile picture"> } @else { <div class="av ph">{{ initials() }}</div> }
          <div class="row mt" style="justify-content:center"><label class="upl mat-mdc-outlined-button"><input type="file" accept="image/png,image/jpeg,image/webp" hidden (change)="upload($event)">Upload</label>@if (auth.picture()) { <button mat-button color="warn" (click)="removePic()">Remove</button> }</div><div class="muted small">PNG, JPG or WebP</div></div>
        <form class="card grow" [formGroup]="pf" (ngSubmit)="saveProfile()"><div class="card-title"><mat-icon>badge</mat-icon>Details</div>
          <div class="grid-2"><mat-form-field appearance="outline"><mat-label>Full name</mat-label><input matInput formControlName="full_name"><mat-error>Letters, spaces, dots, hyphens and apostrophes only</mat-error></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Mobile</mat-label><input matInput formControlName="phone"><mat-error>Valid Indian mobile number</mat-error></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Email</mat-label><input matInput [value]="auth.user()?.['email']" disabled></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Date of birth</mat-label><input matInput type="date" formControlName="date_of_birth"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Gender</mat-label><mat-select formControlName="gender"><mat-option [value]="null">—</mat-option><mat-option value="M">Male</mat-option><mat-option value="F">Female</mat-option><mat-option value="O">Other</mat-option></mat-select></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Nationality</mat-label><input matInput formControlName="nationality"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Address</mat-label><input matInput formControlName="address_line"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>City</mat-label><input matInput formControlName="city"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>State</mat-label><input matInput formControlName="state"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Postal code</mat-label><input matInput formControlName="postal_code"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Emergency contact</mat-label><input matInput formControlName="emergency_contact_name"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Emergency phone</mat-label><input matInput formControlName="emergency_contact_phone"><mat-error>Valid mobile number</mat-error></mat-form-field></div>
          <button mat-flat-button [disabled]="pf.invalid || busy()">Save changes</button></form></div></mat-tab>

      <mat-tab label="Preferences"><div class="row">
        <form class="card grow" [formGroup]="tf" (ngSubmit)="saveTravel()"><div class="card-title"><mat-icon>tune</mat-icon>Travel preferences</div>
          <div class="grid-2"><mat-form-field appearance="outline"><mat-label>Train class</mat-label><mat-select formControlName="preferred_class_train"><mat-option [value]="null">No preference</mat-option>@for (c of ['1A','2A','3A','SL','CC','2S']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Berth</mat-label><mat-select formControlName="berth_preference"><mat-option [value]="null">No preference</mat-option>@for (c of ['LOWER','MIDDLE','UPPER','SIDE_LOWER','SIDE_UPPER','WINDOW','AISLE']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Meal</mat-label><mat-select formControlName="meal_preference"><mat-option [value]="null">No preference</mat-option>@for (c of ['VEG','NON_VEG','JAIN','NONE']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Flight cabin</mat-label><mat-select formControlName="preferred_cabin"><mat-option [value]="null">No preference</mat-option>@for (c of ['ECONOMY','PREMIUM_ECONOMY','BUSINESS']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Seat</mat-label><mat-select formControlName="seat_preference"><mat-option [value]="null">No preference</mat-option>@for (c of ['WINDOW','AISLE','MIDDLE']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Home city</mat-label><input matInput formControlName="home_city"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Hotel stars</mat-label><mat-select formControlName="preferred_star_rating"><mat-option [value]="null">Any</mat-option>@for (c of [1,2,3,4,5]; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field></div>
          <button mat-flat-button>Save preferences</button></form>
        <form class="card" [formGroup]="payf" (ngSubmit)="savePay()"><div class="card-title"><mat-icon>payments</mat-icon>Payment preference</div>
          <div class="banner info small">Only a preferred method and a label are stored. Never enter card numbers or UPI PINs.</div>
          <mat-form-field appearance="outline"><mat-label>Preferred method</mat-label><mat-select formControlName="preferred_method"><mat-option [value]="null">None</mat-option>@for (c of ['UPI','CARD','NETBANKING','WALLET']; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Label (e.g. “Personal UPI”)</mat-label><input matInput formControlName="upi_handle_label" maxlength="40"></mat-form-field>
          <button mat-flat-button>Save</button></form></div></mat-tab>

      <mat-tab label="Saved travellers"><div class="card"><div class="card-title"><mat-icon>groups</mat-icon>Saved passengers &amp; travellers</div>
        <form [formGroup]="sf" (ngSubmit)="addPassenger()" class="row center">
          <mat-form-field appearance="outline" class="grow" subscriptSizing="dynamic"><mat-label>Full name</mat-label><input matInput formControlName="full_name"></mat-form-field>
          <mat-form-field appearance="outline" style="width:120px" subscriptSizing="dynamic"><mat-label>DOB</mat-label><input matInput type="date" formControlName="date_of_birth"></mat-form-field>
          <mat-form-field appearance="outline" style="width:100px" subscriptSizing="dynamic"><mat-label>Gender</mat-label><mat-select formControlName="gender"><mat-option value="M">M</mat-option><mat-option value="F">F</mat-option><mat-option value="O">O</mat-option></mat-select></mat-form-field>
          <mat-form-field appearance="outline" style="width:130px" subscriptSizing="dynamic"><mat-label>Relation</mat-label><input matInput formControlName="relation"></mat-form-field>
          <mat-form-field appearance="outline" style="width:120px" subscriptSizing="dynamic"><mat-label>Kind</mat-label><mat-select formControlName="kind"><mat-option value="PASSENGER">Passenger</mat-option><mat-option value="TRAVELLER">Traveller</mat-option></mat-select></mat-form-field>
          <button mat-flat-button [disabled]="sf.invalid">{{ editId() ? 'Update' : 'Add' }}</button>@if (editId()) { <button mat-button type="button" (click)="resetSaved()">Cancel</button> }</form>
        <app-grid [columns]="sCols" [rows]="saved()" emptyText="No saved travellers yet.">
          <ng-template #actions let-r><button mat-icon-button (click)="editPassenger(r)" aria-label="Edit"><mat-icon>edit</mat-icon></button><button mat-icon-button (click)="removePassenger(r)" aria-label="Delete"><mat-icon>delete</mat-icon></button></ng-template></app-grid></div></mat-tab>

      <mat-tab label="Security"><form class="card" style="max-width:460px" [formGroup]="cf" (ngSubmit)="changePassword()"><div class="card-title"><mat-icon>lock</mat-icon>Change password</div>
        <mat-form-field appearance="outline" class="full"><mat-label>Current password</mat-label><input matInput type="password" formControlName="current_password" autocomplete="current-password"></mat-form-field>
        <mat-form-field appearance="outline" class="full"><mat-label>New password</mat-label><input matInput type="password" formControlName="new_password" autocomplete="new-password"><mat-hint>8+ characters with a letter and a digit</mat-hint><mat-error>Use 8+ characters including a letter and a digit</mat-error></mat-form-field>
        <button mat-flat-button class="mt" [disabled]="cf.invalid">Update password</button></form></mat-tab>

      <mat-tab label="Search history"><div class="card"><div class="row between"><div class="card-title"><mat-icon>history</mat-icon>Recent searches</div><button mat-stroked-button (click)="clearHistory()">Clear all</button></div>
        @for (h of hist(); track h.id) { <div class="small"><b>{{ h.category }}</b> · {{ h.label }} <span class="muted">· {{ h.created_at | dt }}</span></div> } @empty { <app-empty text="No search history." icon="history" /> }</div></mat-tab>
    </mat-tab-group></div>`,
  styles: `.av{width:120px;height:120px;border-radius:50%;object-fit:cover;margin:8px auto;display:block}.ph{background:#1d4ed8;color:#fff;font-size:38px;display:flex;align-items:center;justify-content:center}.upl{cursor:pointer;padding:6px 16px;border:1px solid #b8c7e0;border-radius:20px;font-size:13px}`,
})
export class Profile {
  auth = inject(Auth); private api = inject(Api); private fb = inject(FormBuilder); private notify = inject(Notify); private ask = inject(Confirm);
  busy = signal(false); error = signal(''); saved = signal<any[]>([]); hist = signal<any[]>([]); editId = signal<number | null>(null);
  initials = computed(() => String(this.auth.user()?.['full_name'] ?? '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase());
  pf = this.fb.group({ full_name: ['', [Validators.required, Validators.pattern(NAME_RE)]], phone: ['', [Validators.pattern(PHONE_RE)]], date_of_birth: [''], gender: [null as string | null], nationality: [''], address_line: [''], city: [''], state: [''], postal_code: [''], emergency_contact_name: [''], emergency_contact_phone: ['', [Validators.pattern(PHONE_RE)]] });
  tf = this.fb.group({ preferred_class_train: [null as any], berth_preference: [null as any], meal_preference: [null as any], preferred_cabin: [null as any], seat_preference: [null as any], home_city: [''], preferred_star_rating: [null as any] });
  payf = this.fb.group({ preferred_method: [null as any], upi_handle_label: [''] });
  sf = this.fb.nonNullable.group({ kind: ['PASSENGER'], full_name: ['', [Validators.required, Validators.pattern(NAME_RE)]], date_of_birth: [''], gender: ['M'], relation: [''] });
  cf = this.fb.nonNullable.group({ current_password: ['', Validators.required], new_password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]] });
  sCols: Col[] = [{ key: 'full_name', label: 'Name' }, { key: 'kind', label: 'Kind' }, { key: 'gender', label: 'Gender' }, { key: 'date_of_birth', label: 'DOB', type: 'date' }, { key: 'relation', label: 'Relation' }];
  constructor() { this.load(); this.loadSaved(); this.api.get('/users/me/search-history', { limit: 30 }).subscribe((h) => this.hist.set(h)); }
  load(): void {
    this.api.get('/users/me').subscribe({ next: (p) => {
      this.pf.patchValue({ ...p, full_name: p.user.full_name, phone: p.user.phone ?? '' }); this.tf.patchValue(p.travel_preferences ?? {}); this.payf.patchValue(p.payment_preferences ?? {});
    }, error: (e) => this.error.set(toApiError(e).message) });
  }
  private clean(v: any): any { return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x === '' ? null : x])); }
  saveProfile(): void { this.busy.set(true); this.api.put('/users/me', this.clean(this.pf.getRawValue())).subscribe({ next: () => { this.busy.set(false); this.notify.ok('Profile saved'); this.auth.refreshUser(); }, error: (e) => { this.busy.set(false); this.notify.error(e); } }); }
  saveTravel(): void { this.api.put('/users/me/travel-preferences', this.clean(this.tf.getRawValue())).subscribe({ next: () => this.notify.ok('Preferences saved'), error: (e) => this.notify.error(e) }); }
  savePay(): void { this.api.put('/users/me/payment-preferences', this.clean(this.payf.getRawValue())).subscribe({ next: () => this.notify.ok('Payment preference saved'), error: (e) => this.notify.error(e) }); }
  upload(ev: Event): void { const f = (ev.target as HTMLInputElement).files?.[0]; if (!f) return; this.api.upload('/users/me/profile-picture', f).subscribe({ next: () => { this.notify.ok('Picture updated'); this.auth.refreshUser(); }, error: (e) => this.notify.error(e) }); }
  removePic(): void { this.api.delete('/users/me/profile-picture').subscribe({ next: () => { this.notify.ok('Picture removed'); this.auth.refreshUser(); }, error: (e) => this.notify.error(e) }); }
  loadSaved(): void { this.api.get('/users/me/passengers').subscribe((s) => this.saved.set(s)); }
  addPassenger(): void { const body = this.clean(this.sf.getRawValue()); const id = this.editId(); (id ? this.api.put(`/users/me/passengers/${id}`, body) : this.api.post('/users/me/passengers', body)).subscribe({ next: () => { this.notify.ok('Saved'); this.resetSaved(); this.loadSaved(); }, error: (e) => this.notify.error(e) }); }
  editPassenger(r: any): void { this.editId.set(r.id); this.sf.patchValue({ kind: r.kind, full_name: r.full_name, date_of_birth: r.date_of_birth ?? '', gender: r.gender, relation: r.relation ?? '' }); }
  resetSaved(): void { this.editId.set(null); this.sf.reset({ kind: 'PASSENGER', full_name: '', date_of_birth: '', gender: 'M', relation: '' }); }
  async removePassenger(r: any): Promise<void> { if (await this.ask.ask('Remove traveller', `Remove ${r.full_name} from saved travellers?`, 'Remove')) this.api.delete(`/users/me/passengers/${r.id}`).subscribe(() => this.loadSaved()); }
  changePassword(): void { this.api.post('/auth/change-password', this.cf.getRawValue()).subscribe({ next: () => { this.notify.ok('Password changed'); this.cf.reset(); }, error: (e) => this.notify.error(e) }); }
  async clearHistory(): Promise<void> { if (await this.ask.ask('Clear search history', 'All saved searches will be deleted.', 'Clear')) this.api.delete('/users/me/search-history').subscribe(() => this.hist.set([])); }
}
