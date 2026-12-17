import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Clipboard } from '@angular/cdk/clipboard';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { Router, RouterLink } from '@angular/router';

import { DocumentService } from '../../core/services/document.service';
import { NotificationService } from '../../core/services/notification.service';
import { confirm } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { DocumentItem, Preview } from '../../shared/models/models';
import { FileSizePipe } from '../../shared/pipes/file-size.pipe';

@Component({
  selector: 'app-document-preview',
  imports: [DatePipe, DecimalPipe, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule, MatPaginatorModule, FileSizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (doc(); as d) {
      <div class="head">
        <div>
          <h1>{{ d.original_filename }}</h1>
          <mat-chip-set>
            <mat-chip>{{ d.file_type.toUpperCase() }}</mat-chip>
            <mat-chip>{{ d.file_size | fileSize }}</mat-chip>
            @if (d.total_pages) { <mat-chip>{{ d.total_pages }} pages</mat-chip> }
            <mat-chip>{{ d.total_words | number }} words</mat-chip>
            <mat-chip>{{ d.total_characters | number }} characters</mat-chip>
            <mat-chip>Uploaded {{ d.created_at | date: 'medium' }}</mat-chip>
          </mat-chip-set>
        </div>
        <div class="actions">
          <button mat-button (click)="copyAll()"><mat-icon>content_copy</mat-icon> Copy text</button>
          <button mat-button color="warn" (click)="clear()"><mat-icon>delete</mat-icon> Clear document</button>
          <a mat-flat-button [routerLink]="['/documents', d.id, 'summarize']"><mat-icon>auto_awesome</mat-icon> Continue to summarization</a>
        </div>
      </div>
    }
    @if (preview(); as p) {
      @for (w of p.warnings; track w) { <div class="warn"><mat-icon>warning</mat-icon> {{ w }}</div> }
      <p class="hint">Review the extracted text before summarizing. {{ p.document_type === 'docx' ? 'Word files have no fixed pages, so text is grouped into parts.' : '' }}</p>
      <mat-paginator [length]="p.section_count" [pageIndex]="p.page - 1" [pageSize]="p.page_size" [pageSizeOptions]="[3, 5, 10, 20]" (page)="onPage($event)" [showFirstLastButtons]="true" />
      @for (s of p.sections; track s.number) {
        <mat-card class="section">
          <mat-card-header><mat-card-title>{{ s.label }}</mat-card-title><mat-card-subtitle>{{ s.words | number }} words</mat-card-subtitle></mat-card-header>
          <mat-card-content>@if (s.text) { <pre>{{ s.text }}</pre> } @else { <p class="hint">No extractable text on this page (blank or image only).</p> }</mat-card-content>
        </mat-card>
      }
      <mat-paginator [length]="p.section_count" [pageIndex]="p.page - 1" [pageSize]="p.page_size" [pageSizeOptions]="[3, 5, 10, 20]" (page)="onPage($event)" />
    }`,
  styles: `
    .head { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 16px; margin-bottom: 8px; } h1 { margin: 0 0 8px; overflow-wrap: anywhere; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: flex-start; }
    .section { margin: 12px 0; } pre { white-space: pre-wrap; overflow-wrap: anywhere; font-family: inherit; line-height: 1.55; margin: 0; }
    .hint { opacity: .7; } .warn { display: flex; gap: 8px; align-items: center; padding: 10px 14px; border-radius: 8px; background: #fff4e5; color: #663c00; margin: 8px 0; }`,
})
export class DocumentPreviewComponent {
  /** Bound from the route parameter `:id` (withComponentInputBinding). */
  readonly id = input.required<string>();

  private readonly docs = inject(DocumentService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notify = inject(NotificationService);
  private readonly clipboard = inject(Clipboard);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);

  protected readonly doc = signal<DocumentItem | null>(null);
  protected readonly preview = signal<Preview | null>(null);
  private page = 1;
  private pageSize = 5;

  constructor() {
    effect(() => {
      const id = Number(this.id());
      this.page = 1;
      this.docs.get(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (d) => this.doc.set(d), error: () => void this.router.navigate(['/history']) });
      this.load();
    });
  }

  private load(): void {
    this.docs.preview(Number(this.id()), this.page, this.pageSize).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((p) => this.preview.set(p));
  }

  protected onPage(e: PageEvent): void {
    this.page = e.pageIndex + 1;
    this.pageSize = e.pageSize;
    this.load();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected copyAll(): void {
    this.docs.extract(Number(this.id())).subscribe((r) => {
      this.notify.success(this.clipboard.copy(r.content) ? 'Extracted text copied to clipboard' : 'Copy failed - select the text manually');
    });
  }

  protected clear(): void {
    confirm(this.dialog, { title: 'Clear this document?', message: 'The document, its extracted text and all its summaries will be permanently deleted.', confirmLabel: 'Clear document' })
      .subscribe((ok) => {
        if (ok) this.docs.remove(Number(this.id())).subscribe(() => { this.notify.success('Document deleted'); void this.router.navigate(['/upload']); });
      });
  }
}
