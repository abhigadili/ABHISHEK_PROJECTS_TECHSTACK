import { DatePipe, DecimalPipe } from '@angular/common';
import { Clipboard } from '@angular/cdk/clipboard';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

import { NotificationService } from '../../core/services/notification.service';
import { SummarizationService } from '../../core/services/summarization.service';
import { DownloadFormat, Summary } from '../../shared/models/models';
import { HumanizePipe } from '../../shared/pipes/labels.pipe';
import { MarkdownPipe } from '../../shared/pipes/markdown.pipe';

@Component({
  selector: 'app-summary-result',
  imports: [DatePipe, DecimalPipe, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule, MatProgressBarModule, MatMenuModule, MarkdownPipe, HumanizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (summary(); as s) {
      @if (s.processing_status === 'pending' || s.processing_status === 'processing') {
        <mat-card class="status">
          <mat-card-content>
            <h2><mat-icon>hourglass_top</mat-icon> Generating your summary…</h2>
            <p>{{ s.document_filename }} · {{ s.summary_type | humanize }} · {{ s.model_name }}</p>
            <mat-progress-bar [mode]="s.progress_total ? 'determinate' : 'indeterminate'" [value]="progress()" />
            <p class="hint">
              @if (s.chunk_count && s.chunk_count > 1) { Large document: {{ s.progress_done }} of {{ s.progress_total }} steps done ({{ s.chunk_count }} chunks are summarized separately, then merged). }
              @else { Waiting for the AI… }
              You can leave this page; the summary will appear in your history.
            </p>
          </mat-card-content>
        </mat-card>
      } @else if (s.processing_status === 'failed') {
        <mat-card class="status failed">
          <mat-card-content>
            <h2><mat-icon>error</mat-icon> The summary could not be generated</h2>
            <p>{{ s.error_message }}</p>
            <button mat-flat-button (click)="regenerate()"><mat-icon>refresh</mat-icon> Try again</button>
            <a mat-button [routerLink]="['/documents', s.document_id, 'summarize']">Change options</a>
          </mat-card-content>
        </mat-card>
      } @else {
        <div class="head">
          <div>
            <h1>{{ s.title || 'Summary' }}</h1>
            <mat-chip-set>
              <mat-chip><mat-icon matChipAvatar>description</mat-icon>{{ s.document_filename }}</mat-chip>
              <mat-chip>{{ s.summary_type | humanize }}</mat-chip>
              <mat-chip>{{ s.summary_length | humanize }}{{ s.custom_word_count ? ' (' + s.custom_word_count + ' words)' : '' }}</mat-chip>
              <mat-chip>{{ s.style | humanize }}</mat-chip>
              <mat-chip>{{ s.model_name }}</mat-chip>
              <mat-chip>{{ s.completed_at | date: 'medium' }}</mat-chip>
            </mat-chip-set>
          </div>
          <div class="actions">
            <button mat-button (click)="copy(s)"><mat-icon>content_copy</mat-icon> Copy</button>
            <button mat-button (click)="regenerate()"><mat-icon>refresh</mat-icon> Regenerate</button>
            <button mat-flat-button [matMenuTriggerFor]="dl"><mat-icon>download</mat-icon> Download</button>
            <mat-menu #dl="matMenu">
              <button mat-menu-item (click)="download('txt')"><mat-icon>text_snippet</mat-icon> TXT</button>
              <button mat-menu-item (click)="download('pdf')"><mat-icon>picture_as_pdf</mat-icon> PDF</button>
              <button mat-menu-item (click)="download('docx')"><mat-icon>article</mat-icon> DOCX</button>
            </mat-menu>
          </div>
        </div>

        <div class="layout">
          <mat-card class="main"><mat-card-content><div class="md" [innerHTML]="s.summary_content | markdown"></div></mat-card-content></mat-card>
          <div class="side">
            @if (s.key_takeaways.length) {
              <mat-card><mat-card-header><mat-card-title>Key takeaways</mat-card-title></mat-card-header>
                <mat-card-content><ul>@for (t of s.key_takeaways; track $index) { <li>{{ t }}</li> }</ul></mat-card-content></mat-card>
            }
            @if (s.keywords.length) {
              <mat-card><mat-card-header><mat-card-title>Keywords</mat-card-title></mat-card-header>
                <mat-card-content><mat-chip-set>@for (k of s.keywords; track $index) { <mat-chip>{{ k }}</mat-chip> }</mat-chip-set></mat-card-content></mat-card>
            }
            @if (s.main_topics.length) {
              <mat-card><mat-card-header><mat-card-title>Main topics</mat-card-title></mat-card-header>
                <mat-card-content><ul>@for (t of s.main_topics; track $index) { <li>{{ t }}</li> }</ul></mat-card-content></mat-card>
            }
            @if (s.action_items.length) {
              <mat-card><mat-card-header><mat-card-title>Action items</mat-card-title></mat-card-header>
                <mat-card-content><ul>@for (t of s.action_items; track $index) { <li>{{ t }}</li> }</ul></mat-card-content></mat-card>
            }
            @if (s.important_dates_and_figures.length) {
              <mat-card><mat-card-header><mat-card-title>Important dates &amp; figures</mat-card-title></mat-card-header>
                <mat-card-content><ul>@for (t of s.important_dates_and_figures; track $index) { <li>{{ t }}</li> }</ul></mat-card-content></mat-card>
            }
            <mat-card><mat-card-header><mat-card-title>Statistics</mat-card-title></mat-card-header>
              <mat-card-content>
                <dl>
                  <dt>Summary length</dt><dd>{{ s.summary_words | number }} words</dd>
                  @if (s.document_words) { <dt>Document</dt><dd>{{ s.document_words | number }} words{{ s.document_pages ? ', ' + s.document_pages + ' pages' : '' }}</dd> }
                  @if (s.document_words && s.summary_words) { <dt>Compression</dt><dd>{{ (s.document_words / s.summary_words) | number: '1.0-0' }}× shorter</dd> }
                  <dt>Processed in</dt><dd>{{ s.chunk_count }} chunk(s)</dd>
                  <dt>Tokens used</dt><dd>{{ s.token_usage | number }}</dd>
                </dl>
              </mat-card-content>
            </mat-card>
          </div>
        </div>
      }
    }`,
  styles: `
    .head { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 16px; margin-bottom: 16px; } h1 { margin: 0 0 8px; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: flex-start; }
    .layout { display: grid; grid-template-columns: minmax(0, 2fr) minmax(260px, 1fr); gap: 16px; align-items: start; }
    @media (max-width: 899px) { .layout { grid-template-columns: 1fr; } }
    .side { display: flex; flex-direction: column; gap: 16px; } ul { margin: 0; padding-left: 20px; } li { margin: 4px 0; }
    dl { display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; margin: 0; } dt { opacity: .7; } dd { margin: 0; text-align: right; }
    .md { line-height: 1.65; overflow-wrap: anywhere; } .md :is(h1, h2, h3) { margin: 1.1em 0 .4em; } .md :is(ul, ol) { padding-left: 22px; } .md table { border-collapse: collapse; } .md :is(td, th) { border: 1px solid #8884; padding: 4px 8px; }
    .status { max-width: 720px; margin: 40px auto; } .status h2 { display: flex; align-items: center; gap: 8px; } .failed h2 { color: var(--mat-sys-error, #b00020); } .hint { opacity: .75; }`,
})
export class SummaryResultComponent {
  readonly id = input.required<string>();

  private readonly service = inject(SummarizationService);
  private readonly notify = inject(NotificationService);
  private readonly clipboard = inject(Clipboard);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private polling?: Subscription;

  protected readonly summary = signal<Summary | null>(null);
  protected readonly progress = computed(() => {
    const s = this.summary();
    return s && s.progress_total ? Math.round((100 * s.progress_done) / s.progress_total) : 0;
  });

  constructor() {
    effect(() => {
      const id = Number(this.id());
      this.polling?.unsubscribe();  // route reuse: switching /summaries/1 -> /summaries/2 restarts polling
      this.summary.set(null);
      this.polling = this.service.watch(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (s) => this.summary.set(s),
        error: () => void this.router.navigate(['/history']),
      });
    });
  }

  protected copy(s: Summary): void {
    const text = [s.title, '', s.summary_content, '', s.key_takeaways.length ? 'Key takeaways:\n- ' + s.key_takeaways.join('\n- ') : ''].join('\n').trim();
    this.notify.success(this.clipboard.copy(text) ? 'Summary copied to clipboard' : 'Copy failed');
  }

  protected download(format: DownloadFormat): void {
    this.service.download(Number(this.id()), format).subscribe((name) => this.notify.success(`Downloaded ${name}`));
  }

  protected regenerate(): void {
    this.service.regenerate(Number(this.id())).subscribe((s) => {
      this.notify.info('Regenerating… the previous version stays in your history.');
      void this.router.navigate(['/summaries', s.id]);
    });
  }
}
