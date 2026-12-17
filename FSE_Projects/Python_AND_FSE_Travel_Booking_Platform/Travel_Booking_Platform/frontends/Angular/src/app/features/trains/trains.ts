import { Component, computed, effect, inject, input, linkedSignal, signal, viewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { map, of } from 'rxjs';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { Notify } from '../../core/notify';
import { toApiError } from '../../core/interceptors';
import { ContactForm, PassengerForm, QuoteTable, contactGroup, passengerGroup, passengerPayload } from '../../shared/booking-kit';
import { Lookup } from '../../shared/lookup';
import { DtPipe, DurPipe, Empty, InrPipe, PageHeader, SimBanner, StatusChip, Countdown, Grid, Col, TitlePipe } from '../../shared/ui';

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const plusDays = (n: number) => new Date(Date.now() + n * 86400000 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const TRAIN_CLASSES = [{ v: '', l: 'Any class' }, { v: '1A', l: 'First AC (1A)' }, { v: '2A', l: 'AC 2 Tier (2A)' }, { v: '3A', l: 'AC 3 Tier (3A)' }, { v: 'SL', l: 'Sleeper (SL)' }, { v: 'CC', l: 'AC Chair Car (CC)' }, { v: '2S', l: 'Second Sitting (2S)' }];
export const QUOTAS = [{ v: 'GENERAL', l: 'General' }, { v: 'TATKAL', l: 'Tatkal' }, { v: 'LADIES', l: 'Ladies' }, { v: 'SENIOR_CITIZEN', l: 'Senior citizen' }];

// ===================================================================== SEARCH
@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, Lookup, PageHeader, SimBanner],
  template: `<div class="page">
    <app-page-header title="Train booking" icon="train" subtitle="Search by route and date, then choose class, quota and berths." />
    <app-sim-banner />
    <form class="card panel" [formGroup]="f" (ngSubmit)="go()">
      <div class="card-title"><mat-icon>search</mat-icon>Journey details</div>
      <div class="row center">
        <div class="grow"><app-lookup label="From station" icon="trip_origin" [search]="stations" [display]="disp" [sub]="sub" [(value)]="from" [invalid]="tried() && !from()" /></div>
        <button type="button" mat-icon-button (click)="swap()" aria-label="Swap stations"><mat-icon>swap_horiz</mat-icon></button>
        <div class="grow"><app-lookup label="To station" icon="place" [search]="stations" [display]="disp" [sub]="sub" [(value)]="to" [invalid]="tried() && !to()" /></div>
      </div>
      <div class="grid-3 mt">
        <mat-form-field appearance="outline"><mat-label>Journey date</mat-label><input matInput type="date" formControlName="date" [min]="min"><mat-error>Pick a date within the booking window</mat-error></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Class</mat-label><mat-select formControlName="cls">@for (c of classes; track c.v) {<mat-option [value]="c.v">{{ c.l }}</mat-option>}</mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Quota</mat-label><mat-select formControlName="quota">@for (q of quotas; track q.v) {<mat-option [value]="q.v">{{ q.l }}</mat-option>}</mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Passengers</mat-label><mat-select formControlName="pax">@for (n of [1,2,3,4,5,6]; track n) {<mat-option [value]="n">{{ n }}</mat-option>}</mat-select></mat-form-field>
      </div>
      <div class="row between center"><span class="muted small">Tatkal fares carry a surcharge. Bookings open up to 120 days ahead.</span><button mat-flat-button><mat-icon>search</mat-icon>Search trains</button></div>
    </form>
    <div class="row">
      <div class="card grow"><div class="card-title"><mat-icon>history</mat-icon>Recent train searches</div>
        @for (s of history(); track s.id) { <button class="link" (click)="again(s)">{{ s.label }}</button> } @empty { <span class="muted small">None yet.</span> }</div>
      <div class="card grow"><div class="card-title"><mat-icon>bolt</mat-icon>Popular routes</div>
        @for (r of popular; track r[0]) { <button class="link" (click)="quick(r)">{{ r[2] }} → {{ r[3] }}</button> }</div>
    </div></div>`,
  styles: `.link{display:block;background:none;border:0;color:var(--portal-accent);cursor:pointer;padding:3px 0;font-size:13px;text-align:left}.link:hover{text-decoration:underline}`,
})
export class TrainSearch {
  private api = inject(Api); private router = inject(Router); private fb = inject(FormBuilder);
  classes = TRAIN_CLASSES; quotas = QUOTAS; min = today();
  f = this.fb.nonNullable.group({ date: [plusDays(7), Validators.required], cls: [''], quota: ['GENERAL'], pax: [1] });
  from = signal<any>(null); to = signal<any>(null); tried = signal(false); history = signal<any[]>([]);
  popular: [string, string, string, string][] = [['NDLS', 'BCT', 'New Delhi', 'Mumbai'], ['HWH', 'NDLS', 'Howrah', 'New Delhi'], ['SBC', 'MAS', 'Bengaluru', 'Chennai'], ['MAS', 'NDLS', 'Chennai', 'New Delhi']];
  stations = (q: string) => this.api.get('/trains/stations', { q, limit: 12 });
  disp = (s: any) => `${s.city} (${s.code})`; sub = (s: any) => s.name;
  constructor() { this.api.get('/users/me/search-history', { category: 'TRAIN', limit: 5 }).subscribe((h) => this.history.set(h)); }
  swap(): void { const a = this.from(); this.from.set(this.to()); this.to.set(a); }
  go(): void {
    this.tried.set(true);
    if (this.f.invalid || !this.from() || !this.to()) return;
    const v = this.f.getRawValue();
    this.router.navigate(['/trains/results'], { queryParams: { from: this.from().code, to: this.to().code, date: v.date, cls: v.cls || null, quota: v.quota, pax: v.pax } });
  }
  quick(r: string[]): void { this.router.navigate(['/trains/results'], { queryParams: { from: r[0], to: r[1], date: this.f.value.date, quota: 'GENERAL', pax: 1 } }); }
  again(s: any): void { const p = s.params; this.router.navigate(['/trains/results'], { queryParams: { from: p.from, to: p.to, date: p.date >= today() ? p.date : this.f.value.date, quota: 'GENERAL', pax: 1 } }); }
}

