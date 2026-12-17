import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Toast notifications (Material snack-bar). */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly snack = inject(MatSnackBar);

  success(message: string): void { this.snack.open(message, 'OK', { duration: 3500 }); }
  info(message: string): void { this.snack.open(message, 'OK', { duration: 5000 }); }
  error(message: string): void { this.snack.open(message, 'Dismiss', { duration: 8000, panelClass: 'snack-error' }); }
}
