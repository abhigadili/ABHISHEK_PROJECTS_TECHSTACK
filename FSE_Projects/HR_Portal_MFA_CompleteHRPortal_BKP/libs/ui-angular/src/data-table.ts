import { Component, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { EmptyComponent, ErrorComponent, SkeletonRowsComponent, StatusChipComponent } from './basics';

export interface Col<T = any> {
  key: string;
  header: string;
  /** plain text renderer */
  value?: (row: T) => string | number | null | undefined;
  /** 'status' renders a status chip of value(row); 'tpl' uses cellTemplates[key] */
  type?: 'text' | 'status' | 'tpl';
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'right' | 'center';
}

@Component({
  selector: 'hrp-data-table', standalone: true,
  imports: [MatTableModule, MatPaginatorModule, MatSortModule, NgTemplateOutlet, EmptyComponent, ErrorComponent, SkeletonRowsComponent, StatusChipComponent],
  template: `
    @if (error) { <hrp-error [message]="error" (retry)="retry.emit()" /> }
    @else if (loading && rows.length === 0) { <hrp-skeleton-rows /> }
    @else if (!loading && rows.length === 0) { <hrp-empty [title]="emptyTitle" [hint]="emptyHint" /> }
    @else {
      <div class="wrap" [class.busy]="loading">
        <table mat-table [dataSource]="rows" matSort [matSortActive]="sortField" [matSortDirection]="sortDir" (matSortChange)="onSort($event)">
          @for (c of cols; track c.key) {
            <ng-container [matColumnDef]="c.key">
              <th mat-header-cell *matHeaderCellDef [mat-sort-header]="c.key" [disabled]="!c.sortable" [style.width]="c.width" [style.text-align]="c.align">{{ c.header }}</th>
              <td mat-cell *matCellDef="let r" [style.text-align]="c.align">
                @switch (c.type) {
                  @case ('status') { <hrp-status-chip [status]="str(c.value?.(r))" /> }
                  @case ('tpl') { <ng-container *ngTemplateOutlet="cellTemplates?.[c.key] ?? null; context: { $implicit: r }" /> }
                  @default { {{ c.value ? c.value(r) : '' }} }
                }
              </td>
            </ng-container>
          }
          <tr mat-header-row *matHeaderRowDef="keys; sticky: true"></tr>
          <tr mat-row *matRowDef="let r; columns: keys" [class.clickable]="clickable" (click)="rowClick.emit(r)"></tr>
        </table>
      </div>
      @if (total !== null) {
        <mat-paginator [length]="total" [pageIndex]="page" [pageSize]="size" [pageSizeOptions]="[10, 20, 50, 100]" (page)="onPage($event)" [showFirstLastButtons]="true" />
      }
    }
  `,
  styles: [`.wrap{overflow:auto;max-height:calc(100vh - 300px)} .busy{opacity:.6;transition:opacity .15s} table{width:100%;background:transparent} tr.clickable{cursor:pointer} tr.clickable:hover td{background:var(--hrp-surface-2)}
    th.mat-mdc-header-cell{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--hrp-text-muted);background:var(--hrp-surface-2)} td.mat-mdc-cell{font-size:13.5px}`],
})
export class DataTableComponent<T = any> {
  @Input() columns: Col<T>[] = [];
  @Input() rows: T[] = [];
  @Input() total: number | null = null;
  @Input() page = 0;
  @Input() size = 20;
  @Input() sort = '';
  @Input() loading = false;
  @Input() error = '';
  @Input() clickable = true;
  @Input() emptyTitle?: string;
  @Input() emptyHint?: string;
  @Input() cellTemplates?: Record<string, TemplateRef<unknown>>;
  @Output() pageChange = new EventEmitter<{ page: number; size: number }>();
  @Output() sortChange = new EventEmitter<string>();
  @Output() rowClick = new EventEmitter<T>();
  @Output() retry = new EventEmitter<void>();
  get cols() { return this.columns; }
  get keys() { return this.columns.map((c) => c.key); }
  get sortField() { return this.sort.split(',')[0] ?? ''; }
  get sortDir(): 'asc' | 'desc' { return this.sort.split(',')[1] === 'desc' ? 'desc' : 'asc'; }
  str = (v: unknown) => (v === null || v === undefined ? '' : String(v));
  onPage(e: PageEvent) { this.pageChange.emit({ page: e.pageIndex, size: e.pageSize }); }
  onSort(e: Sort) { this.sortChange.emit(e.direction ? `${e.active},${e.direction}` : ''); }
}
