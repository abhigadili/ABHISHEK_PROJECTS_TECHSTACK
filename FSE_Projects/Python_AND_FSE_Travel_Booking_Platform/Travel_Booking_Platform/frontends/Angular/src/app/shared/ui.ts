import { NgTemplateOutlet } from '@angular/common';
import { Component, Injectable, booleanAttribute, OnDestroy, Pipe, PipeTransform, TemplateRef, computed, contentChild, effect, inject, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { Api, Dict } from '../core/api';
import { Notify } from '../core/notify';

// ---------------------------------------------------------------- pipes (display formatting only)
@Pipe({ name: 'inr' })
export class InrPipe implements PipeTransform {
  transform(v: number | string | null | undefined): string {
    if (v === null || v === undefined || v === '') return '—';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(Number(v));
  }
}
@Pipe({ name: 'dt' })
export class DtPipe implements PipeTransform {
  transform(v: string | null | undefined, mode: 'dt' | 'd' | 't' = 'dt'): string {
    if (!v) return '—';
    const d = new Date(v);
    if (isNaN(d.getTime())) return v;
    const o: Intl.DateTimeFormatOptions = mode === 'd' ? { day: '2-digit', month: 'short', year: 'numeric' } : mode === 't' ? { hour: '2-digit', minute: '2-digit', hour12: false } : { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false };
    return new Intl.DateTimeFormat('en-GB', o).format(d);
  }
}
@Pipe({ name: 'dur' })
export class DurPipe implements PipeTransform {
  transform(m: number | null | undefined): string { return m == null ? '—' : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`; }
}
@Pipe({ name: 'title' })
export class TitlePipe implements PipeTransform {
  transform(v: string | null | undefined): string { return (v ?? '').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()); }
}

// ---------------------------------------------------------------- status chip
const GOOD = ['CONFIRMED', 'SUCCESS', 'PAID', 'REFUNDED', 'COMPLETED', 'ACTIVE', 'PROCESSED', 'AVAILABLE', 'CHECKED_OUT'];
const WARN = ['PENDING_PAYMENT', 'PAYMENT_PROCESSING', 'INITIATED', 'PROCESSING', 'REFUND_PENDING', 'PARTIALLY_CANCELLED', 'PARTIALLY_REFUNDED', 'CANCEL_REQUESTED', 'HELD', 'UNPAID', 'CREATED', 'FEW_SEATS', 'CHECKED_IN', 'REVERSED', 'RECEIVED'];
@Component({
  selector: 'app-status',
  template: `<span class="chip" [class.good]="tone() === 'good'" [class.warn]="tone() === 'warn'" [class.bad]="tone() === 'bad'">{{ label() }}</span>`,
  styles: `.chip{display:inline-block;padding:1px 9px;border-radius:3px;font-size:11px;font-weight:600;letter-spacing:.02em;background:#e5e9f0;color:#334155;white-space:nowrap}.good{background:#dcf3e3;color:#14532d}.warn{background:#fdf0cf;color:#7a4a00}.bad{background:#fbe0e0;color:#8a1c1c}`,
})
export class StatusChip {
  value = input<string | null | undefined>('');
  tone = computed(() => { const v = (this.value() ?? '').toUpperCase(); return GOOD.includes(v) ? 'good' : WARN.includes(v) ? 'warn' : ['FAILED', 'EXPIRED', 'CANCELLED', 'SOLD_OUT', 'REJECTED', 'REVERSED_X'].includes(v) ? 'bad' : ''; });
  label = computed(() => (this.value() ?? '').replace(/_/g, ' '));
}

// ---------------------------------------------------------------- banners
@Component({
  selector: 'app-sim-banner',
  imports: [MatIconModule],
  template: `<div class="banner sim"><mat-icon>science</mat-icon><div><b>{{ title() }}</b> {{ text() }}</div></div>`,
})
export class SimBanner {
  title = input('Simulated data.');
  text = input('Availability and fares are demonstration data generated locally. No real operator inventory is connected.');
}

@Component({
  selector: 'app-page-header',
  imports: [MatIconModule],
  template: `<div class="ph"><div><h2><mat-icon>{{ icon() }}</mat-icon>{{ title() }}</h2>@if (subtitle()) {<div class="muted small">{{ subtitle() }}</div>}</div><div class="spacer"></div><ng-content /></div>`,
  styles: `.ph{display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap}h2{font-size:19px;display:flex;align-items:center;gap:8px}h2 mat-icon{color:var(--portal-accent)}`,
})
export class PageHeader {
  title = input.required<string>();
  icon = input('chevron_right');
  subtitle = input('');
}

@Component({
  selector: 'app-empty',
  imports: [MatIconModule],
  template: `<div class="e"><mat-icon>{{ icon() }}</mat-icon><div>{{ text() }}</div><ng-content /></div>`,
  styles: `.e{text-align:center;padding:34px 10px;color:#5b6b82}.e mat-icon{font-size:38px;width:38px;height:38px;opacity:.5}`,
})
export class Empty {
  text = input('Nothing to show yet.');
  icon = input('inbox');
}

// ---------------------------------------------------------------- hold countdown
@Component({
  selector: 'app-countdown',
  imports: [MatIconModule],
  template: `<span class="cd" [class.low]="left() < 120"><mat-icon>timer</mat-icon>{{ label() }}</span>`,
  styles: `.cd{display:inline-flex;align-items:center;gap:4px;font-weight:600;color:#1e3a8a;background:#e9f1fe;border-radius:4px;padding:2px 10px}.cd mat-icon{font-size:16px;width:16px;height:16px}.low{background:#fdecec;color:#8a1c1c}`,
})
export class Countdown implements OnDestroy {
  seconds = input.required<number>();
  expired = output<void>();
  left = signal(0);
  private t: ReturnType<typeof setInterval> | null = null;
  private end = 0;
  label = computed(() => (this.left() <= 0 ? 'Hold expired' : `Held for ${Math.floor(this.left() / 60)}:${String(this.left() % 60).padStart(2, '0')}`));
  constructor() {
    effect(() => {
      this.end = Date.now() + this.seconds() * 1000;
      this.tick();
      if (this.t) clearInterval(this.t);
      this.t = setInterval(() => this.tick(), 1000);
    });
  }
  private tick(): void { const l = Math.max(0, Math.round((this.end - Date.now()) / 1000)); const was = this.left(); this.left.set(l); if (l === 0 && was > 0) this.expired.emit(); }
  ngOnDestroy(): void { if (this.t) clearInterval(this.t); }
}

// ---------------------------------------------------------------- generic data grid
export interface Col { key: string; label: string; type?: 'text' | 'money' | 'date' | 'chip' | 'num' | 'bool'; get?: (r: any) => any; sortable?: boolean; cls?: string; }

@Component({
  selector: 'app-grid',
  imports: [MatTableModule, MatSortModule, MatPaginatorModule, MatProgressBarModule, NgTemplateOutlet, InrPipe, DtPipe, StatusChip, MatIconModule],
  template: `
    <div class="table-wrap">
      @if (loading()) { <mat-progress-bar mode="indeterminate" /> }
      <table mat-table [dataSource]="sorted()" matSort (matSortChange)="sort.set($event)" class="full">
        @for (c of columns(); track c.key) {
          <ng-container [matColumnDef]="c.key">
            <th mat-header-cell *matHeaderCellDef [mat-sort-header]="c.key" [disabled]="c.sortable === false" [class.right]="c.type === 'money' || c.type === 'num'">{{ c.label }}</th>
            <td mat-cell *matCellDef="let r" [class.right]="c.type === 'money' || c.type === 'num'" [class]="c.cls ?? ''">
              @switch (c.type) {
                @case ('money') { {{ val(r, c) | inr }} }
                @case ('date') { {{ val(r, c) | dt }} }
                @case ('chip') { <app-status [value]="val(r, c)" /> }
                @case ('bool') { <mat-icon class="b" [class.yes]="val(r, c)">{{ val(r, c) ? 'check_circle' : 'cancel' }}</mat-icon> }
                @default { {{ val(r, c) }} }
              }
            </td>
          </ng-container>
        }
        @if (actions()) {
          <ng-container matColumnDef="__actions">
            <th mat-header-cell *matHeaderCellDef class="right">Actions</th>
            <td mat-cell *matCellDef="let r" class="right nowrap" (click)="$event.stopPropagation()"><ng-container *ngTemplateOutlet="actions()!; context: { $implicit: r }" /></td>
          </ng-container>
        }
        <tr mat-header-row *matHeaderRowDef="cols()"></tr>
        <tr mat-row *matRowDef="let r; columns: cols()" [class.clickable]="rowClickable()" (click)="rowClick.emit(r)"></tr>
        <tr class="mat-row" *matNoDataRow><td class="mat-cell empty" [attr.colspan]="cols().length">{{ loading() ? 'Loading…' : emptyText() }}</td></tr>
      </table>
      @if (total() !== null) { <mat-paginator [length]="total()" [pageIndex]="pageIndex()" [pageSize]="pageSize()" [pageSizeOptions]="[10, 20, 50]" (page)="pageChange.emit($event)" showFirstLastButtons /> }
    </div>`,
  styles: `.empty{padding:26px;text-align:center;color:#5b6b82}.b{font-size:18px;width:18px;height:18px;color:#94a3b8}.b.yes{color:#15803d}td.mat-mdc-cell{padding:0 10px}th.mat-mdc-header-cell{padding:0 10px}`,
})
export class Grid {
  columns = input.required<Col[]>();
  rows = input<any[]>([]);
  total = input<number | null>(null);
  pageIndex = input(0);
  pageSize = input(20);
  loading = input(false);
  emptyText = input('No records found.');
  rowClickable = input(false, { transform: booleanAttribute });
  pageChange = output<PageEvent>();
  rowClick = output<any>();
  actions = contentChild<TemplateRef<any>>('actions');
  sort = signal<Sort>({ active: '', direction: '' });
  cols = computed(() => [...this.columns().map((c) => c.key), ...(this.actions() ? ['__actions'] : [])]);
  val(r: any, c: Col): any { return c.get ? c.get(r) : r[c.key]; }
  sorted = computed(() => {
    const s = this.sort(); const rows = [...this.rows()];
    const col = this.columns().find((c) => c.key === s.active);
    if (!col || !s.direction) return rows;
    const dir = s.direction === 'asc' ? 1 : -1;
    return rows.sort((a, b) => { const x = this.val(a, col), y = this.val(b, col); return (x == null ? -1 : y == null ? 1 : x > y ? 1 : x < y ? -1 : 0) * dir; });
  });
}

// ---------------------------------------------------------------- charts (plain SVG, no chart dependency)
@Component({
  selector: 'app-bars',
  template: `
    <svg [attr.viewBox]="'0 0 ' + w + ' ' + h" class="full" role="img" [attr.aria-label]="label()">
      @for (g of grid(); track g.y) { <line [attr.x1]="40" [attr.x2]="w - 8" [attr.y1]="g.y" [attr.y2]="g.y" stroke="#e2e8f0" /><text x="36" [attr.y]="g.y + 3" text-anchor="end" font-size="9" fill="#64748b">{{ g.t }}</text> }
      @for (b of bars(); track b.i) {
        <rect [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h" [attr.fill]="color()" rx="2"><title>{{ b.label }}: {{ b.value }}</title></rect>
        @if (b.showLabel) { <text [attr.x]="b.x + b.w / 2" [attr.y]="h - 6" text-anchor="middle" font-size="9" fill="#64748b">{{ b.label }}</text> }
      }
    </svg>`,
})
export class Bars {
  data = input<{ label: string; value: number }[]>([]);
  color = input('#1d4ed8');
  label = input('Bar chart');
  w = 560; h = 180;
  private max = computed(() => Math.max(1, ...this.data().map((d) => d.value)));
  grid = computed(() => [0, 0.5, 1].map((f) => ({ y: 150 - f * 130, t: Math.round(this.max() * f).toLocaleString('en-IN') })));
  bars = computed(() => { const d = this.data(); const bw = (this.w - 56) / Math.max(1, d.length); return d.map((x, i) => ({ i, label: x.label, value: x.value, x: 44 + i * bw + bw * 0.15, w: bw * 0.7, h: (x.value / this.max()) * 130, y: 150 - (x.value / this.max()) * 130, showLabel: d.length <= 8 || i % Math.ceil(d.length / 8) === 0 })); });
}

@Component({
  selector: 'app-line',
  template: `
    <svg [attr.viewBox]="'0 0 ' + w + ' ' + h" class="full" role="img" [attr.aria-label]="label()">
      @for (g of grid(); track g.y) { <line [attr.x1]="40" [attr.x2]="w - 8" [attr.y1]="g.y" [attr.y2]="g.y" stroke="#e2e8f0" /><text x="36" [attr.y]="g.y + 3" text-anchor="end" font-size="9" fill="#64748b">{{ g.t }}</text> }
      <polyline [attr.points]="pts()" fill="none" [attr.stroke]="color()" stroke-width="2" />
      @for (p of dots(); track p.i) { <circle [attr.cx]="p.x" [attr.cy]="p.y" r="3" [attr.fill]="color()"><title>{{ p.label }}: {{ p.value }}</title></circle>
        @if (p.showLabel) { <text [attr.x]="p.x" [attr.y]="h - 6" text-anchor="middle" font-size="9" fill="#64748b">{{ p.label }}</text> } }
    </svg>`,
})
export class Line {
  data = input<{ label: string; value: number }[]>([]);
  color = input('#0e7490');
  label = input('Line chart');
  w = 560; h = 180;
  private max = computed(() => Math.max(1, ...this.data().map((d) => d.value)));
  grid = computed(() => [0, 0.5, 1].map((f) => ({ y: 150 - f * 130, t: Math.round(this.max() * f).toLocaleString('en-IN') })));
  dots = computed(() => { const d = this.data(); const step = (this.w - 56) / Math.max(1, d.length - 1); return d.map((x, i) => ({ i, label: x.label, value: x.value, x: 44 + i * step, y: 150 - (x.value / this.max()) * 130, showLabel: d.length <= 8 || i % Math.ceil(d.length / 7) === 0 })); });
  pts = computed(() => this.dots().map((p) => `${p.x},${p.y}`).join(' '));
}

// ---------------------------------------------------------------- confirm dialog
@Component({
  imports: [MatDialogModule, MatButtonModule],
  template: `<h2 mat-dialog-title>{{ d.title }}</h2><mat-dialog-content>{{ d.message }}</mat-dialog-content>
    <mat-dialog-actions align="end"><button mat-button mat-dialog-close>Cancel</button><button mat-flat-button [mat-dialog-close]="true">{{ d.confirm || 'Confirm' }}</button></mat-dialog-actions>`,
})
export class ConfirmDialog { d = inject<{ title: string; message: string; confirm?: string }>(MAT_DIALOG_DATA); }

@Injectable({ providedIn: 'root' })
export class Confirm {
  private dialog = inject(MatDialog);
  ask(title: string, message: string, confirm?: string): Promise<boolean> { return new Promise((res) => this.dialog.open(ConfirmDialog, { data: { title, message, confirm }, width: '420px' }).afterClosed().subscribe((v) => res(!!v))); }
}

// ---------------------------------------------------------------- file downloads (authenticated blobs)
@Injectable({ providedIn: 'root' })
export class Files {
  private api = inject(Api);
  private notify = inject(Notify);
  download(path: string, filename: string, params?: Dict): void {
    this.api.blob(path, params).subscribe({
      next: (b) => { const url = URL.createObjectURL(b); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000); },
      error: (e) => this.notify.error(e.status === 409 ? 'A ticket is available only for confirmed bookings.' : e),
    });
  }
}

export const SHARED = [InrPipe, DtPipe, DurPipe, TitlePipe, StatusChip, SimBanner, PageHeader, Empty, Countdown, Grid, Bars, Line] as const;
