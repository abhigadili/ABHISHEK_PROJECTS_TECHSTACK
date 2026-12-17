import { Component, inject, input, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { Api } from '../core/api';
import { InrPipe } from './ui';

export const NAME_RE = /^[A-Za-z][A-Za-z .'-]*$/;
export const PHONE_RE = /^(\+91[- ]?)?[6-9]\d{9}$/;

export function contactGroup(fb: FormBuilder, user: any): FormGroup {
  return fb.nonNullable.group({
    name: [user?.full_name ?? '', [Validators.required, Validators.minLength(2), Validators.pattern(NAME_RE)]],
    email: [user?.email ?? '', [Validators.required, Validators.email]],
    phone: [user?.phone ?? '', [Validators.required, Validators.pattern(PHONE_RE)]],
  });
}

export function passengerGroup(fb: FormBuilder, o: { age?: number; gender?: string; ageMin?: number; ageMax?: number; room?: number | null } = {}): FormGroup {
  return fb.nonNullable.group({
    full_name: ['', [Validators.required, Validators.minLength(2), Validators.pattern(NAME_RE)]],
    age: [o.age ?? 30, [Validators.required, Validators.min(o.ageMin ?? 0), Validators.max(o.ageMax ?? 120)]],
    gender: [o.gender ?? 'M', Validators.required],
    preference: [''],
    meal_preference: ['NONE'],
    extra_baggage_kg: [0, [Validators.min(0), Validators.max(30)]],
    room_index: [o.room ?? null as number | null],
  });
}

/** Strips UI-only empties so the API receives only meaningful values. */
export function passengerPayload(g: any, extra: Record<string, any> = {}): any {
  return { full_name: g.full_name.trim(), age: Number(g.age), gender: g.gender, preference: g.preference || null, meal_preference: g.meal_preference || null, extra_baggage_kg: Number(g.extra_baggage_kg || 0), room_index: g.room_index ?? null, ...extra };
}

@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  template: `<div class="grid-3" [formGroup]="group()">
    <mat-form-field appearance="outline"><mat-label>Contact name</mat-label><input matInput formControlName="name"><mat-error>Enter the contact's name</mat-error></mat-form-field>
    <mat-form-field appearance="outline"><mat-label>Email (ticket is sent here)</mat-label><input matInput type="email" formControlName="email"><mat-error>Enter a valid email</mat-error></mat-form-field>
    <mat-form-field appearance="outline"><mat-label>Mobile</mat-label><input matInput formControlName="phone" placeholder="10-digit number"><mat-error>Enter a valid Indian mobile number</mat-error></mat-form-field></div>`,
})
export class ContactForm { group = input.required<FormGroup>(); }

export interface PrefOption { value: string; label: string; }

