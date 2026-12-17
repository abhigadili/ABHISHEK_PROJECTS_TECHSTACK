import { Component, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { toApiError } from '../../core/interceptors';
import { Notify } from '../../core/notify';
import { ContactForm, PassengerForm, QuoteTable, contactGroup, passengerGroup, passengerPayload } from '../../shared/booking-kit';
import { Lookup } from '../../shared/lookup';
import { Countdown, DtPipe, DurPipe, Empty, InrPipe, PageHeader, SimBanner } from '../../shared/ui';

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const plusDays = (n: number) => new Date(Date.now() + n * 86400000 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const AMENITY_ICON: Record<string, string> = { CHARGING_POINT: 'bolt', READING_LIGHT: 'light', SNACKS: 'cookie', TOILET: 'wc', TV: 'tv', WATER_BOTTLE: 'water_drop', WIFI: 'wifi', BLANKET: 'bed', LIVE_TRACKING: 'my_location' };
export const BUS_TYPES = [{ v: '', l: 'All types' }, { v: 'SEATER', l: 'Seater' }, { v: 'SEMI_SLEEPER', l: 'Semi sleeper' }, { v: 'SLEEPER', l: 'Sleeper' }, { v: 'AC_SLEEPER', l: 'AC sleeper' }];

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, Lookup, PageHeader, SimBanner],
  template: `<div class="page">
    <app-page-header title="Bus booking" icon="directions_bus" subtitle="Choose seats on the deck layout and pick boarding and dropping points." />
    <app-sim-banner title="Simulated operators." text="Operators, buses, seats and fares are generated demo data, not live inventory." />
    <form class="card" [formGroup]="f" (ngSubmit)="go()">
      <div class="card-title"><mat-icon>search</mat-icon>Route</div>
      <div class="row center"><div class="grow"><app-lookup label="From city" icon="trip_origin" [search]="cities" [display]="disp" [(value)]="from" [invalid]="tried() && !from()" /></div>
        <button type="button" mat-icon-button (click)="swap()" aria-label="Swap cities"><mat-icon>swap_horiz</mat-icon></button>
        <div class="grow"><app-lookup label="To city" icon="place" [search]="cities" [display]="disp" [(value)]="to" [invalid]="tried() && !to()" /></div></div>
      <div class="grid-3 mt"><mat-form-field appearance="outline"><mat-label>Travel date</mat-label><input matInput type="date" formControlName="date" [min]="min"><mat-error>Select a valid date</mat-error></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Seats needed</mat-label><mat-select formControlName="pax">@for (n of [1,2,3,4,5,6]; track n) {<mat-option [value]="n">{{ n }}</mat-option>}</mat-select></mat-form-field></div>
      <div class="row between center"><span class="muted small">Ladies-only seats are marked in pink on the seat map.</span><button mat-flat-button><mat-icon>search</mat-icon>Search buses</button></div>
    </form>
    <div class="row"><div class="card grow"><div class="card-title"><mat-icon>history</mat-icon>Recent searches</div>@for (s of history(); track s.id) { <button class="link" (click)="again(s)">{{ s.label }}</button> } @empty { <span class="muted small">None yet.</span> }</div>
      <div class="card grow"><div class="card-title"><mat-icon>bolt</mat-icon>Popular routes</div>@for (r of popular; track r[0]) { <button class="link" (click)="quick(r)">{{ r[0] }} → {{ r[1] }}</button> }</div></div>
  </div>`,
  styles: `.link{display:block;background:none;border:0;color:var(--portal-accent);cursor:pointer;padding:3px 0;font-size:13px}`,
})
export class BusSearch {
  private api = inject(Api); private router = inject(Router); private fb = inject(FormBuilder);
  min = today(); f = this.fb.nonNullable.group({ date: [plusDays(5), Validators.required], pax: [1] });
  from = signal<any>(null); to = signal<any>(null); tried = signal(false); history = signal<any[]>([]);
  popular = [['Ahmedabad', 'Jaipur'], ['Bengaluru', 'Chennai'], ['Mumbai', 'Pune'], ['Hyderabad', 'Bengaluru']];
  cities = (q: string) => this.api.get('/buses/cities', { q, limit: 15 }); disp = (c: any) => c.city;
  constructor() { this.api.get('/users/me/search-history', { category: 'BUS', limit: 5 }).subscribe((h) => this.history.set(h)); }
  swap(): void { const a = this.from(); this.from.set(this.to()); this.to.set(a); }
  go(): void { this.tried.set(true); if (this.f.invalid || !this.from() || !this.to()) return; const v = this.f.getRawValue(); this.router.navigate(['/buses/results'], { queryParams: { from: this.from().city, to: this.to().city, date: v.date, pax: v.pax } }); }
  quick(r: string[]): void { this.router.navigate(['/buses/results'], { queryParams: { from: r[0], to: r[1], date: this.f.value.date, pax: 1 } }); }
  again(s: any): void { const p = s.params; this.router.navigate(['/buses/results'], { queryParams: { from: p.from, to: p.to, date: p.date >= today() ? p.date : this.f.value.date, pax: 1 } }); }
}

