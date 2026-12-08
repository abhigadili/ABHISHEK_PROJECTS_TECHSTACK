import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import type { CrudConfig } from '@hrp/api-contract';
import { Api, CalItem, CrudPageComponent, Directory, Host, MonthCalendarComponent, PageHeaderComponent } from '@hrp/ui-angular';

@Component({
  selector: 'tl-holidays', standalone: true, imports: [FormsModule, MatButtonToggleModule, MatFormFieldModule, MatSelectModule, PageHeaderComponent, MonthCalendarComponent, CrudPageComponent],
  template: `<div class="hrp-page"><hrp-page-header title="Holidays" subtitle="Public, company and regional holidays." />
    <div class="hrp-row" style="flex-wrap:wrap"><mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:140px"><mat-label>Year</mat-label><mat-select [ngModel]="year()" (ngModelChange)="setYear($event)">@for (y of years; track y) { <mat-option [value]="y">{{ y }}</mat-option> }</mat-select></mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:220px"><mat-label>Location</mat-label><mat-select [ngModel]="loc()" (ngModelChange)="setLoc($event)"><mat-option value="">All locations</mat-option>@for (l of locs(); track l[0]) { <mat-option [value]="l[0]">{{ l[1] }}</mat-option> }</mat-select></mat-form-field>
      <mat-button-toggle-group [ngModel]="view()" (ngModelChange)="view.set($event)" hideSingleSelectionIndicator><mat-button-toggle value="calendar">Calendar</mat-button-toggle><mat-button-toggle value="list">List</mat-button-toggle>@if (hr) { <mat-button-toggle value="years">Holiday years</mat-button-toggle> }</mat-button-toggle-group></div>
    @if (view() === 'calendar') { <section class="hrp-card"><hrp-month-calendar [month]="month()" [cells]="cells()" (monthChange)="month.set($event)" /></section> }
    @else if (view() === 'years') { <hrp-crud-page [cfg]="yearsCfg" /> }
    @else { @if (cfg(); as c) { <hrp-crud-page [cfg]="c" /> } }
    @if (view() === 'calendar' && upcoming().length) { <section class="hrp-card"><h2>Upcoming</h2>@for (h of upcoming(); track h.id) { <div class="hrp-row" style="padding:4px 0"><b style="min-width:110px">{{ h.holidayDate }}</b>{{ h.name }} <span class="hrp-chip">{{ h.type }}</span></div> }</section> }</div>`,
})
export class HolidaysComponent implements OnInit {
  private api = inject(Api);
  private host = inject(Host);
  private dir = inject(Directory);
  years = [new Date().getFullYear() - 1, new Date().getFullYear(), new Date().getFullYear() + 1];
  year = signal(new Date().getFullYear());
  loc = signal('');
  view = signal<'calendar' | 'list' | 'years'>('calendar');
  upcoming = signal<any[]>([]);
  yearsCfg: CrudConfig = { title: 'Holiday years', singular: 'Holiday year', hideHeader: true, list: { path: '/api/v1/holidays/years' }, columns: [{ key: 'yearNumber', header: 'Year' }, { key: 'startDate', header: 'Start', type: 'date' }, { key: 'endDate', header: 'End', type: 'date' }, { key: 'active', header: 'Active', type: 'bool' }, { key: 'description', header: 'Description' }], fields: [{ key: 'yearNumber', label: 'Year', type: 'number', required: true }, { key: 'startDate', label: 'Start date', type: 'date', required: true }, { key: 'endDate', label: 'End date', type: 'date', required: true }, { key: 'description', label: 'Description', type: 'text', full: true }, { key: 'active', label: 'Active', type: 'bool' }], toPayload: (v) => ({ ...v, yearNumber: Number(v['yearNumber']), active: v['active'] !== false }), create: { path: '/api/v1/holidays/years' }, update: { path: (r) => `/api/v1/holidays/years/${r['id']}` } };
  month = signal(new Date().toISOString().slice(0, 7));
  rows = signal<any[]>([]);
  locs = signal<[string, string][]>([]);
  hr = this.host.ctx.session.hasRole('HR_ADMIN', 'HR_EXECUTIVE');
  cells = computed(() => { const o: Record<string, CalItem[]> = {}; for (const h of this.rows()) (o[h.holidayDate] ??= []).push({ text: h.name, tone: h.type === 'OPTIONAL' ? 'warning' : 'primary', title: `${h.name} (${h.type})` }); return o; });
  cfg = computed<CrudConfig>(() => ({ title: 'Holidays', singular: 'Holiday', hideHeader: true, canWrite: this.hr, list: { path: `/api/v1/holidays`, query: { year: this.year(), locationId: this.loc() || undefined } },
    columns: [{ key: 'holidayDate', header: 'Date', type: 'date' }, { key: 'name', header: 'Holiday' }, { key: 'type', header: 'Type' }, { key: 'description', header: 'Description' }],
    fields: [{ key: 'name', label: 'Name', type: 'text', required: true }, { key: 'holidayDate', label: 'Date', type: 'date', required: true }, { key: 'type', label: 'Type', type: 'select', options: ['MANDATORY', 'OPTIONAL', 'REGIONAL'] }, { key: 'description', label: 'Description', type: 'text', full: true }],
    toPayload: (v) => ({ name: v['name'], holidayDate: v['holidayDate'], type: v['type'] || 'MANDATORY', description: v['description'] || null, scopes: [] }), create: { path: '/api/v1/holidays' }, update: { path: (r) => `/api/v1/holidays/${r['id']}` }, remove: { path: (r) => `/api/v1/holidays/${r['id']}` } }));
  async ngOnInit() { this.locs.set(Object.entries((await this.dir.org().catch(() => null))?.locations ?? {})); await this.load(); }
  setYear(y: number) { this.year.set(y); this.month.set(`${y}-${this.month().slice(5)}`); this.load(); }
  setLoc(l: string) { this.loc.set(l); this.load(); }
  async load() {
    const cal = await this.api.safe<any>(`/api/v1/holidays/calendar/${this.year()}`, { locationId: this.loc() || undefined });
    this.rows.set(cal?.months ? (Object.values(cal.months) as any[][]).flat() : (await this.api.safe<any[]>('/api/v1/holidays', { year: this.year(), locationId: this.loc() || undefined })) ?? []);
    this.upcoming.set((await this.api.safe<any[]>('/api/v1/holidays/upcoming', { limit: 5, locationId: this.loc() || undefined })) ?? []);
  }
}
