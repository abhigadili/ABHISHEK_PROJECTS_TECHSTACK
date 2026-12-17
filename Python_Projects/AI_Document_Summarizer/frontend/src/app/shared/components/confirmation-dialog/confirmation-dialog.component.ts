import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';

export interface ConfirmData { title: string; message: string; confirmLabel?: string; destructive?: boolean; }

@Component({
  selector: 'app-confirmation-dialog',
  imports: [MatDialogModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>{{ data.message }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button [color]="data.destructive === false ? 'primary' : 'warn'" [mat-dialog-close]="true" cdkFocusInitial>
        {{ data.confirmLabel ?? 'Delete' }}
      </button>
    </mat-dialog-actions>`,
})
export class ConfirmationDialogComponent {
  protected readonly data = inject<ConfirmData>(MAT_DIALOG_DATA);
}

/** Helper: `confirm(dialog, {...}).subscribe(ok => ...)` */
export function confirm(dialog: MatDialog, data: ConfirmData): Observable<boolean> {
  return dialog.open(ConfirmationDialogComponent, { data, width: '420px' }).afterClosed().pipe(map((r) => r === true));
}