@Component({
  imports: [FormsModule, MatFormFieldModule, MatSelectModule, MatButtonModule, MatIconModule, MatSlideToggleModule, MatInputModule, MatTooltipModule, RouterLink, DtPipe, DurPipe, InrPipe, PageHeader, SimBanner, Empty],
  template: `<div class="page">
    <app-page-header [title]="from() + ' → ' + to()" icon="directions_bus" [subtitle]="(date() | dt:'d') + ' · ' + (resp()?.count ?? 0) + ' buses'"><a mat-stroked-button routerLink="/buses"><mat-icon>edit</mat-icon>Modify</a></app-page-header>
    <app-sim-banner [text]="resp()?.disclaimer || ''" />
    <div class="layout">
      <aside class="card filt"><div class="card-title"><mat-icon>filter_alt</mat-icon>Filters</div>
        <mat-form-field appearance="outline"><mat-label>Sort by</mat-label><mat-select [value]="sort()" (selectionChange)="sort.set($event.value)"><mat-option value="departure">Departure</mat-option><mat-option value="arrival">Arrival</mat-option><mat-option value="duration">Duration</mat-option><mat-option value="price">Price</mat-option><mat-option value="rating">Rating</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Bus type</mat-label><mat-select [value]="busType()" (selectionChange)="busType.set($event.value)">@for (t of types; track t.v) {<mat-option [value]="t.v">{{ t.l }}</mat-option>}</mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Operator</mat-label><mat-select [value]="operator()" (selectionChange)="operator.set($event.value)"><mat-option [value]="null">All operators</mat-option>@for (o of operators(); track o.id) {<mat-option [value]="o.id">{{ o.name }}</mat-option>}</mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Departure</mat-label><mat-select [value]="window()" (selectionChange)="window.set($event.value)"><mat-option value="">Any time</mat-option><mat-option value="morning">Morning 05–12</mat-option><mat-option value="afternoon">Afternoon 12–17</mat-option><mat-option value="evening">Evening 17–22</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Max price (₹)</mat-label><input matInput type="number" min="0" [ngModel]="maxPrice()" (ngModelChange)="maxPrice.set($event)"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Minimum rating</mat-label><mat-select [value]="minRating()" (selectionChange)="minRating.set($event.value)"><mat-option [value]="null">Any</mat-option><mat-option [value]="3">3+</mat-option><mat-option [value]="4">4+</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Amenities</mat-label><mat-select multiple [value]="amen()" (selectionChange)="amen.set($event.value)">@for (a of amenityList; track a) {<mat-option [value]="a">{{ a.replace('_', ' ') }}</mat-option>}</mat-select></mat-form-field>
        <mat-slide-toggle [checked]="ac()" (change)="ac.set($event.checked)">AC only</mat-slide-toggle><mat-slide-toggle [checked]="avail()" (change)="avail.set($event.checked)">Available only</mat-slide-toggle>
      </aside>
      <section>
        @if (error()) { <div class="banner err">{{ error() }}</div> }
        <div class="table-wrap"><table class="rt"><thead><tr><th>Operator / bus</th><th>Departs</th><th>Duration</th><th>Arrives</th><th>Rating</th><th class="r">Fare from</th><th class="r">Seats</th><th></th></tr></thead>
          <tbody>@for (b of resp()?.results ?? []; track b.schedule_id) {
            <tr><td><b>{{ b.operator.name }}</b><div class="small muted">{{ b.bus_name }} · <span class="tag">{{ b.layout_name }}</span>@if (b.is_ac) {<span class="tag">AC</span>}</div>
                <div class="am">@for (a of b.amenities; track a) { <mat-icon [matTooltip]="a.replace('_',' ')">{{ icon(a) }}</mat-icon> }</div></td>
              <td><b>{{ b.departure_at | dt:'t' }}</b><div class="small muted">{{ b.boarding_points[0]?.name }}</div></td><td>{{ b.duration_minutes | dur }}<div class="small muted">{{ b.distance_km }} km</div></td>
              <td><b>{{ b.arrival_at | dt:'t' }}</b><div class="small muted">{{ b.arrival_at | dt:'d' }}</div></td><td>★ {{ b.operator.avg_rating }}</td>
              <td class="r"><b>{{ b.fare_from | inr }}</b></td><td class="r" [class.few]="b.available_seats < 8">{{ b.available_seats }} / {{ b.total_seats }}</td>
              <td class="r"><button mat-flat-button (click)="select(b)" [disabled]="!b.available_seats">View seats</button></td></tr>
          } @empty { <tr><td colspan="8">@if (loading()) { Loading buses… } @else { <app-empty text="No buses match. Adjust the filters or travel date." icon="directions_bus" /> }</td></tr> }</tbody></table></div>
      </section></div></div>`,
  styles: `.layout{display:grid;grid-template-columns:230px 1fr;gap:14px}@media(max-width:900px){.layout{grid-template-columns:1fr}}.filt{align-self:start;display:flex;flex-direction:column;gap:2px}.rt{width:100%;border-collapse:collapse}.rt th{background:#f4f7fb;text-align:left;padding:8px 10px;font-size:12px}.rt td{padding:9px 10px;border-top:1px solid #edf1f6;vertical-align:top}.r{text-align:right!important}.am mat-icon{font-size:16px;width:16px;height:16px;color:#64748b;margin-right:4px}.few{color:#b45309;font-weight:600}`,
})
export class BusResults {
  from = input.required<string>(); to = input.required<string>(); date = input.required<string>(); pax = input(1);
  private api = inject(Api); private router = inject(Router);
  types = BUS_TYPES; amenityList = ['WIFI', 'CHARGING_POINT', 'BLANKET', 'WATER_BOTTLE', 'TOILET', 'TV', 'SNACKS', 'READING_LIGHT'];
  sort = signal('departure'); busType = signal(''); operator = signal<number | null>(null); window = signal(''); maxPrice = signal<number | null>(null); minRating = signal<number | null>(null); amen = signal<string[]>([]); ac = signal(false); avail = signal(false);
  resp = signal<any>(null); loading = signal(false); error = signal(''); operators = signal<any[]>([]);
  icon = (a: string) => AMENITY_ICON[a] ?? 'check_circle';
  constructor() {
    this.api.get('/buses/operators').subscribe((o) => this.operators.set(o));
    effect(() => {
      const w = ({ morning: ['05:00', '11:59'], afternoon: ['12:00', '16:59'], evening: ['17:00', '23:59'] } as any)[this.window()] ?? [null, null];
      const params: any = { from: this.from(), to: this.to(), date: this.date(), passengers: this.pax(), sort: this.sort(), bus_type: this.busType() || null, operator_id: this.operator(), departure_after: w[0], departure_before: w[1], max_price: this.maxPrice(), min_rating: this.minRating(), amenities: this.amen(), ac: this.ac() || null, available_only: this.avail() || null };
      this.loading.set(true); this.error.set('');
      this.api.get('/buses/search', params).subscribe({ next: (r) => { this.resp.set(r); this.loading.set(false); }, error: (e) => { this.error.set(toApiError(e).message); this.resp.set(null); this.loading.set(false); } });
    });
  }
  select(b: any): void { this.router.navigate(['/buses/book'], { queryParams: { schedule: b.schedule_id, date: this.date(), pax: this.pax(), title: `${b.operator.name} · ${b.bus_name}`, route: `${b.from_city} → ${b.to_city}` } }); }
}