// ===================================================================== RESULTS
@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatSelectModule, MatButtonModule, MatIconModule, MatSlideToggleModule, MatTooltipModule, RouterLink, DtPipe, DurPipe, InrPipe, PageHeader, SimBanner, Empty, MatInputModule],
  template: `<div class="page">
    <app-page-header [title]="(from() || '') + ' → ' + (to() || '')" icon="train" [subtitle]="(date() | dt:'d') + ' · ' + (resp()?.count ?? 0) + ' trains · ' + pax() + ' passenger(s) · ' + quota()">
      <button mat-stroked-button (click)="saveRoute()"><mat-icon>favorite_border</mat-icon>Save route</button>
      <a mat-stroked-button routerLink="/trains"><mat-icon>edit</mat-icon>Modify search</a></app-page-header>
    <app-sim-banner [text]="resp()?.disclaimer || ''" />
    <div class="layout">
      <aside class="card filt"><div class="card-title"><mat-icon>filter_alt</mat-icon>Filters</div>
        <mat-form-field appearance="outline"><mat-label>Sort by</mat-label><mat-select [value]="sort()" (selectionChange)="sort.set($event.value)"><mat-option value="departure">Departure</mat-option><mat-option value="arrival">Arrival</mat-option><mat-option value="duration">Duration</mat-option><mat-option value="price">Price</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Class</mat-label><mat-select [value]="cls()" (selectionChange)="cls.set($event.value)"><mat-option value="">Any</mat-option>@for (c of classCodes; track c) {<mat-option [value]="c">{{ c }}</mat-option>}</mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Train type</mat-label><mat-select [value]="type()" (selectionChange)="type.set($event.value)"><mat-option value="">All</mat-option>@for (t of types; track t) {<mat-option [value]="t">{{ t }}</mat-option>}</mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Departure time</mat-label><mat-select [value]="window()" (selectionChange)="window.set($event.value)"><mat-option value="">Any time</mat-option><mat-option value="morning">Morning (05:00–12:00)</mat-option><mat-option value="afternoon">Afternoon (12:00–17:00)</mat-option><mat-option value="evening">Evening (17:00–22:00)</mat-option><mat-option value="night">Night (22:00–05:00)</mat-option></mat-select></mat-form-field>
        <mat-slide-toggle [checked]="availableOnly()" (change)="availableOnly.set($event.checked)">Available seats only</mat-slide-toggle>
      </aside>
      <section>
        @if (error()) { <div class="banner err">{{ error() }}</div> }
        <div class="table-wrap"><table class="rt">
          <thead><tr><th>Train</th><th>Departure</th><th>Duration</th><th>Arrival</th><th>Classes &amp; fares (per passenger)</th></tr></thead>
          <tbody>
            @for (t of resp()?.results ?? []; track t.train_id) {
              <tr>
                <td><a [routerLink]="['/trains', t.train_id]"><b>{{ t.number }}</b> {{ t.name }}</a><div class="small muted"><span class="tag">{{ t.train_type }}</span>@if (t.pantry_available) {<span class="tag">Pantry</span>}★ {{ t.avg_rating }} ({{ t.rating_count }})</div><div class="small muted">Runs: {{ t.running_days.join(' ') }}</div></td>
                <td><b>{{ t.departure_at | dt:'t' }}</b><div class="small muted">{{ t.from_station.code }} · {{ t.departure_at | dt:'d' }}</div></td>
                <td>{{ t.duration_minutes | dur }}<div class="small muted">{{ t.distance_km }} km</div></td>
                <td><b>{{ t.arrival_at | dt:'t' }}</b><div class="small muted">{{ t.to_station.code }} · {{ t.arrival_at | dt:'d' }}</div></td>
                <td><div class="cls-row">@for (c of t.classes; track c.class_code) {
                  <button class="cls" [disabled]="c.status === 'SOLD_OUT'" [class.few]="c.status === 'FEW_SEATS'" (click)="book(t, c)" [matTooltip]="c.class_name">
                    <b>{{ c.class_code }}</b><span>{{ c.fare | inr }}</span><small>{{ c.status === 'SOLD_OUT' ? 'Sold out' : c.available_seats + ' left' }}</small></button> }</div></td>
              </tr>
            } @empty { <tr><td colspan="5">@if (loading()) { Loading trains… } @else { <app-empty text="No trains match this search. Try another date or relax the filters." icon="train" /> }</td></tr> }
          </tbody></table></div>
      </section></div></div>`,
  styles: `.layout{display:grid;grid-template-columns:230px 1fr;gap:14px}@media(max-width:900px){.layout{grid-template-columns:1fr}}.filt{align-self:start;display:flex;flex-direction:column;gap:2px}.rt{width:100%;border-collapse:collapse}.rt th{background:#f4f7fb;text-align:left;padding:8px 12px;font-size:12px}.rt td{padding:10px 12px;border-top:1px solid #edf1f6;vertical-align:top}.cls-row{display:flex;gap:8px;flex-wrap:wrap}.cls{display:flex;flex-direction:column;align-items:flex-start;border:1px solid #b8c7e0;background:#fff;border-radius:5px;padding:5px 10px;cursor:pointer;min-width:104px}.cls:hover:not(:disabled){border-color:#1d4ed8;background:#eef4ff}.cls:disabled{opacity:.5;cursor:not-allowed;background:#f1f5f9}.cls.few small{color:#b45309}.cls small{color:#15803d}`,
})
export class TrainResults {
  from = input<string>(); to = input<string>(); date = input<string>(); clsIn = input<string | undefined>(undefined, { alias: 'cls' }); cls = linkedSignal(() => this.clsIn() ?? '');
  quota = input('GENERAL'); pax = input(1);
  private api = inject(Api); private router = inject(Router); private notify = inject(Notify);
  sort = signal('departure'); type = signal(''); window = signal(''); availableOnly = signal(false);
  resp = signal<any>(null); loading = signal(false); error = signal('');
  classCodes = ['1A', '2A', '3A', 'SL', 'CC', '2S']; types = ['RAJDHANI', 'SHATABDI', 'DURONTO', 'SUPERFAST', 'MAIL', 'EXPRESS'];
  constructor() {
    effect(() => {
      const [a, b] = { morning: ['05:00', '11:59'], afternoon: ['12:00', '16:59'], evening: ['17:00', '21:59'], night: [null, null] }[this.window() as 'morning'] ?? [null, null];
      const params: any = { from: this.from(), to: this.to(), date: this.date(), class_code: this.cls() || null, passengers: this.pax(), quota: this.quota(), sort: this.sort(), train_type: this.type(), available_only: this.availableOnly() || null, departure_after: a, departure_before: b };
      if (this.window() === 'night') { params.departure_after = '22:00'; }
      if (!params.from || !params.to || !params.date) return;
      this.loading.set(true); this.error.set('');
      this.api.get('/trains/search', params).subscribe({ next: (r) => { this.resp.set(r); this.loading.set(false); }, error: (e) => { this.error.set(toApiError(e).message); this.resp.set(null); this.loading.set(false); } });
    });
  }
  book(t: any, c: any): void {
    this.router.navigate(['/trains/book'], { queryParams: { train: t.train_id, date: this.date(), from: t.from_station.id, to: t.to_station.id, fc: t.from_station.code, tc: t.to_station.code, cls: c.class_code, quota: this.quota(), pax: this.pax(), title: `${t.number} ${t.name}` } });
  }
  saveRoute(): void { this.api.post('/users/me/wishlist', { item_type: 'ROUTE', ref_key: `TRAIN:${this.from()}:${this.to()}`, label: `Train ${this.from()} → ${this.to()}`, meta: { category: 'TRAIN', from: this.from(), to: this.to() } }).subscribe({ next: () => this.notify.ok('Route saved to wishlist'), error: (e) => this.notify.error(e) }); }
}

