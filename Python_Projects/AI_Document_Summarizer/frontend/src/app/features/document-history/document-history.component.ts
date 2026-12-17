import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { debounceTime } from 'rxjs';

import { DocumentService } from '../../core/services/document.service';
import { NotificationService } from '../../core/services/notification.service';
import { SummarizationService } from '../../core/services/summarization.service';
import { confirm } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { DocumentItem, Page, Summary } from '../../shared/models/models';
import { FileSizePipe } from '../../shared/pipes/file-size.pipe';
import { HumanizePipe } from '../../shared/pipes/labels.pipe';

@Component({
  selector: 'app-document-history',
  imports: [DatePipe, RouterLink, ReactiveFormsModule, MatTabsModule, MatTableModule, MatPaginatorModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatCardModule, MatTooltipModule, FileSizePipe, HumanizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>History</h1>
    <mat-tab-group [(selectedIndex)]="tab" animationDuration="0">
      <mat-tab label="Documents">
        <form [formGroup]="filters" class="filters">
          <mat-form-field appearance="outline"><mat-label>Search file name</mat-label><input matInput formControlName="q" /><mat-icon matSuffix>search</mat-icon></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>File type</mat-label>
            <mat-select formControlName="file_type"><mat-option value="">All</mat-option><mat-option value="pdf">PDF</mat-option><mat-option value="docx">DOCX</mat-option></mat-select></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Uploaded from</mat-label><input matInput type="date" formControlName="from" /></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Uploaded to</mat-label><input matInput type="date" formControlName="to" /></mat-form-field>
          <button mat-button type="button" (click)="resetFilters()">Reset</button>
        </form>
        <div class="scroll">
          <table mat-table [dataSource]="docs().items">
            <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Document</th>
              <td mat-cell *matCellDef="let d"><a [routerLink]="['/documents', d.id]" class="name"><mat-icon>{{ d.file_type === 'pdf' ? 'picture_as_pdf' : 'article' }}</mat-icon>{{ d.original_filename }}</a></td></ng-container>
            <ng-container matColumnDef="size"><th mat-header-cell *matHeaderCellDef>Size</th><td mat-cell *matCellDef="let d">{{ d.file_size | fileSize }}</td></ng-container>
            <ng-container matColumnDef="info"><th mat-header-cell *matHeaderCellDef>Content</th>
              <td mat-cell *matCellDef="let d">{{ d.total_words }} words{{ d.total_pages ? ', ' + d.total_pages + ' pages' : '' }}</td></ng-container>
            <ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef>Status</th><td mat-cell *matCellDef="let d"><span class="badge" [class]="d.extraction_status">{{ d.extraction_status | humanize }}</span></td></ng-container>
            <ng-container matColumnDef="date"><th mat-header-cell *matHeaderCellDef>Uploaded</th><td mat-cell *matCellDef="let d">{{ d.created_at | date: 'medium' }}</td></ng-container>
            <ng-container matColumnDef="summaries"><th mat-header-cell *matHeaderCellDef>Summaries</th>
              <td mat-cell *matCellDef="let d"><button mat-button [disabled]="!d.summary_count" (click)="showSummaries(d)">{{ d.summary_count }}</button></td></ng-container>
            <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let d">
                <a mat-icon-button [routerLink]="['/documents', d.id]" matTooltip="Open / preview"><mat-icon>visibility</mat-icon></a>
                <a mat-icon-button [routerLink]="['/documents', d.id, 'summarize']" matTooltip="Summarize"><mat-icon>auto_awesome</mat-icon></a>
                <button mat-icon-button (click)="deleteDocument(d)" matTooltip="Delete document and its summaries"><mat-icon>delete</mat-icon></button>
              </td></ng-container>
            <tr mat-header-row *matHeaderRowDef="docColumns"></tr><tr mat-row *matRowDef="let row; columns: docColumns"></tr>
            <tr class="mat-row" *matNoDataRow><td class="empty" [attr.colspan]="docColumns.length">No documents found.</td></tr>
          </table>
        </div>
        <mat-paginator [length]="docs().total" [pageIndex]="docPage.index" [pageSize]="docPage.size" [pageSizeOptions]="[10, 20, 50]" (page)="onDocPage($event)" />
      </mat-tab>

      <mat-tab label="Summaries">
        @if (summaryDoc(); as d) {
          <p class="chipline">Showing summaries of <strong>{{ d.original_filename }}</strong> <button mat-button (click)="summaryDoc.set(null); loadSummaries()">Show all</button></p>
        }
        <div class="scroll">
          <table mat-table [dataSource]="summaries().items">
            <ng-container matColumnDef="title"><th mat-header-cell *matHeaderCellDef>Summary</th>
              <td mat-cell *matCellDef="let s"><a [routerLink]="['/summaries', s.id]">{{ s.title || s.document_filename }}</a><div class="sub">{{ s.document_filename }}</div></td></ng-container>
            <ng-container matColumnDef="type"><th mat-header-cell *matHeaderCellDef>Type</th><td mat-cell *matCellDef="let s">{{ s.summary_type | humanize }} · {{ s.summary_length | humanize }}</td></ng-container>
            <ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef>Status</th><td mat-cell *matCellDef="let s"><span class="badge" [class]="s.processing_status">{{ s.processing_status | humanize }}</span></td></ng-container>
            <ng-container matColumnDef="date"><th mat-header-cell *matHeaderCellDef>Created</th><td mat-cell *matCellDef="let s">{{ s.created_at | date: 'medium' }}</td></ng-container>
            <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let s">
                <a mat-icon-button [routerLink]="['/summaries', s.id]" matTooltip="Open"><mat-icon>visibility</mat-icon></a>
                <button mat-icon-button (click)="deleteSummary(s)" matTooltip="Delete summary"><mat-icon>delete</mat-icon></button>
              </td></ng-container>
            <tr mat-header-row *matHeaderRowDef="summaryColumns"></tr><tr mat-row *matRowDef="let row; columns: summaryColumns"></tr>
            <tr class="mat-row" *matNoDataRow><td class="empty" [attr.colspan]="summaryColumns.length">No summaries found.</td></tr>
          </table>
        </div>
        <mat-paginator [length]="summaries().total" [pageIndex]="summaryPage.index" [pageSize]="summaryPage.size" [pageSizeOptions]="[10, 20, 50]" (page)="onSummaryPage($event)" />
      </mat-tab>
    </mat-tab-group>`,
  styles: `
    h1 { margin-top: 0; } .filters { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; padding-top: 16px; } .filters mat-form-field { flex: 1 1 180px; }
    .scroll { overflow-x: auto; } table { width: 100%; } .name { display: inline-flex; align-items: center; gap: 6px; } .empty { text-align: center; padding: 24px; opacity: .7; }
    .sub { font-size: .8rem; opacity: .65; } .chipline { margin: 12px 0 0; }
    .badge { padding: 2px 10px; border-radius: 12px; font-size: .8rem; background: #8882; }
    .badge.extracted, .badge.completed { background: #2e7d3225; color: #2e7d32; } .badge.failed { background: #b0002025; color: #b00020; } .badge.pending, .badge.processing { background: #f9a82525; color: #b26a00; }`,
})
export class DocumentHistoryComponent {
  private readonly documents = inject(DocumentService);
  private readonly summaryService = inject(SummarizationService);
  private readonly notify = inject(NotificationService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly docColumns = ['name', 'size', 'info', 'status', 'date', 'summaries', 'actions'];
  protected readonly summaryColumns = ['title', 'type', 'status', 'date', 'actions'];
  protected readonly tab = signal(0);
  protected readonly docs = signal<Page<DocumentItem>>({ items: [], total: 0, skip: 0, limit: 10 });
  protected readonly summaries = signal<Page<Summary>>({ items: [], total: 0, skip: 0, limit: 10 });
  protected readonly summaryDoc = signal<DocumentItem | null>(null);
  protected docPage = { index: 0, size: 10 };
  protected summaryPage = { index: 0, size: 10 };

  protected readonly filters = inject(FormBuilder).nonNullable.group({ q: [''], file_type: [''], from: [''], to: [''] });

  constructor() {
    this.loadDocuments();
    this.loadSummaries();
    // Search-as-you-type with a small debounce so we do not call the API on every keystroke.
    this.filters.valueChanges.pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef)).subscribe(() => { this.docPage.index = 0; this.loadDocuments(); });
  }

  protected loadDocuments(): void {
    const f = this.filters.getRawValue();
    this.documents.list({
      q: f.q.trim() || undefined,
      file_type: (f.file_type as 'pdf' | 'docx' | '') || undefined,
      created_from: f.from ? `${f.from}T00:00:00` : undefined,   // dates are interpreted as UTC by the API
      created_to: f.to ? `${f.to}T23:59:59` : undefined,
      skip: this.docPage.index * this.docPage.size,
      limit: this.docPage.size,
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((p) => this.docs.set(p));
  }

  protected loadSummaries(): void {
    this.summaryService.list({ document_id: this.summaryDoc()?.id, skip: this.summaryPage.index * this.summaryPage.size, limit: this.summaryPage.size })
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe((p) => this.summaries.set(p));
  }

  protected onDocPage(e: PageEvent): void { this.docPage = { index: e.pageIndex, size: e.pageSize }; this.loadDocuments(); }
  protected onSummaryPage(e: PageEvent): void { this.summaryPage = { index: e.pageIndex, size: e.pageSize }; this.loadSummaries(); }
  protected resetFilters(): void { this.filters.reset({ q: '', file_type: '', from: '', to: '' }); }

  protected showSummaries(doc: DocumentItem): void {
    this.summaryDoc.set(doc);
    this.summaryPage.index = 0;
    this.loadSummaries();
    this.tab.set(1);
  }

  protected deleteDocument(doc: DocumentItem): void {
    confirm(this.dialog, { title: 'Delete document?', message: `"${doc.original_filename}" and its ${doc.summary_count} summaries will be permanently deleted.` }).subscribe((ok) => {
      if (!ok) return;
      this.documents.remove(doc.id).subscribe(() => { this.notify.success('Document deleted'); this.loadDocuments(); this.loadSummaries(); });
    });
  }

  protected deleteSummary(summary: Summary): void {
    confirm(this.dialog, { title: 'Delete summary?', message: `"${summary.title || summary.document_filename}" will be permanently deleted.` }).subscribe((ok) => {
      if (!ok) return;
      this.summaryService.remove(summary.id).subscribe(() => { this.notify.success('Summary deleted'); this.loadSummaries(); this.loadDocuments(); });
    });
  }
}