@Component({
  imports: [ReactiveFormsModule, MatStepperModule, MatButtonModule, MatIconModule, MatTabsModule, MatSelectModule, MatFormFieldModule, MatTooltipModule, MatInputModule, PageHeader, SimBanner, Countdown, ContactForm, PassengerForm, QuoteTable, InrPipe],
  template: `<div class="page">
    <app-page-header [title]="title() || 'Bus booking'" icon="directions_bus" [subtitle]="(route() || '') + ' · ' + date()">@if (res()) {<app-countdown [seconds]="res().seconds_left" (expired)="expired.set(true)" />}</app-page-header>
    <app-sim-banner [text]="map()?.disclaimer || ''" />
    @if (expired()) { <div class="banner err"><mat-icon>timer_off</mat-icon>Your hold expired. Go back and select seats again.</div> }
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <mat-stepper linear #stepper>
      <mat-step label="Seats &amp; points" [completed]="!!res() && !expired()">
        @if (map(); as m) {
        <div class="card">
          <div class="row">
            <mat-form-field appearance="outline" class="grow"><mat-label>Boarding point</mat-label><mat-select [value]="boarding()" (selectionChange)="boarding.set($event.value)">@for (p of m.boarding_points; track p.id) {<mat-option [value]="p.id">{{ p.time }} · {{ p.name }}@if (p.landmark) { — {{ p.landmark }} }</mat-option>}</mat-select></mat-form-field>
            <mat-form-field appearance="outline" class="grow"><mat-label>Dropping point</mat-label><mat-select [value]="dropping()" (selectionChange)="dropping.set($event.value)">@for (p of m.dropping_points; track p.id) {<mat-option [value]="p.id">{{ p.time }} · {{ p.name }}@if (p.landmark) { — {{ p.landmark }} }</mat-option>}</mat-select></mat-form-field>
          </div>
          <div class="seat-legend"><span style="--c:#fff">Available</span><span style="--c:#fde4f0">Ladies only</span><span style="--c:#1d4ed8">Selected</span><span style="--c:#cbd5e1">Booked</span><b class="muted">{{ m.available_seats }} of {{ m.total_seats }} free · selected {{ selected().length }} of {{ count() }}</b>
            <mat-form-field appearance="outline" style="width:110px" subscriptSizing="dynamic"><mat-label>Seats</mat-label><mat-select [value]="count()" (selectionChange)="setCount($event.value)">@for (n of [1,2,3,4,5,6]; track n) {<mat-option [value]="n">{{ n }}</mat-option>}</mat-select></mat-form-field></div>
          <mat-tab-group animationDuration="0ms">@for (deck of m.decks; track deck) {
            <mat-tab [label]="m.decks.length > 1 ? deck + ' deck' : 'Seat layout'"><div class="bus"><div class="front"><mat-icon>sports_motorsports</mat-icon>Driver</div>
              @for (row of rows(deck); track $index) { <div class="brow">@for (cell of row; track $index) { @if (cell) {
                <button type="button" class="seat" [class.wide]="cell.seat_type === 'SLEEPER'" [class.ladies]="cell.ladies_only" [class.sel]="isSel(cell.id)" [class.booked]="cell.status !== 'AVAILABLE'" [disabled]="cell.status !== 'AVAILABLE'" (click)="toggle(cell)" [matTooltip]="cell.label + (cell.ladies_only ? ' · ladies only' : '') + ' · ₹' + cell.fare">{{ cell.label }}</button> } @else { <span class="aisle"></span> } }</div> }
            </div></mat-tab> }</mat-tab-group>
          <div class="row between center mt"><span>@for (id of selected(); track id) { <span class="tag">{{ labelOf(id) }} · {{ fareOf(id) | inr }}</span> }</span>
            <button mat-flat-button (click)="hold()" [disabled]="busy() || selected().length !== count() || !boarding() || !dropping()">@if (busy()) { Holding… } @else { Hold seats &amp; continue }<mat-icon iconPositionEnd>arrow_forward</mat-icon></button></div>
        </div> }
      </mat-step>
      <mat-step label="Passengers" [completed]="paxValid() && contactValid()"><div class="card">
        <div class="card-title"><mat-icon>contact_mail</mat-icon>Contact details</div><app-contact-form [group]="contact" />
        <div class="card-title mt"><mat-icon>groups</mat-icon>Passengers</div>
        <app-passenger-form [array]="pax" [labels]="labels()" [seatLabels]="seatLabels()" [hints]="hints()" />
        <div class="row between"><button mat-button matStepperPrevious>Back</button><button mat-flat-button matStepperNext [disabled]="!(paxValid() && contactValid())">Review booking</button></div></div></mat-step>
      <mat-step label="Review &amp; confirm">@if (res()) { <div class="card"><div class="card-title"><mat-icon>receipt_long</mat-icon>Fare summary</div><app-quote [quote]="res().quote" />
        <div class="small mt muted">Boarding: {{ res().selection.boarding_point?.name }} · Dropping: {{ res().selection.dropping_point?.name }}</div>
        <div class="row between mt"><button mat-button matStepperPrevious>Back</button><button mat-flat-button (click)="confirm()" [disabled]="busy() || expired()">Confirm &amp; go to payment<mat-icon iconPositionEnd>payments</mat-icon></button></div></div> }</mat-step>
    </mat-stepper></div>`,
  styles: `.bus{border:2px solid #cbd5e1;border-radius:18px 18px 8px 8px;padding:10px 16px;max-width:360px;margin:12px auto;background:#fafcff}.front{display:flex;align-items:center;gap:6px;justify-content:flex-end;color:#64748b;font-size:11px;padding-bottom:6px;border-bottom:1px dashed #cbd5e1;margin-bottom:8px}.brow{display:flex;gap:6px;margin:5px 0;justify-content:center}.aisle{width:26px}.seat.wide{width:72px}`,
})
export class BusBooking {
  schedule = input.required<string>(); date = input.required<string>(); pax0 = input(1, { alias: 'pax' }); title = input<string>(); route = input<string>();
  private api = inject(Api); private router = inject(Router); private fb = inject(FormBuilder); private auth = inject(Auth);
  stepper = viewChild(MatStepper);
  map = signal<any>(null); res = signal<any>(null); selected = signal<number[]>([]); count = signal(1); boarding = signal<number | null>(null); dropping = signal<number | null>(null);
  busy = signal(false); error = signal(''); expired = signal(false); paxValid = signal(false); contactValid = signal(false);
  contact = contactGroup(this.fb, this.auth.user()); pax = new FormArray<FormGroup>([]);
  seatById = computed(() => new Map<number, any>((this.map()?.seats ?? []).map((s: any) => [s.id, s])));
  seatLabels = computed(() => (this.res()?.selection?.seats ?? []).map((s: any) => s.label));
  labels = computed(() => Array.from({ length: this.count() }, (_, i) => `Passenger ${i + 1}`));
  hints = computed(() => Array.from({ length: this.count() }, () => 'Age 0–120'));
  constructor() {
    this.contactValid.set(this.contact.valid);
    this.pax.statusChanges.subscribe(() => this.paxValid.set(this.pax.valid)); this.contact.statusChanges.subscribe(() => this.contactValid.set(this.contact.valid));
    effect(() => { this.count.set(Number(this.pax0())); });
    effect(() => this.api.get(`/buses/schedules/${this.schedule()}/seats`, { date: this.date() }).subscribe({ next: (m) => { this.map.set(m); this.boarding.set(m.boarding_points[0]?.id ?? null); this.dropping.set(m.dropping_points.at(-1)?.id ?? null); }, error: (e) => this.error.set(toApiError(e).message) }));
  }
  rows(deck: string): any[][] {
    const m = this.map(); const seats = m.seats.filter((s: any) => s.deck === deck); const maxRow = Math.max(...seats.map((s: any) => s.row));
    const out: any[][] = [];
    for (let r = 1; r <= maxRow; r++) { const line: any[] = []; for (let c = 1; c <= m.columns; c++) { const s = seats.find((x: any) => x.row === r && x.col === c); line.push(s ?? null); if (c === m.aisle_after) line.push(null); } if (line.some(Boolean)) out.push(line); }
    return out;
  }
  isSel(id: number): boolean { return this.selected().includes(id); }
  labelOf(id: number): string { return this.seatById().get(id)?.label; }
  fareOf(id: number): number { return this.seatById().get(id)?.fare; }
  setCount(n: number): void { this.count.set(n); this.selected.set(this.selected().slice(0, n)); }
  toggle(s: any): void { const cur = this.selected(); if (cur.includes(s.id)) this.selected.set(cur.filter((x) => x !== s.id)); else if (cur.length < this.count()) this.selected.set([...cur, s.id]); }
  hold(): void {
    this.busy.set(true); this.error.set(''); this.expired.set(false);
    (this.res() ? this.api.delete(`/reservations/${this.res().id}`) : of(null)).subscribe({ next: () => {
      this.api.post('/buses/reservations', { schedule_id: +this.schedule(), journey_date: this.date(), boarding_point_id: this.boarding(), dropping_point_id: this.dropping(), seat_ids: this.selected() }).subscribe({
        next: (r) => { this.res.set(r); this.buildPax(); this.busy.set(false); setTimeout(() => this.stepper()?.next(), 60); },
        error: (e) => { this.error.set(toApiError(e).message); this.busy.set(false); this.res.set(null); this.api.get(`/buses/schedules/${this.schedule()}/seats`, { date: this.date() }).subscribe((m) => { this.map.set(m); this.selected.set([]); }); } });
    }, error: () => { this.res.set(null); this.busy.set(false); } });
  }
  private buildPax(): void {
    this.pax.clear();
    for (const id of this.selected()) { const s = this.seatById().get(id); this.pax.push(passengerGroup(this.fb, { age: 30, gender: s?.ladies_only ? 'F' : 'M' })); }
    this.paxValid.set(this.pax.valid);
  }
  confirm(): void {
    this.busy.set(true); this.error.set('');
    const ids: number[] = this.res().selection.seats.map((s: any) => s.id);
    const passengers = this.pax.getRawValue().map((g: any, i: number) => passengerPayload(g, { seat_id: ids[i], preference: null, meal_preference: null, extra_baggage_kg: 0 }));
    this.api.post('/buses/bookings', { reservation_id: this.res().id, contact: this.contact.getRawValue(), passengers, idempotency_key: `bus-${this.res().id}` }).subscribe({
      next: (b) => this.router.navigate(['/checkout'], { queryParams: { bookings: b.id } }), error: (e) => { this.error.set(toApiError(e).message); this.busy.set(false); } });
  }
}