// ===================================================================== DETAIL
@Component({
  imports: [RouterLink, MatButtonModule, MatIconModule, MatTabsModule, PageHeader, SimBanner, Grid, Empty],
  template: `<div class="page">
    @if (d(); as t) {
      <app-page-header [title]="t.number + ' · ' + t.name" icon="train" [subtitle]="t.source.name + ' → ' + t.destination.name + ' · departs ' + t.departure_time">
        <a mat-flat-button routerLink="/trains"><mat-icon>search</mat-icon>Search this route</a></app-page-header>
      <app-sim-banner />
      <div class="row">
        <div class="card grow"><div class="card-title"><mat-icon>info</mat-icon>Overview</div>
          <dl class="kv"><dt>Type</dt><dd><span class="tag">{{ t.train_type }}</span></dd><dt>Runs on</dt><dd>@for (x of t.running_days; track x) {<span class="tag">{{ x }}</span>}</dd><dt>Pantry car</dt><dd>{{ t.pantry_available ? 'Available' : 'Not available' }}</dd><dt>Rating</dt><dd>★ {{ t.avg_rating }} ({{ t.rating_count }} reviews)</dd></dl></div>
        <div class="card grow"><div class="card-title"><mat-icon>airline_seat_recline_normal</mat-icon>Classes</div>
          <app-grid [columns]="classCols" [rows]="t.classes" /></div></div>
      <div class="card"><div class="card-title"><mat-icon>route</mat-icon>Route &amp; schedule</div><app-grid [columns]="stopCols" [rows]="stops()" /></div>
      <div class="card"><div class="card-title"><mat-icon>rate_review</mat-icon>Passenger reviews</div>
        @for (r of reviews(); track r.id) { <div class="rv"><b>{{ '★'.repeat(r.rating) }}</b> {{ r.title }} <span class="muted small">— {{ r.author }}</span><div>{{ r.comment }}</div></div> } @empty { <app-empty text="No reviews yet. Reviews can be posted after a completed journey." icon="rate_review" /> }</div>
    }</div>`,
  styles: `.rv{padding:6px 0;border-bottom:1px solid #eef2f7}`,
})
export class TrainDetail {
  id = input.required<string>();
  private api = inject(Api);
  d = signal<any>(null); stops = signal<any[]>([]); reviews = signal<any[]>([]);
  classCols: Col[] = [{ key: 'class_code', label: 'Code' }, { key: 'class_name', label: 'Class' }, { key: 'is_ac', label: 'AC', type: 'bool' }, { key: 'coaches', label: 'Coaches', type: 'num' }, { key: 'seats_per_coach', label: 'Seats / coach', type: 'num' }, { key: 'base_fare', label: 'Base fare', type: 'money' }];
  stopCols: Col[] = [{ key: 'sequence', label: '#' }, { key: 'station', label: 'Station', get: (r) => `${r.station.name} (${r.station.code})` }, { key: 'arrival_time', label: 'Arrives', get: (r) => r.arrival_time ?? '—' }, { key: 'departure_time', label: 'Departs', get: (r) => r.departure_time ?? '—' }, { key: 'day', label: 'Day', type: 'num' }, { key: 'halt_minutes', label: 'Halt (min)', type: 'num' }, { key: 'distance_km', label: 'Distance (km)', type: 'num' }];
  constructor() {
    effect(() => { const id = this.id(); this.api.get(`/trains/${id}`).subscribe((r) => this.d.set(r)); this.api.get(`/trains/${id}/schedule`).subscribe((r) => this.stops.set(r)); this.api.get(`/reviews/TRAIN/${id}`).subscribe((r) => this.reviews.set(r)); });
  }
}

