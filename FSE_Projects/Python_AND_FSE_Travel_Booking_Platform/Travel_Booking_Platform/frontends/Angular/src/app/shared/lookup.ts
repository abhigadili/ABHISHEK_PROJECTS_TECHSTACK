import { Component, effect, input, model } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Observable, debounceTime, distinctUntilChanged, of, startWith, switchMap } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

/** Type-ahead lookup. `value` holds the selected object (or null while the typed text is not a selection). */
@Component({
  selector: 'app-lookup',
  imports: [ReactiveFormsModule, MatAutocompleteModule, MatFormFieldModule, MatInputModule, MatIconModule],
  template: `
    <mat-form-field appearance="outline" subscriptSizing="dynamic">
      <mat-label>{{ label() }}</mat-label>
      <mat-icon matPrefix>{{ icon() }}</mat-icon>
      <input matInput [formControl]="ctrl" [matAutocomplete]="auto" [placeholder]="placeholder()" autocomplete="off" (blur)="blur()">
      <mat-autocomplete #auto="matAutocomplete" [displayWith]="show" (optionSelected)="value.set($event.option.value)" autoActiveFirstOption>
        @for (o of options(); track $index) { <mat-option [value]="o">{{ display()(o) }}@if (sub()) { <small class="muted"> · {{ sub()!(o) }}</small> }</mat-option> }
      </mat-autocomplete>
      @if (invalid()) { <mat-error>Pick a {{ label().toLowerCase() }} from the list</mat-error> }
    </mat-form-field>`,
})
export class Lookup {
  label = input.required<string>();
  icon = input('place');
  placeholder = input('Type to search');
  search = input.required<(q: string) => Observable<any[]>>();
  display = input.required<(o: any) => string>();
  sub = input<((o: any) => string) | null>(null);
  invalid = input(false);
  value = model<any>(null);
  ctrl = new FormControl<any>('');
  show = (o: any) => (o && typeof o === 'object' ? this.display()(o) : o ?? '');
  options = toSignal(this.ctrl.valueChanges.pipe(startWith(''), debounceTime(180), distinctUntilChanged(), switchMap((v) => (typeof v === 'string' ? this.search()(v) : of([])))), { initialValue: [] as any[] });
  constructor() {
    this.ctrl.valueChanges.subscribe((v) => { if (typeof v === 'string' && this.value()) this.value.set(null); });
    effect(() => { const v = this.value(); if (v && this.ctrl.value !== v) this.ctrl.setValue(v, { emitEvent: false }); });
  }
  blur(): void { if (typeof this.ctrl.value === 'string' && !this.value()) { const q = this.ctrl.value.trim().toLowerCase(); const m = this.options().find((o) => this.display()(o).toLowerCase() === q); if (m) { this.value.set(m); this.ctrl.setValue(m, { emitEvent: false }); } } }
}
