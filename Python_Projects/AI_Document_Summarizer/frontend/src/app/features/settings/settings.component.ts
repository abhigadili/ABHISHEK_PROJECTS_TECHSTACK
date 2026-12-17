import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { SettingsService } from '../../core/services/settings.service';
import { SummarizationService } from '../../core/services/summarization.service';
import { IncludeOption, OptionCatalog } from '../../shared/models/models';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatSelectModule, MatInputModule, MatCheckboxModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Settings</h1>
    <div class="grid">
      <mat-card>
        <mat-card-header><mat-card-title>Default summary options</mat-card-title><mat-card-subtitle>Pre-selected when you summarize a document (stored in this browser)</mat-card-subtitle></mat-card-header>
        @if (catalog(); as c) {
          <form [formGroup]="form" (ngSubmit)="save()">
            <mat-card-content class="fields">
              <mat-form-field appearance="outline"><mat-label>Default summary type</mat-label>
                <mat-select formControlName="summaryType">@for (o of c.summary_types; track o.value) { <mat-option [value]="o.value">{{ o.label }}</mat-option> }</mat-select></mat-form-field>
              <mat-form-field appearance="outline"><mat-label>Default summary length</mat-label>
                <mat-select formControlName="summaryLength">@for (o of c.summary_lengths; track o.value) { <mat-option [value]="o.value">{{ o.label }}</mat-option> }</mat-select></mat-form-field>
              <mat-form-field appearance="outline"><mat-label>Default custom length (words)</mat-label><input matInput type="number" formControlName="customWordCount" min="50" [max]="c.max_custom_summary_words" /></mat-form-field>
              <mat-form-field appearance="outline"><mat-label>Default language / style</mat-label>
                <mat-select formControlName="style">@for (o of c.styles; track o.value) { <mat-option [value]="o.value">{{ o.label }}</mat-option> }</mat-select></mat-form-field>
              <div class="checks">@for (o of c.include_options; track o.value) { <mat-checkbox [checked]="includes(o.value)" (change)="toggle(o.value, $event.checked)">{{ o.label }}</mat-checkbox> }</div>
            </mat-card-content>
            <mat-card-actions align="end"><button mat-button type="button" (click)="reset()">Reset</button><button mat-flat-button type="submit">Save</button></mat-card-actions>
          </form>
        }
      </mat-card>
      <mat-card>
        <mat-card-header><mat-card-title>Account &amp; application</mat-card-title></mat-card-header>
        <mat-card-content>
          <dl>
            <dt>Signed in as</dt><dd>{{ auth.user()?.username }} ({{ auth.user()?.email }})</dd>
            @if (catalog(); as c) {
              <dt>Supported files</dt><dd>{{ c.allowed_extensions.join(', ') }}</dd>
              <dt>Maximum file size</dt><dd>{{ c.max_upload_size_mb }} MB</dd>
              <dt>AI model</dt><dd>{{ c.default_model }}</dd>
              <dt>AI available</dt><dd>{{ c.openai_configured ? 'Yes' : 'No - OPENAI_API_KEY is not configured on the server' }}</dd>
              <dt>Max custom length</dt><dd>{{ c.max_custom_summary_words }} words</dd>
            }
          </dl>
          <p class="hint">Scanned (image-only) PDFs are not supported because OCR is not part of this version.</p>
        </mat-card-content>
      </mat-card>
    </div>`,
  styles: `
    h1 { margin-top: 0; } .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 16px; align-items: start; }
    .fields { display: grid; gap: 4px; padding-top: 16px; } .checks { display: grid; } dl { display: grid; grid-template-columns: auto 1fr; gap: 6px 16px; } dt { opacity: .7; } dd { margin: 0; } .hint { opacity: .7; font-size: .9rem; }`,
})
export class SettingsComponent {
  protected readonly auth = inject(AuthService);
  private readonly settings = inject(SettingsService);
  private readonly notify = inject(NotificationService);
  protected readonly catalog = signal<OptionCatalog | null>(null);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    summaryType: [this.settings.settings().summaryType],
    summaryLength: [this.settings.settings().summaryLength],
    customWordCount: [this.settings.settings().customWordCount],
    style: [this.settings.settings().style],
    include: [this.settings.settings().include],
  });

  constructor() {
    inject(SummarizationService).options().pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((c) => this.catalog.set(c));
  }

  protected includes(option: string): boolean { return this.form.controls.include.value.includes(option as IncludeOption); }

  protected toggle(option: string, checked: boolean): void {
    const rest = this.form.controls.include.value.filter((o) => o !== option);
    this.form.controls.include.setValue(checked ? [...rest, option as IncludeOption] : rest);
  }

  protected save(): void {
    this.settings.update(this.form.getRawValue());
    this.notify.success('Settings saved');
  }

  protected reset(): void {
    this.settings.reset();
    this.form.reset(this.settings.settings());
    this.notify.info('Defaults restored');
  }
}