// ===================================================================== BOOKING WIZARD
const CHUNK: Record<string, [number, number]> = { SL: [8, 6], '3A': [8, 6], '3E': [8, 6], '2A': [6, 4], '1A': [2, 99], CC: [5, 2], '2S': [6, 3] };
const BERTH_LABEL: Record<string, string> = { LB: 'Lower', MB: 'Middle', UB: 'Upper', SL: 'Side lower', SU: 'Side upper', WS: 'Window', MS: 'Middle', AS: 'Aisle' };

@Component({
  imports: [ReactiveFormsModule, MatStepperModule, MatButtonModule, MatIconModule, MatTabsModule, MatSelectModule, MatFormFieldModule, MatSlideToggleModule, MatTooltipModule, PageHeader, SimBanner, Countdown, ContactForm, PassengerForm, QuoteTable, InrPipe, MatInputModule],
  template: `<div class="page">
    <app-page-header [title]="title() || 'Train booking'" icon="train" [subtitle]="fc() + ' → ' + tc() + ' · ' + date() + ' · class ' + cls() + ' · ' + quota()">
      @if (res()) { <app-countdown [seconds]="res().seconds_left" (expired)="expired.set(true)" /> }</app-page-header>
    <app-sim-banner [text]="av()?.disclaimer || ''" />
    @if (expired()) { <div class="banner err"><mat-icon>timer_off</mat-icon>Your hold expired. Please go back and select seats again.</div> }
    @if (error()) { <div class="banner err">{{ error() }}</div> }
    <mat-stepper linear #stepper class="wiz">
      <mat-step label="Choose seats" [completed]="!!res() && !expired()">
        <div class="card">
          <div class="row center between"><div class="row center gap-m">
            <mat-form-field appearance="outline" style="width:120px"><mat-label>Passengers</mat-label><mat-select [value]="count()" (selectionChange)="setCount($event.value)">@for (n of [1,2,3,4,5,6]; track n) {<mat-option [value]="n">{{ n }}</mat-option>}</mat-select></mat-form-field>
            <mat-slide-toggle [checked]="auto()" (change)="auto.set($event.checked); selected.set([])">Auto-assign seats</mat-slide-toggle>
            @if (auto()) { <mat-form-field appearance="outline" style="width:200px"><mat-label>Berth preference</mat-label><mat-select [value]="berthPref()" (selectionChange)="berthPref.set($event.value)">@for (b of berths; track b.v) {<mat-option [value]="b.v">{{ b.l }}</mat-option>}</mat-select></mat-form-field> }
          </div><div class="muted">Fare per passenger: <b>{{ fare() | inr }}</b></div></div>
          @if (!auto()) {
            <div class="seat-legend"><span style="--c:#fff">Available</span><span style="--c:#1d4ed8">Selected</span><span style="--c:#cbd5e1">Booked / held</span><b class="muted">{{ selected().length }} of {{ count() }} selected</b></div>
            @if (av()) {
              <mat-tab-group animationDuration="0ms" dynamicHeight>
                @for (c of av().coaches; track c.coach) {
                  <mat-tab [label]="c.coach + ' (' + freeIn(c) + ' free)'"><div class="coach">
                    @for (row of rows(c); track $index) { <div class="bay">@for (s of row; track s.id) {
                      <button type="button" class="seat" [class.sel]="isSel(s.id)" [class.booked]="s.status === 'BOOKED'" [class.held]="s.status === 'HELD'" [disabled]="s.status !== 'AVAILABLE'" (click)="toggle(s)" [matTooltip]="berthName(s.berth_type) + ' · ' + s.coach + '-' + s.seat_number">{{ s.seat_number }}<br><small>{{ s.berth_type }}</small></button>
                      @if (gapAfter(s)) { <span class="gap"></span> } }</div> }
                  </div></mat-tab> }
              </mat-tab-group> }
          } @else { <div class="banner info mt"><mat-icon>auto_awesome</mat-icon>The system will allocate {{ count() }} seat(s) together where possible, honouring your berth preference when available.</div> }
          <div class="row between mt"><span></span><button mat-flat-button (click)="hold()" [disabled]="busy() || (!auto() && selected().length !== count())">@if (busy()) { Holding… } @else { Hold seats &amp; continue }<mat-icon iconPositionEnd>arrow_forward</mat-icon></button></div>
        </div>
      </mat-step>

      <mat-step label="Passengers" [completed]="paxValid() && contactValid()">
        <div class="card">
          <div class="card-title"><mat-icon>contact_mail</mat-icon>Contact details</div><app-contact-form [group]="contact" />
          <div class="card-title mt"><mat-icon>groups</mat-icon>Passenger details</div>
          <app-passenger-form [array]="pax" [labels]="paxLabels()" [seatLabels]="seatLabels()" [hints]="paxHints()" [prefs]="prefOptions" prefLabel="Berth preference" />
          <div class="row between"><button mat-button matStepperPrevious>Back</button><button mat-flat-button matStepperNext [disabled]="!(paxValid() && contactValid())">Review booking</button></div>
        </div>
      </mat-step>

      <mat-step label="Review &amp; confirm">
        @if (res()) { <div class="card"><div class="card-title"><mat-icon>receipt_long</mat-icon>Fare summary</div><app-quote [quote]="res().quote" />
          <div class="card-title mt"><mat-icon>event_seat</mat-icon>Allocated seats</div>@for (s of res().selection.seats; track s.id) { <span class="tag">{{ s.label }}</span> }
          @if (res().selection.preference_met === false) { <div class="banner info mt">Your berth preference could not be fully met.</div> }
          <div class="row between mt"><button mat-button matStepperPrevious>Back</button><button mat-flat-button (click)="confirm()" [disabled]="busy() || expired()">Confirm &amp; go to payment<mat-icon iconPositionEnd>payments</mat-icon></button></div></div> }
      </mat-step>
    </mat-stepper></div>`,
  styles: `.coach{display:flex;flex-direction:column;gap:6px;padding:12px 6px;overflow-x:auto}.bay{display:flex;gap:4px;align-items:center;padding:4px 8px;border-bottom:1px dashed #e2e8f0}.gap{width:18px}.seat small{font-size:9px;color:#64748b}.seat.sel small{color:#dbe7ff}.wiz{background:transparent}`,
})
export class TrainBooking {
  train = input.required<string>(); date = input.required<string>(); from = input.required<string>(); to = input.required<string>(); cls = input.required<string>();
  quota = input('GENERAL'); pax0 = input(1, { alias: 'pax' }); title = input<string>(); fc = input.required<string>(); tc = input.required<string>();
  private api = inject(Api); private router = inject(Router); private fb = inject(FormBuilder); private auth = inject(Auth);
  stepper = viewChild(MatStepper);
  av = signal<any>(null); res = signal<any>(null); selected = signal<number[]>([]); count = signal(1); auto = signal(false); berthPref = signal('NO_PREFERENCE');
  busy = signal(false); error = signal(''); expired = signal(false);
  berths = [{ v: 'NO_PREFERENCE', l: 'No preference' }, { v: 'LOWER', l: 'Lower' }, { v: 'MIDDLE', l: 'Middle' }, { v: 'UPPER', l: 'Upper' }, { v: 'SIDE_LOWER', l: 'Side lower' }, { v: 'SIDE_UPPER', l: 'Side upper' }, { v: 'WINDOW', l: 'Window' }, { v: 'AISLE', l: 'Aisle' }];
  prefOptions = this.berths.slice(1).map((b) => ({ value: b.v, label: b.l }));
  contact = contactGroup(this.fb, this.auth.user());
  pax = new FormArray<FormGroup>([]);
  paxValid = signal(false); contactValid = signal(this.contact.valid);
  fare = computed(() => this.av()?.classes?.find((c: any) => c.class_code === this.cls())?.fare ?? 0);
  seatLabels = computed(() => (this.res()?.selection?.seats ?? []).map((s: any) => s.label));
  paxLabels = computed(() => Array.from({ length: this.count() }, (_, i) => `Passenger ${i + 1}`));
  paxHints = computed(() => Array.from({ length: this.count() }, () => 'Age 5–120'));
  constructor() {
    this.pax.statusChanges.subscribe(() => this.paxValid.set(this.pax.valid)); this.contact.statusChanges.subscribe(() => this.contactValid.set(this.contact.valid));
    effect(() => { this.count.set(Number(this.pax0())); this.syncPax(); });
    effect(() => this.api.get(`/trains/${this.train()}/availability`, { date: this.date(), from: this.fromCode(), to: this.toCode(), class_code: this.cls(), quota: this.quota() }).subscribe({ next: (r) => this.av.set(r), error: (e) => this.error.set(toApiError(e).message) }));
  }
  fromCode(): string { return this.fc(); }
  toCode(): string { return this.tc(); }
  syncPax(): void { while (this.pax.length < this.count()) this.pax.push(passengerGroup(this.fb, { age: 30, ageMin: 5, ageMax: 120 })); while (this.pax.length > this.count()) this.pax.removeAt(this.pax.length - 1); this.paxValid.set(this.pax.valid); }
  setCount(n: number): void { this.count.set(n); this.selected.set(this.selected().slice(0, n)); this.syncPax(); }
  rows(c: any): any[][] { const [size] = CHUNK[this.cls()] ?? [8]; const out: any[][] = []; for (let i = 0; i < c.seats.length; i += size) out.push(c.seats.slice(i, i + size)); return out; }
  gapAfter(s: any): boolean { const [size, main] = CHUNK[this.cls()] ?? [8, 6]; return ((s.seat_number - 1) % size) + 1 === main && size > main; }
  freeIn(c: any): number { return c.seats.filter((s: any) => s.status === 'AVAILABLE').length; }
  berthName(b: string): string { return BERTH_LABEL[b] ?? b; }
  isSel(id: number): boolean { return this.selected().includes(id); }
  toggle(s: any): void { const cur = this.selected(); if (cur.includes(s.id)) this.selected.set(cur.filter((x) => x !== s.id)); else if (cur.length < this.count()) this.selected.set([...cur, s.id]); }

