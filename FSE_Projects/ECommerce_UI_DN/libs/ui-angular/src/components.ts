import { ChangeDetectionStrategy, Component, ContentChild, ElementRef, EventEmitter, HostListener, Input, Output, Pipe, PipeTransform, TemplateRef, inject, signal, computed, OnInit, OnDestroy, AfterViewInit, input, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';
import { iconSvg, statusLabel, statusTone, passwordStrength } from '@ecom/ui-core';
import { Host } from './host';

/** `{{ 'English text' | t }}` — impure on purpose: re-evaluated on every change detection so a locale switch updates the view. */
@Pipe({ name: 't', standalone: true, pure: false })
export class TPipe implements PipeTransform { private h = inject(Host); transform(text: string, vars?: Record<string, string | number>) { return this.h.t(text, vars); } }

@Pipe({ name: 'html', standalone: true })
export class HtmlPipe implements PipeTransform { private s = inject(DomSanitizer); transform(v: string | null | undefined): SafeHtml { return this.s.bypassSecurityTrustHtml(v || ''); } }

@Component({ selector: 'ecom-icon', standalone: true, imports: [HtmlPipe], changeDetection: ChangeDetectionStrategy.OnPush, template: `<span [innerHTML]="svg() | html" style="display:inline-flex"></span>` })
export class IconComponent { name = input.required<string>(); size = input(20); svg = computed(() => iconSvg(this.name(), this.size())); }

@Component({ selector: 'ecom-spinner', standalone: true, template: `<span class="spinner" role="status" aria-label="Loading"></span>` })
export class SpinnerComponent {}

@Component({ selector: 'ecom-empty', standalone: true, imports: [IconComponent, TPipe], template: `<div class="empty"><div class="big"><ecom-icon [name]="icon()" [size]="48"/></div><h3>{{ title() | t }}</h3><p>{{ text() | t }}</p><ng-content/></div>` })
export class EmptyComponent { icon = input('box'); title = input('Nothing here yet'); text = input(''); }

@Component({ selector: 'ecom-status', standalone: true, template: `<span class="badge" [class]="tone()">{{ label() }}</span>` })
export class StatusComponent { value = input<string | null | undefined>(''); tone = computed(() => 'badge ' + statusTone(this.value())); label = computed(() => statusLabel(this.value())); private h = inject(Host); }

@Component({ selector: 'ecom-page-header', standalone: true, imports: [TPipe], template: `<div class="row mb-2"><div><h1 style="margin:0">{{ title() | t }}</h1>@if (subtitle()) { <div class="muted">{{ subtitle() | t }}</div> }</div><span class="spacer"></span><ng-content/></div>` })
export class PageHeaderComponent { title = input.required<string>(); subtitle = input(''); }

@Component({ selector: 'ecom-stat', standalone: true, imports: [IconComponent, TPipe], template: `<div class="card"><div class="row nowrap"><div class="stat"><span class="label">{{ label() | t }}</span><span class="value">{{ value() }}</span>@if (hint()) { <span class="hint">{{ hint() }}</span> }</div><span class="spacer"></span>@if (icon()) { <span class="stat-icon"><ecom-icon [name]="icon()" /></span> }</div></div>` })
export class StatComponent { label = input.required<string>(); value = input.required<string | number>(); hint = input(''); icon = input(''); }

@Component({ selector: 'ecom-chart', standalone: true, imports: [HtmlPipe], template: `<div [innerHTML]="svg() | html"></div>` })
export class ChartComponent { svg = input.required<string>(); }

@Component({ selector: 'ecom-pager', standalone: true, imports: [TPipe, IconComponent], template: `
<div class="pager"><span class="muted small">{{ 'Showing {from}-{to} of {total}' | t: { from: from(), to: to(), total: total() } }}</span>
<div class="pages"><button class="btn sm icon" [disabled]="page() <= 1" (click)="go(page() - 1)" [attr.aria-label]="'Previous page' | t"><ecom-icon name="chevronLeft" [size]="16"/></button>
@for (p of pages(); track $index) { @if (p === 0) { <span class="muted" style="padding:0 6px">…</span> } @else { <button class="btn sm" [class.primary]="p === page()" (click)="go(p)">{{ p }}</button> } }
<button class="btn sm icon" [disabled]="page() >= totalPages()" (click)="go(page() + 1)" [attr.aria-label]="'Next page' | t"><ecom-icon name="chevronRight" [size]="16"/></button></div></div>` })
export class PagerComponent {
  page = input.required<number>(); pageSize = input.required<number>(); total = input.required<number>(); pageChange = output<number>();
  totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  from = computed(() => (this.total() ? (this.page() - 1) * this.pageSize() + 1 : 0)); to = computed(() => Math.min(this.total(), this.page() * this.pageSize()));
  pages = computed(() => { const n = this.totalPages(), p = this.page(); const s = new Set([1, n, p, p - 1, p + 1]); const arr = [...s].filter((x) => x >= 1 && x <= n).sort((a, b) => a - b); const out: number[] = []; arr.forEach((x, i) => { if (i && x - arr[i - 1] > 1) out.push(0); out.push(x); }); return out; });
  go(p: number) { if (p >= 1 && p <= this.totalPages() && p !== this.page()) this.pageChange.emit(p); }
}

/** Modal dialog with focus trap, Escape to close and focus restore. Slots: default = body, [footer] = actions. */
@Component({ selector: 'ecom-dialog', standalone: true, imports: [IconComponent, TPipe], template: `
<div class="overlay" (mousedown)="backdrop($event)"><div class="dialog" [class.wide]="size() === 'wide'" [class.xl]="size() === 'xl'" role="dialog" aria-modal="true" [attr.aria-label]="title() | t" #box>
<div class="dialog-head"><h3>{{ title() | t }}</h3><ng-content select="[head]"/><button class="btn ghost icon sm" (click)="closed.emit()" [attr.aria-label]="'Close' | t"><ecom-icon name="close" [size]="18"/></button></div>
<div class="dialog-body"><ng-content/></div><div class="dialog-foot"><ng-content select="[footer]"/></div></div></div>` })
export class DialogComponent implements AfterViewInit, OnDestroy {
  title = input.required<string>(); size = input<'' | 'wide' | 'xl'>(''); closed = output<void>();
  private el = inject(ElementRef<HTMLElement>); private prev: HTMLElement | null = document.activeElement as HTMLElement | null;
  ngAfterViewInit() { const f = this.focusables(); (f[0] ?? this.el.nativeElement.querySelector('.dialog'))?.focus?.(); }
  ngOnDestroy() { this.prev?.focus?.(); }
  focusables(): HTMLElement[] { return Array.from(this.el.nativeElement.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')); }
  backdrop(e: MouseEvent) { if ((e.target as HTMLElement).classList.contains('overlay')) this.closed.emit(); }
  @HostListener('document:keydown', ['$event']) key(e: KeyboardEvent) {
    if (e.key === 'Escape') { this.closed.emit(); return; }
    if (e.key !== 'Tab') return; const f = this.focusables(); if (!f.length) return; const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
}

@Component({ selector: 'ecom-confirm', standalone: true, imports: [DialogComponent, TPipe], template: `<ecom-dialog [title]="title()" (closed)="no.emit()"><p>{{ message() | t }}</p><ng-container footer><button class="btn" (click)="no.emit()">{{ 'Cancel' | t }}</button><button class="btn" [class.danger]="danger()" [class.primary]="!danger()" (click)="yes.emit()">{{ confirmText() | t }}</button></ng-container></ecom-dialog>` })
export class ConfirmComponent { title = input('Are you sure?'); message = input.required<string>(); confirmText = input('Confirm'); danger = input(false); yes = output<void>(); no = output<void>(); }

export interface Col<T = any> { key: string; label: string; sortable?: boolean; align?: 'right' | 'center'; format?: (row: T) => string; html?: (row: T) => string; width?: string; hideSm?: boolean }
@Component({ selector: 'ecom-table', standalone: true, imports: [NgTemplateOutlet, TPipe, HtmlPipe, IconComponent], template: `
<div class="table-wrap"><table class="table"><thead><tr>@for (c of columns(); track c.key) { <th [class.sortable]="c.sortable" [style.text-align]="c.align" [style.width]="c.width" (click)="c.sortable && sortBy.emit(c.key)" [attr.aria-sort]="sort() === c.key ? (desc() ? 'descending' : 'ascending') : null">{{ c.label | t }} @if (c.sortable && sort() === c.key) { <ecom-icon [name]="desc() ? 'chevron' : 'chevron'" [size]="12"/> }</th> }@if (actions) { <th></th> }</tr></thead>
<tbody>@if (loading()) { @for (i of [1,2,3,4,5]; track i) { <tr><td [attr.colspan]="columns().length + (actions ? 1 : 0)"><div class="skeleton" style="height:22px"></div></td></tr> } }
@else { @for (r of rows(); track $index) { <tr [style.cursor]="clickable() ? 'pointer' : null" (click)="rowClick.emit(r)">@for (c of columns(); track c.key) { <td [style.text-align]="c.align" [attr.data-label]="c.label | t">@if (c.html) { <span [innerHTML]="c.html(r) | html"></span> } @else { {{ c.format ? c.format(r) : r[c.key] }} }</td> }@if (actions) { <td class="right nowrap actions-cell" (click)="$event.stopPropagation()"><ng-container [ngTemplateOutlet]="actions" [ngTemplateOutletContext]="{ $implicit: r }"/></td> }</tr> }
@if (!rows().length) { <tr><td [attr.colspan]="columns().length + (actions ? 1 : 0)"><div class="empty"><h3>{{ emptyText() | t }}</h3></div></td></tr> } }</tbody></table></div>` })
export class TableComponent<T = any> {
  columns = input.required<Col<T>[]>(); rows = input.required<any[]>(); loading = input(false); sort = input(''); desc = input(false); clickable = input(false); emptyText = input('No records found');
  sortBy = output<string>(); rowClick = output<any>(); @ContentChild('actions') actions?: TemplateRef<{ $implicit: T }>;
}

export type FieldType = 'text' | 'email' | 'password' | 'number' | 'select' | 'textarea' | 'checkbox' | 'url' | 'tel' | 'multicheck';
export interface Field { key: string; label: string; type?: FieldType; options?: { value: string | number | boolean; label: string }[]; required?: boolean; min?: number; max?: number; minLength?: number; maxLength?: number; pattern?: string; hint?: string; full?: boolean; placeholder?: string; show?: (m: Record<string, any>) => boolean; step?: string; rows?: number; autocomplete?: string; disabled?: boolean }
/** Schema-driven form body: renders labelled controls with inline, translated validation messages. */
@Component({ selector: 'ecom-form', standalone: true, imports: [FormsModule, TPipe], template: `
<div class="form-grid">@for (f of fields(); track f.key) { @if (!f.show || f.show(model())) {
<div class="field" [class.full]="f.full || f.type === 'textarea'"><label [for]="id + f.key">{{ f.label | t }}@if (f.required) { <span aria-hidden="true"> *</span> }</label>
@switch (f.type) {
 @case ('select') { <select class="select" [id]="id + f.key" [ngModel]="model()[f.key]" (ngModelChange)="set(f.key, $event)" [class.invalid]="err(f)" [disabled]="!!f.disabled"><option [ngValue]="''" disabled>{{ 'Select…' | t }}</option>@for (o of f.options; track o.value) { <option [ngValue]="o.value">{{ o.label | t }}</option> }</select> }
 @case ('textarea') { <textarea class="textarea" [id]="id + f.key" [rows]="f.rows || 4" [ngModel]="model()[f.key]" (ngModelChange)="set(f.key, $event)" [class.invalid]="err(f)" [placeholder]="f.placeholder || ''" [disabled]="!!f.disabled"></textarea> }
 @case ('multicheck') { <div class="check-group" role="group" [attr.aria-label]="f.label | t">@for (o of f.options; track o.value) { <label class="check"><input type="checkbox" [checked]="has(f.key, o.value)" (change)="toggle(f.key, o.value, $any($event.target).checked)"/> <span>{{ o.label | t }}</span></label> }</div> }
 @case ('checkbox') { <label class="check"><input type="checkbox" [id]="id + f.key" [ngModel]="model()[f.key]" (ngModelChange)="set(f.key, $event)"/> {{ f.hint || f.label | t }}</label> }
 @default { <input class="input" [id]="id + f.key" [type]="f.type || 'text'" [ngModel]="model()[f.key]" (ngModelChange)="set(f.key, f.type === 'number' ? ($event === '' || $event === null ? null : +$event) : $event)" [class.invalid]="err(f)" [placeholder]="f.placeholder || ''" [attr.min]="f.min" [attr.max]="f.max" [attr.step]="f.step" [attr.autocomplete]="f.autocomplete" [disabled]="!!f.disabled"/> }
}
@if (err(f); as e) { <span class="error" role="alert">{{ e | t }}</span> } @else if (f.hint && f.type !== 'checkbox') { <span class="hint">{{ f.hint | t }}</span> }</div> } }</div>` })
export class FormComponent {
  fields = input.required<Field[]>(); model = input.required<Record<string, any>>(); touched = input(false); changed = output<Record<string, any>>(); id = 'f' + Math.random().toString(36).slice(2, 7) + '-';
  set(k: string, v: unknown) { this.model()[k] = v; this.changed.emit(this.model()); }
  has(k: string, v: any) { const a = this.model()[k]; return Array.isArray(a) && a.includes(v); }
  toggle(k: string, v: any, on: boolean) { const a: any[] = Array.isArray(this.model()[k]) ? [...this.model()[k]] : []; const i = a.indexOf(v); if (on && i < 0) a.push(v); if (!on && i >= 0) a.splice(i, 1); this.set(k, a); }
  err(f: Field): string | null { return this.touched() ? validateField(f, this.model()[f.key]) : null; }
}
export function validateField(f: Field, v: any): string | null {
  const empty = v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
  if (f.required && (empty || v === false && f.type === 'checkbox')) return 'This field is required';
  if (empty) return null;
  if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v))) return 'Enter a valid e-mail address';
  if (f.minLength && String(v).length < f.minLength) return 'Too short';
  if (f.maxLength && String(v).length > f.maxLength) return 'Too long';
  if (f.type === 'number') { if (isNaN(+v)) return 'Enter a number'; if (f.min !== undefined && +v < f.min) return 'Value is too small'; if (f.max !== undefined && +v > f.max) return 'Value is too large'; }
  if (f.pattern && !new RegExp(f.pattern).test(String(v))) return 'Invalid format';
  return null;
}
export const validateAll = (fields: Field[], m: Record<string, any>) => fields.filter((f) => !f.show || f.show(m)).some((f) => validateField(f, m[f.key]));

/** Create/edit dialog around <ecom-form>; `submit` receives the model and returns a promise — errors are shown inline. */
@Component({ selector: 'ecom-form-dialog', standalone: true, imports: [DialogComponent, FormComponent, TPipe], template: `
<ecom-dialog [title]="title()" [size]="size()" (closed)="closed.emit()"><form (ngSubmit)="go()" id="fd" novalidate (submit)="$event.preventDefault(); go()"><ng-content select="[before]"/><ecom-form [fields]="fields()" [model]="model" [touched]="touched()"/><ng-content select="[after]"/>@if (error()) { <div class="alert err mt-2" role="alert"><div class="grow">{{ error() }}</div></div> }</form>
<ng-container footer><button class="btn" type="button" (click)="closed.emit()">{{ 'Cancel' | t }}</button><button class="btn primary" type="button" [disabled]="busy()" (click)="go()">@if (busy()) { <span class="spinner"></span> } {{ submitText() | t }}</button></ng-container></ecom-dialog>` })
export class FormDialogComponent implements OnInit {
  title = input.required<string>(); fields = input.required<Field[]>(); value = input<Record<string, any>>({}); submitText = input('Save'); size = input<'' | 'wide'>(''); submit = input.required<(v: Record<string, any>) => Promise<unknown>>(); closed = output<void>(); saved = output<unknown>();
  model: Record<string, any> = {}; touched = signal(false); busy = signal(false); error = signal('');
  ngOnInit() { this.model = { ...Object.fromEntries(this.fields().map((f) => [f.key, f.type === 'checkbox' ? false : f.type === 'select' ? '' : ''])), ...this.value() }; }
  async go() {
    this.touched.set(true); if (validateAll(this.fields(), this.model)) return; this.busy.set(true); this.error.set('');
    try { this.saved.emit(await this.submit()(this.model)); } catch (e: any) { this.error.set(e?.message || 'Something went wrong'); } finally { this.busy.set(false); }
  }
}

@Component({ selector: 'ecom-strength', standalone: true, imports: [TPipe], template: `<div class="strength" aria-hidden="true"><i [style.width.%]="s().score * 20" [style.background]="s().color"></i></div><span class="small muted">{{ s().label | t }}</span>` })
export class StrengthComponent { value = input(''); s = computed(() => passwordStrength(this.value())); }

export const UI_COMPONENTS = [TPipe, HtmlPipe, IconComponent, SpinnerComponent, EmptyComponent, StatusComponent, PageHeaderComponent, StatComponent, ChartComponent, PagerComponent, DialogComponent, ConfirmComponent, TableComponent, FormComponent, FormDialogComponent, StrengthComponent] as const;
