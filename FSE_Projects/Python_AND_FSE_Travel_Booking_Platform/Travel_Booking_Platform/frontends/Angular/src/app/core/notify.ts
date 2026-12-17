import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { toApiError } from './interceptors';

@Injectable({ providedIn: 'root' })
export class Notify {
  private bar = inject(MatSnackBar);
  ok(msg: string): void { this.bar.open(msg, 'OK', { duration: 3500, panelClass: 'snack-ok' }); }
  error(e: unknown): string { const m = typeof e === 'string' ? e : toApiError(e).message; this.bar.open(m, 'Dismiss', { duration: 7000, panelClass: 'snack-err' }); return m; }
}