  hold(): void {
    this.busy.set(true); this.error.set(''); this.expired.set(false);
    const release$ = this.res() ? this.api.delete(`/reservations/${this.res().id}`) : of(null);
    release$.subscribe({ next: () => {
      const body: any = { train_id: +this.train(), journey_date: this.date(), from_station_id: +this.from(), to_station_id: +this.to(), class_code: this.cls(), quota: this.quota() };
      if (this.auto()) { body.passenger_count = this.count(); body.berth_preference = this.berthPref(); } else body.seat_ids = this.selected();
      this.api.post('/trains/reservations', body).subscribe({ next: (r) => { this.res.set(r); this.busy.set(false); setTimeout(() => this.stepper()?.next(), 60); }, error: (e) => { this.error.set(toApiError(e).message); this.busy.set(false); this.res.set(null); this.refreshSeats(); } });
    }, error: () => { this.res.set(null); this.busy.set(false); } });
  }
  refreshSeats(): void { this.api.get(`/trains/${this.train()}/availability`, { date: this.date(), from: this.fromCode(), to: this.toCode(), class_code: this.cls(), quota: this.quota() }).subscribe((r) => { this.av.set(r); this.selected.set([]); }); }
  confirm(): void {
    this.busy.set(true); this.error.set('');
    const passengers = this.pax.getRawValue().map((g: any, i: number) => passengerPayload(g, { seat_id: this.res().selection.seats[i]?.id ?? null, meal_preference: null, extra_baggage_kg: 0 }));
    this.api.post('/trains/bookings', { reservation_id: this.res().id, contact: this.contact.getRawValue(), passengers, idempotency_key: `train-${this.res().id}` }).subscribe({
      next: (b) => this.router.navigate(['/checkout'], { queryParams: { bookings: b.id } }), error: (e) => { this.error.set(toApiError(e).message); this.busy.set(false); } });
  }
}
