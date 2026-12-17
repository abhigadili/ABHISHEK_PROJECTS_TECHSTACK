import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { startWith } from 'rxjs';

import { DocumentService } from '../../core/services/document.service';
import { SettingsService } from '../../core/services/settings.service';
import { SummarizationService } from '../../core/services/summarization.service';
import { DocumentItem, IncludeOption, OptionCatalog, SummaryLength, SummaryStyle, SummaryType } from '../../shared/models/models';

@Component({
  selector: 'app-summarization',
  imports: [ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatSelectModule, MatInputModule, MatCheckboxModule, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Summarization options</h1>
    @if (doc(); as d) {
      <p class="doc"><mat-icon>{{ d.file_type === 'pdf' ? 'picture_as_pdf' : 'article' }}</mat-icon> {{ d.original_filename }}
        · {{ d.total_words }} words · <a [routerLink]="['/documents', d.id]">review text</a></p>
    }
    @if (catalog(); as c) {
      @if (!c.openai_configured) {
        <div class="warn"><mat-icon>warning</mat-icon> The server has no OPENAI_API_KEY configured, so summaries cannot be generated until the administrator sets it.</div>
      }
      <form [formGroup]="form" (ngSubmit)="submit()">
        <mat-card>
          <mat-card-content class="grid">
            <mat-form-field appearance="outline">
              <mat-label>Summary type</mat-label>
              <mat-select formControlName="summary_type">@for (o of c.summary_types; track o.value) { <mat-option [value]="o.value">{{ o.label }}</mat-option> }</mat-select>
              <mat-hint>{{ typeHint() }}</mat-hint>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Summary length</mat-label>
              <mat-select formControlName="summary_length">@for (o of c.summary_lengths; track o.value) { <mat-option [value]="o.value">{{ o.label }}{{ o.words ? ' (~' + o.words + ' words)' : '' }}</mat-option> }</mat-select>
            </mat-form-field>
            @if (isCustom()) {
              <mat-form-field appearance="outline">
                <mat-label>Custom length (words)</mat-label>
                <input matInput type="number" formControlName="custom_word_count" [min]="50" [max]="c.max_custom_summary_words" />
                <mat-hint>50 - {{ c.max_custom_summary_words }}</mat-hint>
                @if (form.controls.custom_word_count.invalid) { <mat-error>Enter a value between 50 and {{ c.max_custom_summary_words }}</mat-error> }
              </mat-form-field>
            }
            <mat-form-field appearance="outline">
              <mat-label>Language / style</mat-label>
              <mat-select formControlName="style">@for (o of c.styles; track o.value) { <mat-option [value]="o.value">{{ o.label }}</mat-option> }</mat-select>
            </mat-form-field>
            @if (c.models.length > 1) {
              <mat-form-field appearance="outline">
                <mat-label>AI model</mat-label>
                <mat-select formControlName="model">@for (m of c.models; track m) { <mat-option [value]="m">{{ m }}{{ m === c.default_model ? ' (default)' : '' }}</mat-option> }</mat-select>
              </mat-form-field>
            }
          </mat-card-content>
          <mat-card-content>
            <h3>Additional options</h3>
            <div class="checks">
              @for (o of c.include_options; track o.value) {
                <mat-checkbox [checked]="includes(o.value)" (change)="toggle(o.value, $event.checked)">{{ o.label }}</mat-checkbox>
              }
            </div>
            <p class="hint">Key takeaways are always included. Large documents are split into chunks, summarized separately and merged, which can take a few minutes.</p>
          </mat-card-content>
          <mat-card-actions align="end">
            <a mat-button [routerLink]="['/documents', documentId()]">Back</a>
            <button mat-flat-button type="submit" [disabled]="busy() || form.invalid || !c.openai_configured"><mat-icon>auto_awesome</mat-icon> Generate summary</button>
          </mat-card-actions>
        </mat-card>
      </form>
    }`,
  styles: `
    h1 { margin-top: 0; } .doc { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 8px 16px; padding-top: 16px; }
    .checks { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); } .hint { opacity: .7; font-size: .9rem; }
    .warn { display: flex; gap: 8px; align-items: center; padding: 10px 14px; border-radius: 8px; background: #fff4e5; color: #663c00; margin-bottom: 12px; }`,
})
export class SummarizationComponent {
  /** `:id` route parameter. */
  readonly id = input.required<string>();
  protected readonly documentId = computed(() => Number(this.id()));

  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly summaries = inject(SummarizationService);
  private readonly docs = inject(DocumentService);
  private readonly settings = inject(SettingsService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly doc = signal<DocumentItem | null>(null);
  protected readonly catalog = signal<OptionCatalog | null>(null);
  protected readonly busy = signal(false);

  protected readonly form = this.fb.group({
    summary_type: ['short' as SummaryType, Validators.required],
    summary_length: ['medium' as SummaryLength, Validators.required],
    custom_word_count: [300, [Validators.min(50), Validators.max(10000)]],
    style: ['professional' as SummaryStyle, Validators.required],
    model: [''],
    include: [['keywords'] as IncludeOption[]],
  });

  private readonly lengthValue = toSignal(this.form.controls.summary_length.valueChanges.pipe(startWith(this.form.controls.summary_length.value)), { requireSync: true });
  private readonly typeValue = toSignal(this.form.controls.summary_type.valueChanges.pipe(startWith(this.form.controls.summary_type.value)), { requireSync: true });
  protected readonly isCustom = computed(() => this.lengthValue() === 'custom');
  protected readonly typeHint = computed(() => TYPE_HINTS[this.typeValue()] ?? '');

  constructor() {
    const s = this.settings.settings();  // defaults chosen on the Settings page
    this.form.patchValue({ summary_type: s.summaryType, summary_length: s.summaryLength, custom_word_count: s.customWordCount, style: s.style, include: s.include });
    this.summaries.options().pipe(takeUntilDestroyed(this.destroyRef)).subscribe((c) => {
      this.catalog.set(c);
      this.form.patchValue({ model: c.default_model });
      this.form.controls.custom_word_count.addValidators(Validators.max(c.max_custom_summary_words));
    });
    effect(() => {
      this.docs.get(this.documentId()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (d) => this.doc.set(d), error: () => void this.router.navigate(['/history']) });
    });
  }

  protected includes(option: string): boolean { return this.form.controls.include.value.includes(option as IncludeOption); }

  protected toggle(option: string, checked: boolean): void {
    const current = this.form.controls.include.value.filter((o) => o !== option);
    this.form.controls.include.setValue(checked ? [...current, option as IncludeOption] : current);
  }

  protected submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    this.busy.set(true);
    this.summaries.generate({
      document_id: this.documentId(),
      summary_type: v.summary_type,
      summary_length: v.summary_length,
      custom_word_count: v.summary_length === 'custom' ? v.custom_word_count : null,
      style: v.style,
      include: v.include,
      model: v.model || null,
    }).subscribe({
      next: (s) => void this.router.navigate(['/summaries', s.id]),
      error: () => this.busy.set(false),
    });
  }
}

const TYPE_HINTS: Record<string, string> = {
  short: 'Core message in one or two paragraphs',
  detailed: 'All major points, organised with sub-headings',
  executive: 'Bottom line, findings, implications, next steps',
  bullets: 'Concise bullet list',
  technical: 'Keeps terminology, numbers and specifications',
  section_wise: 'One short summary per chapter / section',
  key_takeaways: 'Numbered list of the most important points',
  findings: 'Findings and conclusions with their evidence',
};
