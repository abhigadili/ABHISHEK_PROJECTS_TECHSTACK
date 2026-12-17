import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { Observable, forkJoin, of, switchMap } from 'rxjs';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { toApiError } from '../../core/interceptors';
import { ContactForm, PassengerForm, QuoteTable, contactGroup, passengerGroup, passengerPayload } from '../../shared/booking-kit';
import { Lookup } from '../../shared/lookup';
import { Countdown, DtPipe, DurPipe, Empty, InrPipe, PageHeader, SimBanner } from '../../shared/ui';

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const plusDays = (n: number) => new Date(Date.now() + n * 86400000 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const CABINS = [{ v: 'ECONOMY', l: 'Economy' }, { v: 'PREMIUM_ECONOMY', l: 'Premium economy' }, { v: 'BUSINESS', l: 'Business' }];

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatButtonToggleModule, MatIconModule, Lookup, PageHeader, SimBanner],
  template: `<div class="page">
    <app-page-header title="Flight booking" icon="flight" subtitle="One-way or round trip with cabin-wise fare options." />
    <app-sim-banner title="Simulated airlines." text="Airlines, flights, seats and fares are generated demo data, not live inventory." />
    <form class="card" [formGroup]="f" (ngSubmit)="go()">
      <div class="row between center"><div class="card-title"><mat-icon>search</mat-icon>Search flights</div>
        <mat-button-toggle-group formControlName="trip" aria-label="Trip type"><mat-button-toggle value="ow">One way</mat-button-toggle><mat-button-toggle value="rt">Round trip</mat-button-toggle></mat-button-toggle-group></div>
      <div class="row center"><div class="grow"><app-lookup label="From airport" icon="flight_takeoff" [search]="airports" [display]="disp" [sub]="sub" [(value)]="from" [invalid]="tried() && !from()" /></div>
        <button type="button" mat-icon-button (click)="swap()" aria-label="Swap airports"><mat-icon>swap_horiz</mat-icon></button>
        <div class="grow"><app-lookup label="To airport" icon="flight_land" [search]="airports" [display]="disp" [sub]="sub" [(value)]="to" [invalid]="tried() && !to()" /></div></div>
      <div class="grid-3 mt">
        <mat-form-field appearance="outline"><mat-label>Departure</mat-label><input matInput type="date" formControlName="date" [min]="min"></mat-form-field>
        @if (f.value.trip === 'rt') { <mat-form-field appearance="outline"><mat-label>Return</mat-label><input matInput type="date" formControlName="ret" [min]="f.value.date!"><mat-error>Return must be on/after departure</mat-error></mat-form-field> }
        <mat-form-field appearance="outline"><mat-label>Cabin</mat-label><mat-select formControlName="cabin">@for (c of cabins; track c.v) {<mat-option [value]="c.v">{{ c.l }}</mat-option>}</mat-select></mat-form-field></div>
      <div class="grid-3"><mat-form-field appearance="outline"><mat-label>Adults (12+)</mat-label><mat-select formControlName="adults">@for (n of [1,2,3,4,5,6,7,8,9]; track n) {<mat-option [value]="n">{{ n }}</mat-option>}</mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Children (2–11)</mat-label><mat-select formControlName="children">@for (n of [0,1,2,3,4,5,6,7,8]; track n) {<mat-option [value]="n">{{ n }}</mat-option>}</mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Infants (&lt;2)</mat-label><mat-select formControlName="infants">@for (n of [0,1,2,3,4]; track n) {<mat-option [value]="n">{{ n }}</mat-option>}</mat-select></mat-form-field></div>
      @if (err()) { <div class="banner err">{{ err() }}</div> }
      <div class="row between center"><span class="muted small">Infants travel on an adult's lap (max one per adult). Total travellers up to 9.</span><button mat-flat-button><mat-icon>search</mat-icon>Search flights</button></div>
    </form>
    <div class="row"><div class="card grow"><div class="card-title"><mat-icon>history</mat-icon>Recent searches</div>@for (s of history(); track s.id) { <button class="link" (click)="again(s)">{{ s.label }}</button> } @empty { <span class="muted small">None yet.</span> }</div>
      <div class="card grow"><div class="card-title"><mat-icon>bolt</mat-icon>Popular routes</div>@for (r of popular; track r[0]) { <button class="link" (click)="quick(r)">{{ r[0] }} → {{ r[1] }}</button> }</div></div>
  </div>`,
  styles: `.link{display:block;background:none;border:0;color:var(--portal-accent);cursor:pointer;padding:3px 0;font-size:13px}`,
})
export class FlightSearch {
  private api = inject(Api); private router = inject(Router); private fb = inject(FormBuilder);
  min = today(); cabins = CABINS;
  f = this.fb.nonNullable.group({ trip: ['ow'], date: [plusDays(10), Validators.required], ret: [plusDays(14)], cabin: ['ECONOMY'], adults: [1], children: [0], infants: [0] });
  from = signal<any>(null); to = signal<any>(null); tried = signal(false); err = signal(''); history = signal<any[]>([]);
  popular = [['DEL', 'BOM'], ['BLR', 'DEL'], ['BOM', 'GOI'], ['HYD', 'MAA']];
  airports = (q: string) => this.api.get('/flights/airports', { q, limit: 12 }); disp = (a: any) => `${a.city} (${a.iata})`; sub = (a: any) => a.name;
  constructor() { this.api.get('/users/me/search-history', { category: 'FLIGHT', limit: 5 }).subscribe((h) => this.history.set(h)); }
  swap(): void { const a = this.from(); this.from.set(this.to()); this.to.set(a); }
  go(): void {
    this.tried.set(true); this.err.set(''); const v = this.f.getRawValue();
    if (!this.from() || !this.to()) return;
    if (this.from().iata === this.to().iata) { this.err.set('Origin and destination must differ.'); return; }
    if (v.infants > v.adults) { this.err.set('Each infant needs an adult: infants cannot exceed adults.'); return; }
    if (v.adults + v.children + v.infants > 9) { this.err.set('At most 9 travellers per booking.'); return; }
    if (v.trip === 'rt' && v.ret < v.date) { this.err.set('Return date must be on or after the departure date.'); return; }
    this.router.navigate(['/flights/results'], { queryParams: { from: this.from().iata, to: this.to().iata, date: v.date, ret: v.trip === 'rt' ? v.ret : null, cabin: v.cabin, adults: v.adults, children: v.children, infants: v.infants } });
  }
  quick(r: string[]): void { this.router.navigate(['/flights/results'], { queryParams: { from: r[0], to: r[1], date: this.f.value.date, cabin: 'ECONOMY', adults: 1, children: 0, infants: 0 } }); }
  again(s: any): void { const p = s.params; this.router.navigate(['/flights/results'], { queryParams: { from: p.from, to: p.to, date: p.date >= today() ? p.date : this.f.value.date, cabin: p.cabin ?? 'ECONOMY', adults: 1, children: 0, infants: 0 } }); }
}

