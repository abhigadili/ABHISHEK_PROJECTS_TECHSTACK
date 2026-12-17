import { Component, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { Router, RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { toApiError } from '../../core/interceptors';
import { Notify } from '../../core/notify';
import { ContactForm, PassengerForm, QuoteTable, contactGroup, passengerGroup, passengerPayload } from '../../shared/booking-kit';
import { Lookup } from '../../shared/lookup';
import { Countdown, DtPipe, Empty, InrPipe, PageHeader, SimBanner } from '../../shared/ui';

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const plusDays = (n: number) => new Date(Date.now() + n * 86400000 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, Lookup, PageHeader, SimBanner],
  template: `<div class="page">
    <app-page-header title="Hotel booking" icon="hotel" subtitle="Find stays by destination, dates and party size." />
    <app-sim-banner title="Simulated hotels." text="Hotels, rooms, photos and rates are generated demo data, not live inventory." />
    <form class="card" [formGroup]="f" (ngSubmit)="go()">
      <div class="card-title"><mat-icon>search</mat-icon>Stay details</div>
      <app-lookup label="Destination" icon="place" [search]="dests" [display]="disp" [sub]="sub" [(value)]="city" [invalid]="tried() && !city()" />
      <div class="grid-3 mt"><mat-form-field appearance="outline"><mat-label>Check-in</mat-label><input matInput type="date" formControlName="in" [min]="min"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Check-out</mat-label><input matInput type="date" formControlName="out" [min]="f.value.in!"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Rooms</mat-label><mat-select formControlName="rooms">@for (n of [1,2,3,4]; track n) {<mat-option [value]="n">{{ n }}</mat-option>}</mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Adults</mat-label><mat-select formControlName="adults">@for (n of [1,2,3,4,5,6,7,8]; track n) {<mat-option [value]="n">{{ n }}</mat-option>}</mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Children</mat-label><mat-select formControlName="children">@for (n of [0,1,2,3,4]; track n) {<mat-option [value]="n">{{ n }}</mat-option>}</mat-select></mat-form-field></div>
      @if (err()) { <div class="banner err">{{ err() }}</div> }
      <div class="row between center"><span class="muted small">Check-out must be after check-in.</span><button mat-flat-button><mat-icon>search</mat-icon>Search hotels</button></div>
    </form>
    <div class="row"><div class="card grow"><div class="card-title"><mat-icon>history</mat-icon>Recent searches</div>@for (s of history(); track s.id) { <button class="link" (click)="again(s)">{{ s.label }}</button> } @empty { <span class="muted small">None yet.</span> }</div>
      <div class="card grow"><div class="card-title"><mat-icon>bolt</mat-icon>Popular destinations</div>@for (d of pop(); track d.city) { <button class="link" (click)="quick(d.city)">{{ d.city }} · {{ d.hotel_count }} hotels</button> }</div></div>
  </div>`,
  styles: `.link{display:block;background:none;border:0;color:var(--portal-accent);cursor:pointer;padding:3px 0;font-size:13px}`,
})
export class HotelSearch {
  private api = inject(Api); private router = inject(Router); private fb = inject(FormBuilder);
  min = today(); f = this.fb.nonNullable.group({ in: [plusDays(10), Validators.required], out: [plusDays(12), Validators.required], rooms: [1], adults: [2], children: [0] });
  city = signal<any>(null); tried = signal(false); err = signal(''); history = signal<any[]>([]); pop = signal<any[]>([]);
  dests = (q: string) => this.api.get('/hotels/destinations', { q }); disp = (d: any) => d.city; sub = (d: any) => `${d.hotel_count} hotels`;
  constructor() { this.api.get('/users/me/search-history', { category: 'HOTEL', limit: 5 }).subscribe((h) => this.history.set(h)); this.api.get('/hotels/destinations').subscribe((d) => this.pop.set(d.slice(0, 5))); }
  go(city?: string): void {
    this.tried.set(true); this.err.set(''); const v = this.f.getRawValue(); const c = city ?? this.city()?.city;
    if (!c) return;
    if (v.out <= v.in) { this.err.set('Check-out must be after check-in.'); return; }
    if (v.adults < v.rooms) { this.err.set('Each room needs at least one adult.'); return; }
    this.router.navigate(['/hotels/results'], { queryParams: { city: c, ci: v.in, co: v.out, rooms: v.rooms, adults: v.adults, children: v.children } });
  }
  quick(c: string): void { this.go(c); }
  again(s: any): void { const p = s.params; this.router.navigate(['/hotels/results'], { queryParams: { city: p.city, ci: p.check_in >= today() ? p.check_in : this.f.value.in, co: p.check_in >= today() ? p.check_out : this.f.value.out, rooms: 1, adults: 2, children: 0 } }); }
}