@Component({
  selector: 'app-passenger-form',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatMenuModule],
  template: `
    @for (g of array().controls; track $index) {
      <div class="pax" [formGroup]="$any(g)">
        <div class="pax-head"><b>{{ labels()[$index] || 'Passenger ' + ($index + 1) }}</b>
          @if (seatLabels()[$index]) { <span class="tag">Seat {{ seatLabels()[$index] }}</span> }
          <span class="spacer"></span>
          @if (saved().length) { <button type="button" mat-button [matMenuTriggerFor]="m"><mat-icon>person_search</mat-icon>Fill from saved</button>
            <mat-menu #m="matMenu">@for (s of saved(); track s.id) { <button mat-menu-item (click)="fill($index, s)">{{ s.full_name }}</button> }</mat-menu> }
        </div>
        <div class="grid-3">
          <mat-form-field appearance="outline"><mat-label>Full name</mat-label><input matInput formControlName="full_name" placeholder="As on ID"><mat-error>Letters, spaces, dots and hyphens only</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Age</mat-label><input matInput type="number" formControlName="age">@if (hints()[$index]) {<mat-hint>{{ hints()[$index] }}</mat-hint>}<mat-error>Enter a valid age{{ hints()[$index] ? ' (' + hints()[$index] + ')' : '' }}</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Gender</mat-label><mat-select formControlName="gender"><mat-option value="M">Male</mat-option><mat-option value="F">Female</mat-option><mat-option value="O">Other</mat-option></mat-select></mat-form-field>
          @if (prefs().length) { <mat-form-field appearance="outline"><mat-label>{{ prefLabel() }}</mat-label><mat-select formControlName="preference"><mat-option value="">No preference</mat-option>@for (p of prefs(); track p.value) {<mat-option [value]="p.value">{{ p.label }}</mat-option>}</mat-select></mat-form-field> }
          @if (meal()) { <mat-form-field appearance="outline"><mat-label>Meal</mat-label><mat-select formControlName="meal_preference"><mat-option value="NONE">No meal</mat-option><mat-option value="VEG">Vegetarian</mat-option><mat-option value="NON_VEG">Non-vegetarian</mat-option><mat-option value="JAIN">Jain</mat-option><mat-option value="VEGAN">Vegan</mat-option></mat-select></mat-form-field> }
          @if (baggage()) { <mat-form-field appearance="outline"><mat-label>Extra baggage (kg)</mat-label><input matInput type="number" formControlName="extra_baggage_kg"><mat-hint>Priced by the airline on the review step</mat-hint><mat-error>0 to 30 kg</mat-error></mat-form-field> }
          @if (rooms() > 1) { <mat-form-field appearance="outline"><mat-label>Room</mat-label><mat-select formControlName="room_index">@for (r of roomList(); track r) {<mat-option [value]="r">Room {{ r }}</mat-option>}</mat-select></mat-form-field> }
        </div>
      </div>
    }`,
  styles: `.pax{border:1px solid var(--portal-border);border-radius:6px;padding:10px 12px 0;margin-bottom:10px;background:#fbfcfe}.pax-head{display:flex;align-items:center;gap:8px;margin-bottom:6px}`,
})
export class PassengerForm {
  array = input.required<FormArray<any>>();
  labels = input<string[]>([]);
  seatLabels = input<string[]>([]);
  hints = input<string[]>([]);
  prefs = input<PrefOption[]>([]);
  prefLabel = input('Preference');
  meal = input(false);
  baggage = input(false);
  rooms = input(1);
  saved = signal<any[]>([]);
  roomList = () => Array.from({ length: this.rooms() }, (_, i) => i + 1);
  constructor() { inject(Api).get('/users/me/passengers').subscribe({ next: (r) => this.saved.set(r), error: () => {} }); }
  fill(i: number, s: any): void {
    const age = s.date_of_birth ? Math.max(0, Math.floor((Date.now() - new Date(s.date_of_birth).getTime()) / 31557600000)) : null;
    this.array().at(i).patchValue({ full_name: s.full_name, gender: s.gender, ...(age !== null ? { age } : {}), ...(s.meal_preference ? { meal_preference: s.meal_preference } : {}) });
  }
}

@Component({
  selector: 'app-quote',
  imports: [InrPipe],
  template: `
    <div class="table-wrap"><table class="q"><thead><tr><th>Item</th><th class="r">Base</th><th class="r">Tax</th><th class="r">Fee</th><th class="r">Total</th></tr></thead>
      <tbody>@for (l of quote().lines; track $index) { <tr><td>{{ l.label }}</td><td class="r">{{ l.base | inr }}</td><td class="r">{{ l.tax | inr }}</td><td class="r">{{ l.fee | inr }}</td><td class="r">{{ l.total | inr }}</td></tr> }</tbody>
      <tfoot><tr><td><b>Total payable</b></td><td class="r">{{ quote().base_total | inr }}</td><td class="r">{{ quote().tax_total | inr }}</td><td class="r">{{ quote().fee_total | inr }}</td><td class="r grand">{{ quote().total | inr }}</td></tr></tfoot></table></div>
    <div class="muted small mt">Fees and taxes are calculated by the platform. The convenience fee is non-refundable on cancellation.</div>`,
  styles: `.q{width:100%;border-collapse:collapse;font-size:12.5px}th,td{padding:6px 10px;border-bottom:1px solid #edf1f6;text-align:left}th{background:#f4f7fb}.r{text-align:right}tfoot td{background:#f8fafc;font-weight:600}.grand{color:#1d4ed8;font-size:14px}`,
})
export class QuoteTable { quote = input.required<any>(); }
