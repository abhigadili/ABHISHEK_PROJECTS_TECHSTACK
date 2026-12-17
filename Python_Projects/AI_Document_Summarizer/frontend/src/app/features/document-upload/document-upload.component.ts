import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router, RouterLink } from '@angular/router';
import { concatMap, from, catchError, tap, last, EMPTY } from 'rxjs';

import { DocumentService } from '../../core/services/document.service';
import { NotificationService } from '../../core/services/notification.service';
import { FileUploadComponent } from '../../shared/components/file-upload/file-upload.component';
import { DocumentItem } from '../../shared/models/models';
import { FileSizePipe } from '../../shared/pipes/file-size.pipe';

type State = 'ready' | 'uploading' | 'done' | 'error';
interface QueueItem { id: number; file: File; state: State; percent: number; error?: string; document?: DocumentItem; }

@Component({
  selector: 'app-document-upload',
  imports: [FileUploadComponent, MatCardModule, MatButtonModule, MatIconModule, MatListModule, MatProgressBarModule, FileSizePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Upload documents</h1>
    <app-file-upload [maxSizeMb]="20" [disabled]="uploading()" (filesSelected)="add($event)" />

    @if (queue().length) {
      <mat-card class="queue">
        <mat-card-header><mat-card-title>Selected documents ({{ queue().length }})</mat-card-title></mat-card-header>
        <mat-card-content>
          @for (item of queue(); track item.id) {
            <div class="row">
              <mat-icon>{{ item.file.name.toLowerCase().endsWith('.pdf') ? 'picture_as_pdf' : 'article' }}</mat-icon>
              <div class="info">
                <div class="name">{{ item.file.name }}</div>
                <div class="meta">
                  {{ item.file.name.toLowerCase().endsWith('.pdf') ? 'PDF' : 'DOCX' }} · {{ item.file.size | fileSize }}
                  @switch (item.state) {
                    @case ('done') { · <span class="ok">Uploaded &amp; text extracted ({{ item.document?.total_words }} words{{ item.document?.total_pages ? ', ' + item.document?.total_pages + ' pages' : '' }})</span> }
                    @case ('error') { · <span class="err">{{ item.error }}</span> }
                  }
                </div>
                @if (item.state === 'uploading') {
                  <mat-progress-bar [mode]="item.percent >= 100 ? 'indeterminate' : 'determinate'" [value]="item.percent" />
                  <div class="meta">{{ item.percent >= 100 ? 'Extracting text…' : item.percent + '%' }}</div>
                }
              </div>
              @if (item.state === 'ready' || item.state === 'error') {
                <button mat-icon-button (click)="remove(item.id)" aria-label="Remove file"><mat-icon>close</mat-icon></button>
              }
              @if (item.state === 'done' && item.document) {
                <a mat-button [routerLink]="['/documents', item.document.id]">Preview</a>
                <a mat-flat-button [routerLink]="['/documents', item.document.id, 'summarize']">Summarize</a>
              }
            </div>
          }
        </mat-card-content>
        <mat-card-actions align="end">
          <button mat-button (click)="queue.set([])" [disabled]="uploading()">Clear</button>
          <button mat-flat-button (click)="uploadAll()" [disabled]="uploading() || pendingCount() === 0">
            <mat-icon>cloud_upload</mat-icon> Upload {{ pendingCount() }} file(s)
          </button>
        </mat-card-actions>
      </mat-card>
    }`,
  styles: `
    h1 { margin-top: 0; } .queue { margin-top: 20px; }
    .row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid color-mix(in srgb, currentColor 12%, transparent); }
    .info { flex: 1; min-width: 0; } .name { font-weight: 500; overflow-wrap: anywhere; } .meta { font-size: .85rem; opacity: .75; }
    .ok { color: #2e7d32; opacity: 1; } .err { color: var(--mat-sys-error, #b00020); opacity: 1; }`,
})
export class DocumentUploadComponent {
  private readonly docs = inject(DocumentService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);
  private nextId = 1;

  protected readonly queue = signal<QueueItem[]>([]);
  protected readonly uploading = computed(() => this.queue().some((i) => i.state === 'uploading'));
  protected readonly pendingCount = computed(() => this.queue().filter((i) => i.state === 'ready' || i.state === 'error').length);

  protected add(files: File[]): void {
    this.queue.update((q) => [...q, ...files.map((file): QueueItem => ({ id: this.nextId++, file, state: 'ready', percent: 0 }))]);
  }

  protected remove(id: number): void { this.queue.update((q) => q.filter((i) => i.id !== id)); }

  private patch(id: number, change: Partial<QueueItem>): void {
    this.queue.update((q) => q.map((i) => (i.id === id ? { ...i, ...change } : i)));
  }

  /** Uploads sequentially (concatMap): one failure does not stop the others and the server is not flooded. */
  protected uploadAll(): void {
    const todo = this.queue().filter((i) => i.state === 'ready' || i.state === 'error');
    from(todo).pipe(
      concatMap((item) => {
        this.patch(item.id, { state: 'uploading', percent: 0, error: undefined });
        return this.docs.upload(item.file).pipe(
          tap((event) => {
            if (event.kind === 'progress') this.patch(item.id, { percent: event.percent });
            else this.patch(item.id, { state: 'done', percent: 100, document: event.document });
          }),
          last(),
          catchError((e) => {
            this.patch(item.id, { state: 'error', error: e.error?.detail ?? 'Upload failed' });
            return EMPTY;
          }),
        );
      }),
    ).subscribe({
      complete: () => {
        const done = this.queue().filter((i) => i.state === 'done');
        if (done.length === 1 && todo.length === 1) void this.router.navigate(['/documents', done[0].document!.id]);
        else if (done.length) this.notify.success(`${done.length} document(s) uploaded.`);
      },
    });
  }
}