@Component({
  imports: [FormsModule, MatFormFieldModule, MatSelectModule, MatButtonModule, MatIconModule, MatSlideToggleModule, MatInputModule, MatPaginatorModule, RouterLink, InrPipe, PageHeader, SimBanner, Empty],
  template: `<div class="page">
    <app-page-header [title]="'Hotels in ' + city()" icon="hotel" [subtitle]="ci() + ' → ' + co() + ' · ' + (resp()?.nights ?? '') + ' night(s) · ' + rooms() + ' room(s) · ' + adults() + ' adult(s)' + (+children() ? ', ' + children() + ' child(ren)' : '') + ' · ' + (resp()?.total ?? 0) + ' properties'"><a mat-stroked-button routerLink="/hotels"><mat-icon>edit</mat-icon>Modify</a></app-page-header>
    <app-sim-banner [text]="resp()?.disclaimer || ''" />
    <div class="layout">
      <aside class="card filt"><div class="card-title"><mat-icon>filter_alt</mat-icon>Filters</div>
        <mat-form-field appearance="outline"><mat-label>Sort by</mat-label><mat-select [value]="sort()" (selectionChange)="sort.set($event.value); page.set(1)"><mat-option value="recommended">Recommended</mat-option><mat-option value="price_low">Price: low to high</mat-option><mat-option value="price_high">Price: high to low</mat-option><mat-option value="rating">Guest rating</mat-option><mat-option value="stars">Star rating</mat-option><mat-option value="distance">Distance to centre</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Star rating</mat-label><mat-select multiple [value]="stars()" (selectionChange)="stars.set($event.value); page.set(1)">@for (s of [5,4,3,2,1]; track s) {<mat-option [value]="s">{{ s }} star</mat-option>}</mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Property type</mat-label><mat-select [value]="ptype()" (selectionChange)="ptype.set($event.value); page.set(1)"><mat-option value="">All</mat-option>@for (t of ptypes; track t) {<mat-option [value]="t">{{ t }}</mat-option>}</mat-select></mat-form-field>
        <div class="row"><mat-form-field appearance="outline" class="grow"><mat-label>Min ₹</mat-label><input matInput type="number" min="0" [ngModel]="minP()" (change)="minP.set(+$any($event.target).value || null); page.set(1)"></mat-form-field>
          <mat-form-field appearance="outline" class="grow"><mat-label>Max ₹</mat-label><input matInput type="number" min="0" [ngModel]="maxP()" (change)="maxP.set(+$any($event.target).value || null); page.set(1)"></mat-form-field></div>
        <mat-form-field appearance="outline"><mat-label>Guest rating</mat-label><mat-select [value]="minRating()" (selectionChange)="minRating.set($event.value); page.set(1)"><mat-option [value]="null">Any</mat-option><mat-option [value]="3.5">3.5+</mat-option><mat-option [value]="4">4+</mat-option><mat-option [value]="4.5">4.5+</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Amenities</mat-label><mat-select multiple [value]="amen()" (selectionChange)="amen.set($event.value); page.set(1)">@for (a of amenityList(); track a.code) {<mat-option [value]="a.code">{{ a.name }}</mat-option>}</mat-select></mat-form-field>
        <mat-slide-toggle [checked]="freeCancel()" (change)="freeCancel.set($event.checked); page.set(1)">Free cancellation</mat-slide-toggle>
        <mat-slide-toggle [checked]="avail()" (change)="avail.set($event.checked); page.set(1)">Hide sold out</mat-slide-toggle>
      </aside>
      <section>
        @if (error()) { <div class="banner err">{{ error() }}</div> }
        @for (h of resp()?.results ?? []; track h.id) {
          <div class="card hc" [class.so]="h.sold_out"><img [src]="h.primary_image" [alt]="h.name" loading="lazy">
            <div class="grow"><div class="row between"><div><a class="nm" [routerLink]="['/hotels', h.id]" [queryParams]="q()">{{ h.name }}</a><div class="muted small">{{ h.area }}, {{ h.city }} · {{ h.distance_from_center_km }} km from centre</div></div>
                <div class="rate"><b>{{ h.avg_rating }}</b><small>{{ h.rating_count }} reviews</small></div></div>
              <div class="small mt"><span class="stars">{{ '★'.repeat(h.star_rating) }}</span> <span class="tag">{{ h.property_type }}</span>@if (h.free_cancellation) {<span class="tag good">Free cancellation</span>}@if (h.rooms_left && h.rooms_left < 4) {<span class="tag warn">Only {{ h.rooms_left }} left</span>}</div>
              <div class="small muted mt">{{ h.amenities.slice(0, 5).join(' · ') }}</div></div>
            <div class="pr"><button mat-icon-button (click)="wish(h)" aria-label="Save to wishlist"><mat-icon>favorite_border</mat-icon></button><div class="small muted">from</div><b class="big">{{ h.from_price | inr }}</b><div class="small muted">/ night</div>
              <div class="small">{{ h.total_price | inr }} total</div>
              @if (h.sold_out) { <span class="tag bad">Sold out</span> } @else { <a mat-flat-button [routerLink]="['/hotels', h.id]" [queryParams]="q()">Select rooms</a> }</div></div>
        } @empty { @if (!loading()) { <div class="card"><app-empty text="No hotels match these filters." icon="hotel" /></div> } @else { <div class="muted">Searching…</div> } }
        @if (resp()?.total) { <mat-paginator [length]="resp().total" [pageSize]="12" [pageIndex]="page() - 1" [hidePageSize]="true" (page)="page.set($event.pageIndex + 1)" /> }
      </section></div></div>`,
  styles: `.layout{display:grid;grid-template-columns:240px 1fr;gap:14px}@media(max-width:900px){.layout{grid-template-columns:1fr}}.filt{align-self:start;display:flex;flex-direction:column;gap:2px}.hc{display:flex;gap:14px;align-items:stretch}.hc img{width:220px;height:150px;object-fit:cover;border-radius:6px}.so{opacity:.65}.nm{font-size:16px;font-weight:700;color:#0f1b33;text-decoration:none}.nm:hover{text-decoration:underline}.rate{background:#1d4ed8;color:#fff;padding:4px 8px;border-radius:5px;text-align:center}.rate small{display:block;font-size:10px}.stars{color:#d97706}.pr{text-align:right;min-width:150px;display:flex;flex-direction:column;align-items:flex-end;gap:2px}.big{font-size:19px}.tag.good{background:#dcfce7;color:#166534}.tag.warn{background:#fef3c7;color:#92400e}.tag.bad{background:#fee2e2;color:#991b1b}@media(max-width:700px){.hc{flex-direction:column}.hc img{width:100%}.pr{align-items:flex-start;text-align:left}}`,
})
export class HotelResults {
  city = input.required<string>(); ci = input.required<string>(); co = input.required<string>(); rooms = input(1); adults = input(2); children = input(0);
  private api = inject(Api); private notify = inject(Notify);
  ptypes = ['HOTEL', 'RESORT', 'APARTMENT', 'HOMESTAY', 'VILLA'];
  sort = signal('recommended'); stars = signal<number[]>([]); ptype = signal(''); minP = signal<number | null>(null); maxP = signal<number | null>(null); minRating = signal<number | null>(null); amen = signal<string[]>([]); freeCancel = signal(false); avail = signal(false); page = signal(1);
  resp = signal<any>(null); loading = signal(false); error = signal(''); amenityList = signal<any[]>([]);
  q = computed(() => ({ ci: this.ci(), co: this.co(), rooms: this.rooms(), adults: this.adults(), children: this.children() }));
  constructor() {
    this.api.get('/hotels/amenities').subscribe((a) => this.amenityList.set(a));
    effect(() => {
      const params: any = { city: this.city(), check_in: this.ci(), check_out: this.co(), rooms: this.rooms(), adults: this.adults(), children: this.children(), sort: this.sort(), stars: this.stars(), property_type: this.ptype() || null, min_price: this.minP(), max_price: this.maxP(), min_rating: this.minRating(), amenities: this.amen(), free_cancellation: this.freeCancel() || null, available_only: this.avail() || null, page: this.page(), page_size: 12 };
      this.loading.set(true); this.error.set('');
      this.api.get('/hotels/search', params).subscribe({ next: (r) => { this.resp.set(r); this.loading.set(false); }, error: (e) => { this.error.set(toApiError(e).message); this.resp.set(null); this.loading.set(false); } });
    });
  }
  wish(h: any): void { this.api.post('/users/me/wishlist', { item_type: 'HOTEL', ref_key: String(h.id), label: `${h.name}, ${h.city}`, meta: { hotel_id: h.id } }).subscribe({ next: () => this.notify.ok('Saved to wishlist'), error: (e) => this.notify.error(e) }); }
}