@Component({
  imports: [NgTemplateOutlet, MatFormFieldModule, MatSelectModule, MatButtonModule, MatIconModule, MatSlideToggleModule, MatInputModule, RouterLink, DtPipe, DurPipe, InrPipe, PageHeader, SimBanner, Empty],
  template: `<div class="page">
    <app-page-header [title]="from() + ' → ' + to() + (ret() ? ' (round trip)' : '')" icon="flight" [subtitle]="(date() | dt:'d') + (ret() ? ' · return ' + (ret() | dt:'d') : '') + ' · ' + adults() + 'A ' + children() + 'C ' + infants() + 'I · ' + cabin().replace('_',' ')"><a mat-stroked-button routerLink="/flights"><mat-icon>edit</mat-icon>Modify</a></app-page-header>
    <app-sim-banner [text]="resp()?.disclaimer || ''" />
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <div class="layout">
      <aside class="card filt"><div class="card-title"><mat-icon>filter_alt</mat-icon>Filters</div>
        <mat-form-field appearance="outline"><mat-label>Sort by</mat-label><mat-select [value]="sort()" (selectionChange)="sort.set($event.value)"><mat-option value="price">Price</mat-option><mat-option value="departure">Departure</mat-option><mat-option value="arrival">Arrival</mat-option><mat-option value="duration">Duration</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Stops</mat-label><mat-select [value]="stops()" (selectionChange)="stops.set($event.value)"><mat-option [value]="null">Any</mat-option><mat-option [value]="0">Non-stop</mat-option><mat-option [value]="1">Up to 1 stop</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Departure</mat-label><mat-select [value]="window()" (selectionChange)="window.set($event.value)"><mat-option value="">Any time</mat-option><mat-option value="morning">Morning 05–12</mat-option><mat-option value="afternoon">Afternoon 12–17</mat-option><mat-option value="evening">Evening 17–23</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Max price (₹)</mat-label><input matInput type="number" min="0" [value]="maxPrice() ?? ''" (change)="maxPrice.set(+$any($event.target).value || null)"></mat-form-field>
        <mat-slide-toggle [checked]="refundable()" (change)="refundable.set($event.checked)">Refundable fares only</mat-slide-toggle>
      </aside>
      <section>
        @if (ret()) { <div class="card sel"><div class="small muted">Selection</div>
          <div class="row between center"><span>Onward: <b>{{ onward() ? onward().f.flight_number + ' · ' + onward().fare.fare_type + ' · ' + (onward().fare.adult_fare | inr) : 'choose a fare below' }}</b></span>
            <span>Return: <b>{{ back() ? back().f.flight_number + ' · ' + back().fare.fare_type + ' · ' + (back().fare.adult_fare | inr) : 'choose a fare below' }}</b></span>
            <button mat-flat-button (click)="continueRT()" [disabled]="!onward() || !back()">Continue<mat-icon iconPositionEnd>arrow_forward</mat-icon></button></div></div> }
        <h3 class="sec">{{ ret() ? 'Onward flights' : 'Flights' }}</h3>
        <ng-container *ngTemplateOutlet="list; context: { rows: resp()?.results ?? [], leg: 'onward' }" />
        @if (ret()) { <h3 class="sec">Return flights · {{ to() }} → {{ from() }}</h3>
          <ng-container *ngTemplateOutlet="list; context: { rows: resp()?.return_results ?? [], leg: 'return' }" /> }
        @if (loading()) { <div class="muted">Searching…</div> }
      </section></div>
    <ng-template #list let-rows="rows" let-leg="leg">
      <div class="table-wrap"><table class="rt"><thead><tr><th>Flight</th><th>Departs</th><th>Duration</th><th>Arrives</th><th class="r">From</th><th></th></tr></thead><tbody>
        @for (x of rows; track x.flight_id) {
          <tr><td><span class="dot" [style.background]="x.airline.brand_color"></span><b>{{ x.airline.name }}</b><div class="small muted">{{ x.flight_number }} · {{ x.aircraft }}</div></td>
            <td><b>{{ x.departure_at | dt:'t' }}</b><div class="small muted">{{ x.origin.iata }}</div></td><td>{{ x.duration_minutes | dur }}<div class="small muted">{{ x.stops ? x.stops + ' stop' + (x.via ? ' via ' + x.via : '') : 'Non-stop' }}</div></td>
            <td><b>{{ x.arrival_at | dt:'t' }}</b><div class="small muted">{{ x.destination.iata }}</div></td><td class="r"><b>{{ x.cheapest_fare | inr }}</b><div class="small muted">per adult</div></td>
            <td class="r"><button mat-stroked-button (click)="toggle(leg + x.flight_id)">{{ open() === leg + x.flight_id ? 'Hide fares' : 'View fares' }}</button></td></tr>
          @if (open() === leg + x.flight_id) { <tr class="fares"><td colspan="6">
            @for (c of x.cabins; track c.cabin_class) { <div class="cab"><b>{{ c.cabin_class.replace('_', ' ') }}</b> <span class="muted small">{{ c.status === 'SOLD_OUT' ? 'Sold out' : c.available_seats + ' seats left' }}</span>
              <table class="ft"><thead><tr><th>Fare</th><th>Cabin bag</th><th>Check-in</th><th>Meal</th><th>Refundable</th><th>Change fee</th><th class="r">Adult</th><th class="r">Party total</th><th></th></tr></thead><tbody>
                @for (fa of c.fares; track fa.fare_id) { <tr><td><b>{{ fa.fare_type }}</b></td><td>{{ fa.cabin_baggage_kg }} kg</td><td>{{ fa.checkin_baggage_kg }} kg</td><td>{{ fa.meal_included ? 'Included' : 'Paid' }}</td><td>{{ fa.refundable ? 'Yes' : 'No' }}</td><td>{{ fa.change_fee | inr }}</td><td class="r">{{ fa.adult_fare | inr }}</td><td class="r"><b>{{ fa.party_total | inr }}</b></td>
                  <td class="r"><button mat-flat-button [disabled]="c.status === 'SOLD_OUT'" (click)="choose(leg, x, c.cabin_class, fa)">{{ ret() ? 'Select' : 'Book' }}</button></td></tr> }</tbody></table></div> }
          </td></tr> }
        } @empty { <tr><td colspan="6">@if (!loading()) { <app-empty text="No flights found for these filters." icon="flight" /> }</td></tr> }</tbody></table></div>
    </ng-template></div>`,
  styles: `.layout{display:grid;grid-template-columns:230px 1fr;gap:14px}@media(max-width:900px){.layout{grid-template-columns:1fr}}.filt{align-self:start;display:flex;flex-direction:column;gap:2px}.rt,.ft{width:100%;border-collapse:collapse}.rt th,.ft th{background:#f4f7fb;text-align:left;padding:7px 10px;font-size:12px}.rt td,.ft td{padding:8px 10px;border-top:1px solid #edf1f6;vertical-align:middle}.r{text-align:right!important}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}.fares td{background:#fafcff}.cab{margin-bottom:10px}.sec{margin:12px 0 6px;font-size:14px}.sel{border-left:4px solid #1d4ed8}`,
})
export class FlightResults {
  from = input.required<string>(); to = input.required<string>(); date = input.required<string>(); ret = input<string>(); cabin = input('ECONOMY');
  adults = input(1); children = input(0); infants = input(0);
  private api = inject(Api); private router = inject(Router);
  sort = signal('price'); stops = signal<number | null>(null); window = signal(''); maxPrice = signal<number | null>(null); refundable = signal(false);
  resp = signal<any>(null); loading = signal(false); error = signal(''); open = signal(''); onward = signal<any>(null); back = signal<any>(null);
  constructor() {
    effect(() => {
      const w = ({ morning: ['05:00', '11:59'], afternoon: ['12:00', '16:59'], evening: ['17:00', '23:59'] } as any)[this.window()] ?? [null, null];
      const params: any = { from: this.from(), to: this.to(), date: this.date(), return_date: this.ret(), cabin: this.cabin(), adults: this.adults(), children: this.children(), infants: this.infants(), sort: this.sort(), stops: this.stops(), departure_after: w[0], departure_before: w[1], max_price: this.maxPrice(), refundable_only: this.refundable() || null };
      this.loading.set(true); this.error.set('');
      this.api.get('/flights/search', params).subscribe({ next: (r) => { this.resp.set(r); this.loading.set(false); }, error: (e) => { this.error.set(toApiError(e).message); this.resp.set(null); this.loading.set(false); } });
    });
  }
  toggle(k: string): void { this.open.set(this.open() === k ? '' : k); }
  choose(leg: string, f: any, cabin: string, fare: any): void {
    const sel = { f, cabin, fare };
    if (!this.ret()) { this.go([sel]); return; }
    if (leg === 'onward') this.onward.set(sel); else this.back.set(sel);
  }
  continueRT(): void { this.go([this.onward(), this.back()]); }
  private go(legs: any[]): void {
    const q: any = { adults: this.adults(), children: this.children(), infants: this.infants() };
    legs.forEach((l, i) => { const k = i ? 'r' : 'o'; q[k + 'flight'] = l.f.flight_id; q[k + 'date'] = l.f.flight_date; q[k + 'cabin'] = l.cabin; q[k + 'fare'] = l.fare.fare_type; q[k + 'title'] = `${l.f.airline.name} ${l.f.flight_number} · ${l.f.origin.iata} → ${l.f.destination.iata}`; });
    this.router.navigate(['/flights/book'], { queryParams: q });
  }
}

