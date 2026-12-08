import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { STATUS_TONE, type RecordView } from '@hrp/api-contract';
import { statusLabel } from '@hrp/i18n';
import { fmtDate, fmtMoney } from '@hrp/utils';
import { Host } from './host';

/** Workflow board: dragging a card to another column runs that status transition (only allowed moves succeed). */
@Component({
  selector: 'hrp-kanban', standalone: true, imports: [CdkDropListGroup, CdkDropList, CdkDrag],
  template: `<div class="board" cdkDropListGroup>
    @for (s of statuses; track s) {
      <div class="col" cdkDropList [cdkDropListData]="s" (cdkDropListDropped)="drop($event)">
        <div class="hrp-row"><span class="hrp-chip" [class]="tone(s)">{{ label(s) }}</span><span class="hrp-spacer"></span><span class="hrp-muted">{{ by(s).length }}</span></div>
        @for (r of by(s); track r.id) {
          <div class="card" cdkDrag [cdkDragData]="r" (click)="open.emit(r)">
            <div class="t">{{ r.title }}</div>
            <div class="m hrp-muted"><span>{{ r.refCode }}</span> @if (r.category) { <span>· {{ r.category.replace('_', ' ') }}</span> } @if (r.priority) { <span class="hrp-chip" [class]="r.priority === 'URGENT' || r.priority === 'HIGH' ? 'danger' : ''">{{ r.priority }}</span> } @if (r.amount) { <span>· {{ money(r.amount) }}</span> } @if (r.dueDate) { <span>· {{ date(r.dueDate) }}</span> }</div>
            @if (r.ownerName) { <div class="o">{{ r.ownerName }}</div> }
          </div>
        }
      </div>
    }</div>`,
  styles: [`.board{display:flex;gap:12px;overflow-x:auto;padding-bottom:8px;align-items:flex-start} .col{min-width:264px;width:264px;background:var(--hrp-surface-2);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;min-height:120px}
    .card{background:var(--hrp-surface);border:1px solid var(--hrp-border);border-radius:10px;padding:12px;box-shadow:var(--hrp-shadow-sm);cursor:grab} .t{font-weight:600;margin-bottom:4px} .m{font-size:12px;display:flex;flex-wrap:wrap;gap:6px} .o{font-size:12px;margin-top:6px}
    .cdk-drag-preview{box-shadow:var(--hrp-shadow-lg);border-radius:10px} .cdk-drag-placeholder{opacity:.3}`],
})
export class KanbanComponent {
  private host = inject(Host);
  @Input({ required: true }) statuses: string[] = [];
  @Input({ required: true }) rows: RecordView[] = [];
  @Output() open = new EventEmitter<RecordView>();
  @Output() move = new EventEmitter<{ record: RecordView; to: string }>();
  by = (s: string) => this.rows.filter((r) => r.status === s);
  label = (s: string) => statusLabel(this.host.locale(), s);
  tone = (s: string) => { const t = STATUS_TONE[s] ?? 'neutral'; return t === 'neutral' ? '' : t; };
  money = (v: number) => fmtMoney(v, this.host.bcp47());
  date = (v: string) => fmtDate(v, this.host.bcp47());
  drop(e: CdkDragDrop<string>) {
    if (e.previousContainer === e.container) return;
    this.move.emit({ record: e.item.data as RecordView, to: e.container.data });
  }
}