@Component({
  imports: [MatButtonModule, MatIconModule, InrPipe, DtPipe, PageHeader, SimBanner, Empty],
  template: `<div class="page">
    @if (d(); as h) {
      <app-page-header [title]="h.name" icon="hotel" [subtitle]="'★'.repeat(h.star_rating) + ' · ' + h.address"><button mat-stroked-button (click)="wish()"><mat-icon>favorite_border</mat-icon>Wishlist</button></app-page-header>
      <app-sim-banner [text]="h.disclaimer" />
      <div class="gal"><img class="main" [src]="img()" [alt]="h.name">
        <div class="thumbs">@for (i of h.images; track i.url) { <img [src]="i.url" [alt]="i.caption || h.name" [class.on]="i.url === img()" (click)="img.set(i.url)"> }</div></div>
      <div class="row">
        <div class="card grow"><div class="card-title"><mat-icon>info</mat-icon>About</div><p>{{ h.description }}</p>
          <dl class="kv"><dt>Check-in</dt><dd>from {{ h.checkin_time }}</dd><dt>Check-out</dt><dd>until {{ h.checkout_time }}</dd><dt>Type</dt><dd>{{ h.property_type }}</dd><dt>Rating</dt><dd>★ {{ h.reviews.avg_rating }} ({{ h.reviews.rating_count }})</dd></dl></div>
        <div class="card grow"><div class="card-title"><mat-icon>spa</mat-icon>Amenities</div>@for (a of h.amenities; track a.code) { <span class="tag">{{ a.name }}</span> }
          <div class="card-title mt"><mat-icon>near_me</mat-icon>Nearby</div>@for (n of h.nearby_attractions; track n) { <span class="tag">{{ n }}</span> }</div></div>
      <div class="card"><div class="card-title"><mat-icon>bed</mat-icon>Rooms &amp; rates · {{ h.check_in | dt:'d' }} → {{ h.check_out | dt:'d' }} ({{ h.nights }} night{{ h.nights > 1 ? 's' : '' }})</div>
        <div class="table-wrap"><table class="rt"><thead><tr><th>Room</th><th>Sleeps</th><th>Inclusions</th><th class="r">Per night</th><th class="r">Total</th><th></th></tr></thead><tbody>
          @for (r of h.rooms; track r.id) { <tr [class.so]="r.sold_out || !r.fits_party">
            <td><b>{{ r.name }}</b><div class="small muted">{{ r.bed_type }} bed · {{ r.size_sqm }} m²</div><div class="small">{{ r.description }}</div><div>@for (f of r.features; track f) { <span class="tag">{{ f }}</span> }</div></td>
            <td class="small">{{ r.max_adults }} adults, {{ r.max_children }} children</td>
            <td class="small">{{ r.breakfast_included ? 'Breakfast included' : 'Room only' }}<div [class.ok]="r.refundable">{{ r.refundable ? 'Refundable' : 'Non-refundable' }}</div><div class="muted">{{ r.cancellation_summary }}</div></td>
            <td class="r">{{ r.avg_nightly_rate | inr }}</td>
            <td class="r"><b>{{ r.total_price | inr }}</b><details><summary class="small">Price breakdown</summary>@for (l of r.price_lines; track l.label) { <div class="small">{{ l.label }}: {{ l.base | inr }} + tax {{ l.tax | inr }} + fee {{ l.fee | inr }}</div> }</details></td>
            <td class="r">@if (r.sold_out) { <span class="tag">Sold out</span> } @else if (!r.fits_party) { <span class="tag">Doesn't fit party</span> } @else { <button mat-flat-button (click)="book(r)">Book<br><small>{{ r.available_rooms }} left</small></button> }</td></tr> }
        </tbody></table></div></div>
      <div class="row"><div class="card grow"><div class="card-title"><mat-icon>policy</mat-icon>Cancellation</div><p class="small">{{ h.cancellation_policy }}</p><ul class="small">@for (c of h.cancellation_rules; track c) { <li>{{ c }}</li> }</ul><div class="card-title"><mat-icon>gavel</mat-icon>Policies</div><p class="small">{{ h.policies }}</p></div>
        <div class="card grow"><div class="card-title"><mat-icon>rate_review</mat-icon>Guest reviews</div>
          @for (r of h.reviews.recent; track r.id) { <div class="rv"><b>{{ '★'.repeat(r.rating) }}</b> {{ r.title }}<div class="small">{{ r.comment }}</div></div> } @empty { <app-empty text="No written reviews yet." icon="rate_review" /> }</div></div>
    }</div>`,
  styles: `.gal .main{width:100%;max-height:380px;object-fit:cover;border-radius:8px}.thumbs{display:flex;gap:6px;margin:6px 0 12px;overflow-x:auto}.thumbs img{height:60px;width:90px;object-fit:cover;border-radius:4px;cursor:pointer;opacity:.7}.thumbs img.on{opacity:1;outline:2px solid #1d4ed8}.rt{width:100%;border-collapse:collapse}.rt th{background:#f4f7fb;text-align:left;padding:7px 10px;font-size:12px}.rt td{padding:9px 10px;border-top:1px solid #edf1f6;vertical-align:top}.r{text-align:right!important}.so{opacity:.6}.ok{color:#15803d}.rv{padding:5px 0;border-bottom:1px solid #eef2f7}`,
})
export class HotelDetail {
  id = input.required<string>(); ci = input<string>(); co = input<string>(); rooms = input(1); adults = input(2); children = input(0);
  private api = inject(Api); private router = inject(Router); private notify = inject(Notify);
  d = signal<any>(null); img = signal('');
  constructor() {
    effect(() => {
      const ci = this.ci() ?? plusDays(10), co = this.co() ?? plusDays(12);
      this.api.get(`/hotels/${this.id()}`, { check_in: ci, check_out: co, rooms: this.rooms(), adults: this.adults(), children: this.children() }).subscribe((h) => { this.d.set(h); this.img.set(h.images.find((i: any) => i.is_primary)?.url ?? h.images[0]?.url ?? ''); });
    });
  }
  book(r: any): void { const h = this.d(); this.router.navigate(['/hotels/book'], { queryParams: { id: this.id(), room: r.id, ci: h.check_in, co: h.check_out, rooms: this.rooms(), adults: this.adults(), children: this.children(), title: `${h.name} · ${r.name}` } }); }
  wish(): void { const h = this.d(); this.api.post('/users/me/wishlist', { item_type: 'HOTEL', ref_key: String(h.id), label: `${h.name}, ${h.city}`, meta: { hotel_id: h.id } }).subscribe({ next: () => this.notify.ok('Saved to wishlist'), error: (e) => this.notify.error(e) }); }
}

