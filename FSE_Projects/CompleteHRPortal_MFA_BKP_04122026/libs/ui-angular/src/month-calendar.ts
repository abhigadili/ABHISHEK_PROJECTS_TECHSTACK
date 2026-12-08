import { Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { IconComponent } from './basics';

export interface CalItem { text: string; tone?: 'success' | 'info' | 'warning' | 'danger' | 'primary' | 'neutral'; title?: string }

/** Month grid (Mon-first). `cells` maps ISO date -> chips. Emits the visible month as YYYY-MM. */
@Component({
  selector: 'hrp-month-calendar', standalone: true, imports: [MatButtonModule, IconComponent],
  template: `<div class="cal">
    <div class="hrp-row" style="margin-bottom:10px"><button mat-icon-button (click)="shift(-1)" aria-label="previous month"><hrp-icon name="chevron_left" /></button><strong style="min-width:150px;text-align:center">{{ label() }}</strong><button mat-icon-button (click)="shift(1)" aria-label="next month"><hrp-icon name="chevron_right" /></button><button mat-button (click)="goToday()">Today</button><span class="hrp-spacer"></span><ng-content /></div>
    <div class="grid head">@for (d of dows; track d) { <div>{{ d }}</div> }</div>
    <div class="grid">@for (c of days(); track c.iso) { <div class="cell" [class.off]="!c.inMonth" [class.today]="c.iso === todayIso" [class.weekend]="c.weekend"><div class="n">{{ c.day }}</div>@for (i of (cells[c.iso] ?? []).slice(0, 3); track $index) { <span class="hrp-chip pill" [class]="i.tone === 'neutral' ? '' : i.tone" [title]="i.title ?? i.text">{{ i.text }}</span> }@if ((cells[c.iso] ?? []).length > 3) { <small class="hrp-muted">+{{ (cells[c.iso] ?? []).length - 3 }} more</small> }</div> }</div></div>`,
  styles: [`.grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.head{margin-bottom:6px;color:var(--hrp-text-muted);font-size:12px;font-weight:600;text-transform:uppercase;text-align:center}
    .cell{min-height:92px;border:1px solid var(--hrp-border);border-radius:10px;padding:6px;display:flex;flex-direction:column;gap:3px;background:var(--hrp-surface);overflow:hidden}.cell.off{opacity:.4}.cell.weekend{background:var(--hrp-surface-2)}.cell.today{border-color:var(--hrp-primary);box-shadow:0 0 0 1px var(--hrp-primary) inset}
    .n{font-size:12px;font-weight:600;color:var(--hrp-text-muted)}.pill{font-size:11px;padding:1px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}@media(max-width:700px){.cell{min-height:64px}.pill{font-size:10px}}`],
})
export class MonthCalendarComponent {
  @Input() cells: Record<string, CalItem[]> = {};
  @Input() set month(v: string) { if (v) this.cur.set(v); }
  @Output() monthChange = new EventEmitter<string>();
  cur = signal(new Date().toISOString().slice(0, 7));
  dows = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  todayIso = new Date().toISOString().slice(0, 10);
  label = computed(() => { const [y, m] = this.cur().split('-').map(Number); return new Date(y, m - 1, 1).toLocaleString('default', { month: 'long', year: 'numeric' }); });
  days = computed(() => {
    const [y, m] = this.cur().split('-').map(Number);
    const first = new Date(y, m - 1, 1); const lead = (first.getDay() + 6) % 7; const start = new Date(y, m - 1, 1 - lead);
    const total = Math.ceil((lead + new Date(y, m, 0).getDate()) / 7) * 7;
    return Array.from({ length: total }, (_, i) => { const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i); const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return { iso, day: d.getDate(), inMonth: d.getMonth() === m - 1, weekend: d.getDay() === 0 || d.getDay() === 6 }; });
  });
  shift(n: number) { const [y, m] = this.cur().split('-').map(Number); const d = new Date(y, m - 1 + n, 1); const v = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; this.cur.set(v); this.monthChange.emit(v); }
  goToday() { const v = new Date().toISOString().slice(0, 7); this.cur.set(v); this.monthChange.emit(v); }
}
