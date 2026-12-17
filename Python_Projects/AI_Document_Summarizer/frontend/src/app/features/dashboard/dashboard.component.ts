import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterLink } from '@angular/router';

import { DocumentService } from '../../core/services/document.service';
import { Dashboard } from '../../shared/models/models';
import { HumanizePipe } from '../../shared/pipes/labels.pipe';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe, MatCardModule, MatButtonModule, MatIconModule, MatListModule, MatChipsModule, HumanizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="head">
      <h1>Dashboard</h1>
      <a mat-flat-button routerLink="/upload"><mat-icon>upload_file</mat-icon> Upload a document</a>
    </div>
    @if (data(); as d) {
      <div class="stats">
        <mat-card><mat-card-content><mat-icon>description</mat-icon><div class="num">{{ d.total_documents }}</div><div>Documents processed</div></mat-card-content></mat-card>
        <mat-card><mat-card-content><mat-icon>auto_awesome</mat-icon><div class="num">{{ d.total_summaries }}</div><div>Summaries generated</div></mat-card-content></mat-card>
        <mat-card><mat-card-content><mat-icon>task_alt</mat-icon><div class="num">{{ d.completed_summaries }}</div><div>Completed</div></mat-card-content></mat-card>
      </div>
      <div class="lists">
        <mat-card>
          <mat-card-header><mat-card-title>Recent documents</mat-card-title></mat-card-header>
          <mat-card-content>
            @if (d.recent_documents.length === 0) { <p class="empty">No documents yet. <a routerLink="/upload">Upload your first one.</a></p> }
            <mat-nav-list>
              @for (doc of d.recent_documents; track doc.id) {
                <a mat-list-item [routerLink]="['/documents', doc.id]">
                  <mat-icon matListItemIcon>{{ doc.file_type === 'pdf' ? 'picture_as_pdf' : 'article' }}</mat-icon>
                  <span matListItemTitle>{{ doc.original_filename }}</span>
                  <span matListItemLine>{{ doc.created_at | date: 'medium' }} · {{ doc.summary_count }} summaries</span>
                </a>
              }
            </mat-nav-list>
          </mat-card-content>
        </mat-card>
        <mat-card>
          <mat-card-header><mat-card-title>Recent summaries</mat-card-title></mat-card-header>
          <mat-card-content>
            @if (d.recent_summaries.length === 0) { <p class="empty">No summaries yet.</p> }
            <mat-nav-list>
              @for (s of d.recent_summaries; track s.id) {
                <a mat-list-item [routerLink]="['/summaries', s.id]">
                  <mat-icon matListItemIcon>{{ s.processing_status === 'completed' ? 'check_circle' : s.processing_status === 'failed' ? 'error' : 'hourglass_top' }}</mat-icon>
                  <span matListItemTitle>{{ s.title || s.document_filename }}</span>
                  <span matListItemLine>{{ s.summary_type | humanize }} · {{ s.processing_status }} · {{ s.created_at | date: 'short' }}</span>
                </a>
              }
            </mat-nav-list>
          </mat-card-content>
        </mat-card>
      </div>
    } @else if (failed()) {
      <p class="empty">Could not load the dashboard.</p>
    }`,
  styles: `
    .head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; } h1 { margin: 0; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 20px 0; }
    .stats mat-card-content { text-align: center; padding: 16px; } .num { font-size: 2.4rem; font-weight: 600; }
    .lists { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; } .empty { opacity: .7; padding: 8px 16px; }`,
})
export class DashboardComponent {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly data = signal<Dashboard | null>(null);
  protected readonly failed = signal(false);

  constructor() {
    inject(DocumentService).dashboard().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (d) => this.data.set(d),
      error: () => this.failed.set(true),
    });
  }
}