@Component({
  imports: [ReactiveFormsModule, MatStepperModule, MatButtonModule, MatIconModule, MatTabsModule, MatTooltipModule, PageHeader, SimBanner, Countdown, ContactForm, PassengerForm, QuoteTable],
  template: `<div class="page">
    <app-page-header [title]="otitle() || 'Flight booking'" icon="flight" [subtitle]="(rtitle() ? 'Return: ' + rtitle() + ' · ' : '') + adults() + ' adult(s), ' + children() + ' child(ren), ' + infants() + ' infant(s)'">
      @if (secs()) { <app-countdown [seconds]="secs()" (expired)="expired.set(true)" /> }</app-page-header>
    <app-sim-banner />
    @if (expired()) { <div class="banner err"><mat-icon>timer_off</mat-icon>Your hold expired. Go back to choose your flight and seats again.</div> }
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <mat-stepper linear #stepper>
      <mat-step label="Seats" [completed]="reserved()">
        <div class="card">
          <div class="banner info"><mat-icon>info</mat-icon>Seat selection is optional. Choose {{ seatCount() }} seat(s) per flight, or skip to have seats assigned automatically. Extra-legroom seats carry an add-on price.</div>
          @for (leg of legs(); track leg.key) {
            <div class="card-title mt"><mat-icon>airline_seat_recline_normal</mat-icon>{{ leg.title }} <span class="muted small">· {{ leg.chosen().length }} / {{ seatCount() }} selected</span></div>
            @if (leg.map(); as m) {
              <div class="seat-legend"><span style="--c:#fff">Available</span><span style="--c:#e8f0ff">Extra legroom</span><span style="--c:#1d4ed8">Selected</span><span style="--c:#cbd5e1">Taken</span></div>
              <div class="plane">@for (r of m.rows; track r.row_no) { <div class="prow"><span class="rn">{{ r.row_no }}</span>
                @for (s of r.seats; track s.id) { <button type="button" class="seat" [class.legroom]="s.extra_legroom" [class.sel]="leg.chosen().includes(s.id)" [class.booked]="s.status !== 'AVAILABLE'" [disabled]="s.status !== 'AVAILABLE'" (click)="pick(leg, s)" [matTooltip]="s.seat_number + ' · ' + s.seat_type + (s.addon_price ? ' · +' + s.addon_price : '')">{{ s.letter }}</button>
                  @if (m.aisle_after.includes(s.letter)) { <span class="aisle"></span> } }</div> }</div>
            } @else { <div class="muted">Loading seat map…</div> }
          }
          <div class="row between mt"><span></span><button mat-flat-button (click)="hold()" [disabled]="busy() || !seatsOk()">@if (busy()) { Holding… } @else { Hold &amp; continue }<mat-icon iconPositionEnd>arrow_forward</mat-icon></button></div>
        </div>
      </mat-step>
      <mat-step label="Travellers" [completed]="paxValid() && contactValid()"><div class="card">
        <div class="card-title"><mat-icon>contact_mail</mat-icon>Contact details</div><app-contact-form [group]="contact" />
        <div class="card-title mt"><mat-icon>groups</mat-icon>Travellers</div>
        <app-passenger-form [array]="pax" [labels]="labels()" [hints]="hints()" [meal]="true" [baggage]="true" [prefs]="[]" />
        <div class="row between"><button mat-button matStepperPrevious>Back</button><button mat-flat-button matStepperNext [disabled]="!(paxValid() && contactValid())">Review</button></div></div></mat-step>
      <mat-step label="Review &amp; confirm">
        @for (r of reservations(); track r.id) { <div class="card"><div class="card-title"><mat-icon>receipt_long</mat-icon>{{ r.label }}</div><app-quote [quote]="r.quote" />
          @if (r.selection?.seats?.length) { <div class="mt small">Seats: @for (s of r.selection.seats; track s.id) { <span class="tag">{{ s.label }}</span> }</div> } </div> }
        <div class="row between"><button mat-button matStepperPrevious>Back</button><button mat-flat-button (click)="confirm()" [disabled]="busy() || expired()">Confirm &amp; go to payment<mat-icon iconPositionEnd>payments</mat-icon></button></div>
      </mat-step>
    </mat-stepper></div>`,
  styles: `.plane{border:2px solid #cbd5e1;border-radius:40px 40px 8px 8px;padding:18px 20px;max-width:420px;margin:12px auto;background:#fafcff;max-height:420px;overflow:auto}.prow{display:flex;gap:5px;margin:4px 0;align-items:center;justify-content:center}.rn{width:20px;font-size:10px;color:#94a3b8}.aisle{width:22px}.seat{width:32px;height:32px;padding:0}`,
})
export class FlightBooking {
  oflight = input.required<string>(); odate = input.required<string>(); ocabin = input.required<string>(); ofare = input.required<string>(); otitle = input<string>();
  rflight = input<string>(); rdate = input<string>(); rcabin = input<string>(); rfare = input<string>(); rtitle = input<string>();
  adults = input(1); children = input(0); infants = input(0);
  private api = inject(Api); private router = inject(Router); private fb = inject(FormBuilder); private auth = inject(Auth);
  stepper = viewChild(MatStepper);
  busy = signal(false); error = signal(''); expired = signal(false); reserved = signal(false); paxValid = signal(false); contactValid = signal(false);
  reservations = signal<any[]>([]); secs = signal(0);
  contact = contactGroup(this.fb, this.auth.user()); pax = new FormArray<FormGroup>([]);
  seatCount = computed(() => Number(this.adults()) + Number(this.children()));
  legs = signal<any[]>([]);
  labels = computed(() => [...Array.from({ length: +this.adults() }, (_, i) => `Adult ${i + 1}`), ...Array.from({ length: +this.children() }, (_, i) => `Child ${i + 1}`), ...Array.from({ length: +this.infants() }, (_, i) => `Infant ${i + 1}`)]);
  hints = computed(() => [...Array.from({ length: +this.adults() }, () => 'Age 12+'), ...Array.from({ length: +this.children() }, () => 'Age 2–11'), ...Array.from({ length: +this.infants() }, () => 'Age under 2')]);
  seatsOk = computed(() => this.legs().every((l) => l.chosen().length === 0 || l.chosen().length === this.seatCount()));
  constructor() {
    this.contactValid.set(this.contact.valid);
    this.pax.statusChanges.subscribe(() => this.paxValid.set(this.pax.valid)); this.contact.statusChanges.subscribe(() => this.contactValid.set(this.contact.valid));
    effect(() => {
      const mk = (key: string, id: string, date: string, cabin: string, fare: string, title: string) => { const l: any = { key, flight: +id, date, cabin, fare, title, map: signal<any>(null), chosen: signal<number[]>([]) }; this.api.get(`/flights/${id}/seats`, { date, cabin }).subscribe((m) => l.map.set(m)); return l; };
      const out = [mk('o', this.oflight(), this.odate(), this.ocabin(), this.ofare(), this.otitle() ?? 'Onward')];
      if (this.rflight()) out.push(mk('r', this.rflight()!, this.rdate()!, this.rcabin()!, this.rfare()!, this.rtitle() ?? 'Return'));
      this.legs.set(out);
    });
    effect(() => {
      const a = +this.adults(), c = +this.children(), i = +this.infants(); this.pax.clear();
      for (let k = 0; k < a; k++) this.pax.push(passengerGroup(this.fb, { age: 30, ageMin: 12, ageMax: 120 }));
      for (let k = 0; k < c; k++) this.pax.push(passengerGroup(this.fb, { age: 8, ageMin: 2, ageMax: 11 }));
      for (let k = 0; k < i; k++) this.pax.push(passengerGroup(this.fb, { age: 1, ageMin: 0, ageMax: 1 }));
      this.paxValid.set(this.pax.valid);
    });
  }
  pick(leg: any, s: any): void { const cur: number[] = leg.chosen(); if (cur.includes(s.id)) leg.chosen.set(cur.filter((x) => x !== s.id)); else if (cur.length < this.seatCount()) leg.chosen.set([...cur, s.id]); }
  hold(): void {
    this.busy.set(true); this.error.set(''); this.expired.set(false);
    const release = this.reservations().map((r) => this.api.delete(`/reservations/${r.id}`));
    (release.length ? (forkJoin(release) as Observable<any>) : of(null)).pipe(switchMap(() => {
      const calls = this.legs().map((l, idx) => this.api.post('/flights/reservations', { flight_id: l.flight, flight_date: l.date, cabin_class: l.cabin, fare_type: l.fare, adults: +this.adults(), children: +this.children(), infants: +this.infants(), seat_ids: l.chosen().length ? l.chosen() : null, trip_leg: idx ? 'RETURN' : 'ONWARD' }));
      return forkJoin(calls);
    })).subscribe({
      next: (rs: any[]) => { this.reservations.set(rs.map((r, i) => ({ ...r, label: this.legs()[i].title }))); this.secs.set(Math.min(...rs.map((r) => r.seconds_left))); this.reserved.set(true); this.busy.set(false); setTimeout(() => this.stepper()?.next(), 60); },
      error: (e) => { this.error.set(toApiError(e).message); this.busy.set(false); this.reservations.set([]); this.reserved.set(false); this.legs().forEach((l) => { l.chosen.set([]); this.api.get(`/flights/${l.flight}/seats`, { date: l.date, cabin: l.cabin }).subscribe((m) => l.map.set(m)); }); } });
  }
  confirm(): void {
    this.busy.set(true); this.error.set('');
    const raw = this.pax.getRawValue();
    const calls = this.reservations().map((r) => {
      const seats: any[] = r.selection?.seats ?? [];
      const passengers = raw.map((g: any, i: number) => passengerPayload(g, { seat_id: seats[i]?.id ?? null }));
      return this.api.post('/flights/bookings', { reservation_id: r.id, contact: this.contact.getRawValue(), passengers, idempotency_key: `fl-${r.id}` });
    });
    forkJoin(calls).subscribe({ next: (bs: any[]) => this.router.navigate(['/checkout'], { queryParams: { bookings: bs.map((b) => b.id).join(',') } }), error: (e) => { this.error.set(toApiError(e).message); this.busy.set(false); } });
  }
}
