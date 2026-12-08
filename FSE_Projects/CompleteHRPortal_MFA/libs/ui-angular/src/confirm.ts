import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { firstValueFrom } from 'rxjs';
import { TPipe } from './basics';

export interface ConfirmData {
  title: string;
  text?: string;
  confirmLabel?: string;
  danger?: boolean;
  askReason?: boolean;
}

@Component({
  selector: 'hrp-confirm',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, FormsModule, MatFormFieldModule, MatInputModule, TPipe],
  templateUrl: './confirm-dialog.component.html',
})
export class ConfirmDialogComponent {
  data = inject<ConfirmData>(MAT_DIALOG_DATA);
  ref = inject(MatDialogRef<ConfirmDialogComponent>);
  reason = '';
}

export const confirmDialog = async (
  dialog: MatDialog,
  data: ConfirmData
): Promise<{ ok: boolean; reason: string } | null> => {
  const r = await firstValueFrom(dialog.open(ConfirmDialogComponent, { data, width: '420px' }).afterClosed());
  return r?.ok ? r : null;
};
