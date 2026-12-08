import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Subject, debounceTime, distinctUntilChanged, from, switchMap } from 'rxjs';
import { Directory, DirEntry } from './directory';

@Component({
  selector: 'hrp-employee-picker', standalone: true, imports: [FormsModule, MatAutocompleteModule, MatFormFieldModule, MatInputModule],
  template: `<mat-form-field appearance="outline" style="width:100%" [subscriptSizing]="'dynamic'">
    <mat-label>{{ label }}</mat-label>
    <input matInput [ngModel]="text()" (ngModelChange)="onType($event)" [matAutocomplete]="auto" [disabled]="disabled" autocomplete="off" />
    <mat-autocomplete #auto="matAutocomplete" (optionSelected)="pick($event.option.value)">
      @for (o of options(); track o.id) { <mat-option [value]="o">{{ o.fullName }} <small style="opacity:.6">({{ o.employeeCode }})</small></mat-option> }
    </mat-autocomplete>
    @if (error) { <mat-error>{{ error }}</mat-error> }
  </mat-form-field>`,
})
export class EmployeePickerComponent implements OnChanges {
  private dir = inject(Directory);
  @Input() label = 'Employee';
  @Input() value: string | null | undefined;
  @Input() disabled = false;
  @Input() error = '';
  @Output() valueChange = new EventEmitter<string | null>();
  text = signal('');
  options = signal<DirEntry[]>([]);
  private q$ = new Subject<string>();
  constructor() {
    this.q$.pipe(debounceTime(250), distinctUntilChanged(), switchMap((q) => from(this.dir.search(q, 15)))).subscribe((p) => this.options.set(p.content));
    this.q$.next('');
  }
  async ngOnChanges(c: SimpleChanges) {
    if (c['value']) this.text.set(this.value ? await this.dir.name(this.value) : '');
  }
  onType(v: string | DirEntry) {
    if (typeof v !== 'string') return;
    this.text.set(v);
    this.q$.next(v);
    if (!v) this.valueChange.emit(null);
  }
  pick(o: DirEntry) {
    this.text.set(o.fullName);
    this.valueChange.emit(o.id);
  }
}
