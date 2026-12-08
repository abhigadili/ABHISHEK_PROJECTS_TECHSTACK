import { Component, computed, inject, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { firstValueFrom } from 'rxjs';
import { fullRowKeys, type FieldDef } from '@hrp/api-contract';
import { titleCase } from '@hrp/utils';
import { Host } from './host';
import { TPipe } from './basics';
import { EmployeePickerComponent } from './employee-picker';
import { RichTextComponent } from './rich-text';

export interface FormDialogData {
  title: string;
  fields: FieldDef[];
  defaults?: Record<string, any>;
  submitLabel?: string;
  /** Throw an ApiError with fieldErrors to show server-side validation on the fields. */
  onSubmit: (values: Record<string, any>) => Promise<void> | void;
}

/** Reactive-forms dialog generated from FieldDef[] (client validation + server-side error mapping). */
@Component({
  selector: 'hrp-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    TPipe,
    EmployeePickerComponent,
    RichTextComponent,
  ],
  templateUrl: './form-dialog.component.html',
  styles: [
    `
      .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px 16px;
        padding-top: 6px;
        min-width: min(720px, 80vw);
      }
      .grid mat-form-field,
      .grid hrp-employee-picker,
      .grid hrp-rich-text {
        width: 100%;
        display: block;
      }
      @media (max-width: 640px) {
        .grid {
          grid-template-columns: 1fr;
          min-width: 0;
        }
      }
      .full {
        grid-column: 1/-1;
      }
      .lbl {
        font-size: 12px;
        color: var(--hrp-text-muted);
        margin-bottom: 4px;
      }
      .hint,
      .bad {
        font-size: 12px;
        color: var(--hrp-text-muted);
      }
      .bad {
        color: var(--hrp-danger);
      }
      .stars {
        display: flex;
        gap: 2px;
      }
      .star {
        border: 0;
        background: transparent;
        font-size: 24px;
        cursor: pointer;
        color: var(--hrp-border-strong);
      }
      .star.on {
        color: #f59e0b;
      }
    `,
  ],
})
export class FormDialogComponent {
  data = inject<FormDialogData>(MAT_DIALOG_DATA);
  private ref = inject(MatDialogRef<FormDialogComponent>);
  private host = inject(Host);
  private fb = inject(FormBuilder);
  busy = signal(false);
  title = titleCase;
  form: FormGroup = this.build();
  private build(): FormGroup {
    const g: Record<string, FormControl> = {};
    for (const f of this.data.fields) {
      const v: ValidatorFn[] = [];
      if (f.required)
        v.push(
          f.type === 'tags' || f.type === 'multiselect'
            ? (c) => (Array.isArray(c.value) && c.value.length ? null : { required: true })
            : Validators.required
        );
      if (f.type === 'email') v.push(Validators.email);
      let init = this.data.defaults?.[f.key];
      if (init === undefined || init === null)
        init = f.type === 'tags' || f.type === 'multiselect' ? [] : f.type === 'bool' ? false : '';
      g[f.key] = new FormControl(init, v);
    }
    return this.fb.group(g);
  }
  fullKeys = fullRowKeys(this.data.fields);
  selectedLabels(f: { key: string; choices?: { value: string; label: string }[]; options?: string[] }): string {
    const v = (this.form.get(f.key)?.value as string[]) ?? [];
    return v.map((x) => f.choices?.find((c) => c.value === x)?.label ?? this.title(x)).join(', ');
  }
  tagList = (k: string): string[] => (this.form.get(k)?.value as string[]) ?? [];
  addTag(k: string, v: string) {
    const t = (v ?? '').trim();
    if (t && !this.tagList(k).includes(t)) this.form.get(k)?.setValue([...this.tagList(k), t]);
  }
  removeTag(k: string, t: string) {
    this.form.get(k)?.setValue(this.tagList(k).filter((x) => x !== t));
  }
  err(k: string): string {
    const c = this.form.get(k);
    if (!c || !(c.touched || c.dirty) || !c.errors) return '';
    if (c.errors['server']) return String(c.errors['server']);
    if (c.errors['required']) return this.host.t('val.required');
    if (c.errors['email']) return this.host.t('val.email');
    return 'Invalid';
  }
  async submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.host.toast('warning', this.host.t('toast.invalidForm'));
      return;
    }
    this.busy.set(true);
    try {
      await this.data.onSubmit(this.form.getRawValue());
      this.ref.close(true);
    } catch (e: any) {
      if (e?.fieldErrors)
        for (const [k, m] of Object.entries(e.fieldErrors)) this.form.get(k)?.setErrors({ server: String(m) });
      else this.host.toast('error', e?.message ?? this.host.t('toast.error'));
    } finally {
      this.busy.set(false);
    }
  }
}

export const openForm = async (dialog: MatDialog, data: FormDialogData): Promise<boolean> =>
  !!(await firstValueFrom(
    dialog
      .open(FormDialogComponent, { data, width: '860px', maxWidth: '96vw', autoFocus: 'first-tabbable' })
      .afterClosed()
  ));