@Component({
  imports: [ReactiveFormsModule, MatStepperModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, PageHeader, SimBanner, Countdown, ContactForm, PassengerForm, QuoteTable],
  template: `<div class="page">
    <app-page-header [title]="title() || 'Hotel booking'" icon="hotel" [subtitle]="ci() + ' → ' + co() + ' · ' + rooms() + ' room(s)'">@if (res()) {<app-countdown [seconds]="res().seconds_left" (expired)="expired.set(true)" />}</app-page-header>
    <app-sim-banner />
    @if (expired()) { <div class="banner err"><mat-icon>timer_off</mat-icon>Your hold expired. Please start again.</div> }
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <mat-stepper linear #stepper>
      <mat-step label="Hold room" [completed]="!!res() && !expired()"><div class="card">
        <p>We'll hold your room for a short time while you enter guest details. Prices, taxes and the service charge are computed by the platform and shown on the review step.</p>
        <div class="row between"><span></span><button mat-flat-button (click)="hold()" [disabled]="busy()">@if (busy()) { Holding… } @else { Hold room &amp; continue }<mat-icon iconPositionEnd>arrow_forward</mat-icon></button></div></div></mat-step>
      <mat-step label="Guests" [completed]="paxValid() && contactValid()"><div class="card">
        <div class="card-title"><mat-icon>contact_mail</mat-icon>Contact details</div><app-contact-form [group]="contact" />
        <div class="card-title mt"><mat-icon>groups</mat-icon>Guests (assigned to rooms)</div>
        <app-passenger-form [array]="guests" [labels]="labels()" [hints]="hints()" [rooms]="+rooms()" />
        <mat-form-field appearance="outline" class="full"><mat-label>Special requests (optional)</mat-label><textarea matInput rows="2" maxlength="300" [formControl]="requests"></textarea><mat-hint>Subject to availability; not guaranteed</mat-hint></mat-form-field>
        <div class="row between mt"><button mat-button matStepperPrevious>Back</button><button mat-flat-button matStepperNext [disabled]="!(paxValid() && contactValid())">Review</button></div></div></mat-step>
      <mat-step label="Review &amp; confirm">@if (res()) { <div class="card"><div class="card-title"><mat-icon>receipt_long</mat-icon>Price breakdown</div><app-quote [quote]="res().quote" />
        <div class="row between mt"><button mat-button matStepperPrevious>Back</button><button mat-flat-button (click)="confirm()" [disabled]="busy() || expired()">Confirm &amp; go to payment<mat-icon iconPositionEnd>payments</mat-icon></button></div></div> }</mat-step>
    </mat-stepper></div>`,
})
export class HotelBooking {
  id = input.required<string>(); room = input.required<string>(); ci = input.required<string>(); co = input.required<string>(); rooms = input(1); adults = input(2); children = input(0); title = input<string>();
  private api = inject(Api); private router = inject(Router); private fb = inject(FormBuilder); private auth = inject(Auth);
  stepper = viewChild(MatStepper);
  res = signal<any>(null); busy = signal(false); error = signal(''); expired = signal(false); paxValid = signal(false); contactValid = signal(false);
  contact = contactGroup(this.fb, this.auth.user()); guests = new FormArray<FormGroup>([]); requests = this.fb.nonNullable.control('');
  labels = computed(() => this.guests.controls.map((_, i) => `Guest ${i + 1}`));
  hints = computed(() => this.guests.controls.map((_, i) => (i < +this.adults() ? 'Adult (18+)' : 'Child (0–17)')));
  constructor() {
    this.contactValid.set(this.contact.valid);
    this.guests.statusChanges.subscribe(() => this.paxValid.set(this.guests.valid)); this.contact.statusChanges.subscribe(() => this.contactValid.set(this.contact.valid));
    effect(() => {
      const a = +this.adults(), c = +this.children(), r = Math.max(1, +this.rooms()); this.guests.clear();
      for (let i = 0; i < a; i++) this.guests.push(passengerGroup(this.fb, { age: 30, ageMin: 18, ageMax: 120, room: (i % r) + 1 }));
      for (let i = 0; i < c; i++) this.guests.push(passengerGroup(this.fb, { age: 8, ageMin: 0, ageMax: 17, room: (i % r) + 1 }));
      this.paxValid.set(this.guests.valid);
    });
  }
  hold(): void {
    this.busy.set(true); this.error.set(''); this.expired.set(false);
    (this.res() ? this.api.delete(`/reservations/${this.res().id}`) : of(null)).subscribe({ next: () => {
      this.api.post('/hotels/reservations', { hotel_id: +this.id(), room_id: +this.room(), check_in: this.ci(), check_out: this.co(), rooms: +this.rooms(), adults: +this.adults(), children: +this.children() }).subscribe({
        next: (r) => { this.res.set(r); this.busy.set(false); setTimeout(() => this.stepper()?.next(), 60); }, error: (e) => { this.error.set(toApiError(e).message); this.busy.set(false); this.res.set(null); } });
    }, error: () => { this.res.set(null); this.busy.set(false); } });
  }
  confirm(): void {
    this.busy.set(true); this.error.set('');
    const guests = this.guests.getRawValue().map((g: any) => passengerPayload(g, { preference: null, meal_preference: null, extra_baggage_kg: 0 }));
    this.api.post('/hotels/bookings', { reservation_id: this.res().id, contact: this.contact.getRawValue(), guests, special_requests: this.requests.value || null, idempotency_key: `ht-${this.res().id}` }).subscribe({
      next: (b) => this.router.navigate(['/checkout'], { queryParams: { bookings: b.id } }), error: (e) => { this.error.set(toApiError(e).message); this.busy.set(false); } });
  }
}
