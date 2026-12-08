import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { firstValueFrom } from 'rxjs';
import { TPipe } from './basics';

export interface ConfirmData { title: string; text?: string; confirmLabel?: string; danger?: boolean; askReason?: boolean }

@Component({
  selector: 'hrp-confirm', standalone: true, imports: [MatDialogModule, MatButtonModule, FormsModule, MatFormFieldModule, MatInputModule, TPipe],
  template: `<h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      @if (data.text) { <p>{{ data.text }}</p> }
      @if (data.askReason) { <mat-form-field appearance="outline" style="width:100%"><mat-label>{{ 'common.reason' | t }}</mat-label><textarea matInput rows="3" [(ngModel)]="reason"></textarea></mat-form-field> }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>{{ 'common.cancel' | t }}</button>
      <button mat-flat-button [style.background]="data.danger ? 'var(--hrp-danger)' : ''" [mat-dialog-close]="{ ok: true, reason }">{{ data.confirmLabel || ('common.confirmBtn' | t) }}</button>
    </mat-dialog-actions>`,
})
export class ConfirmDialogComponent {
  data = inject<ConfirmData>(MAT_DIALOG_DATA);
  ref = inject(MatDialogRef<ConfirmDialogComponent>);
  reason = '';
}

export const confirmDialog = async (dialog: MatDialog, data: ConfirmData): Promise<{ ok: boolean; reason: string } | null> => {
  const r = await firstValueFrom(dialog.open(ConfirmDialogComponent, { data, width: '420px' }).afterClosed());
  return r?.ok ? r : null;
};
