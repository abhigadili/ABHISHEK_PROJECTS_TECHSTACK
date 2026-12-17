import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/** Drag-and-drop zone + "Browse" button. Validates extension and size on the client for instant feedback
 *  (the server repeats and strengthens every check - client checks are only a convenience). */
@Component({
  selector: 'app-file-upload',
  imports: [MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="zone" [class.over]="dragging()" [class.disabled]="disabled()" role="button" tabindex="0"
         (dragover)="onDragOver($event)" (dragleave)="dragging.set(false)" (drop)="onDrop($event)"
         (click)="picker.click()" (keydown.enter)="picker.click()" aria-label="Drop documents here or press Enter to browse">
      <mat-icon class="big">cloud_upload</mat-icon>
      <p class="title">Drag &amp; drop documents here</p>
      <p class="hint">or</p>
      <button mat-flat-button type="button" [disabled]="disabled()" (click)="$event.stopPropagation(); picker.click()">Browse files</button>
      <p class="hint">Supported: {{ extensions().join(', ') }} · max {{ maxSizeMb() }} MB each</p>
      <input #picker type="file" hidden [multiple]="multiple()" [accept]="extensions().join(',')" (change)="onPick($event)" />
    </div>
    @if (errors().length) {
      <ul class="errors">@for (e of errors(); track $index) { <li>{{ e }}</li> }</ul>
    }`,
  styles: `
    .zone { border: 2px dashed var(--mat-sys-outline, #888); border-radius: 16px; padding: 40px 16px; text-align: center; cursor: pointer; transition: background .15s, border-color .15s; }
    .zone.over { background: color-mix(in srgb, var(--mat-sys-primary, #06c) 10%, transparent); border-color: var(--mat-sys-primary, #06c); }
    .zone.disabled { opacity: .5; pointer-events: none; }
    .big { font-size: 56px; width: 56px; height: 56px; color: var(--mat-sys-primary, #06c); }
    .title { font-size: 1.15rem; margin: 8px 0 0; } .hint { margin: 8px 0; opacity: .7; font-size: .9rem; }
    .errors { color: var(--mat-sys-error, #b00020); margin: 12px 0 0; padding-left: 20px; }`,
})
export class FileUploadComponent {
  readonly extensions = input<string[]>(['.pdf', '.docx']);
  readonly maxSizeMb = input(20);
  readonly multiple = input(true);
  readonly disabled = input(false);
  readonly filesSelected = output<File[]>();

  protected readonly dragging = signal(false);
  protected readonly errors = signal<string[]>([]);

  protected onDragOver(event: DragEvent): void { event.preventDefault(); this.dragging.set(true); }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    this.accept(Array.from(event.dataTransfer?.files ?? []));
  }

  protected onPick(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.accept(Array.from(input.files ?? []));
    input.value = ''; // allow picking the same file again after removing it
  }

  private accept(files: File[]): void {
    const errors: string[] = [];
    const valid: File[] = [];
    for (const file of files) {
      const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
      if (!this.extensions().includes(ext)) errors.push(`"${file.name}": unsupported type (allowed: ${this.extensions().join(', ')}).`);
      else if (file.size === 0) errors.push(`"${file.name}" is empty.`);
      else if (file.size > this.maxSizeMb() * 1024 * 1024) errors.push(`"${file.name}" is larger than ${this.maxSizeMb()} MB.`);
      else valid.push(file);
    }
    this.errors.set(errors);
    if (valid.length) this.filesSelected.emit(this.multiple() ? valid : valid.slice(0, 1));
  }
}
