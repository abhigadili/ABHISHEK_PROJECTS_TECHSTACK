import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/** Turns backend error bodies ({detail, code}) into readable messages. Central place = consistent UX. */
export function messageOf(error: HttpErrorResponse): string {
  if (error.status === 0) return 'Cannot reach the server. Is the backend running?';
  const detail = (error.error as { detail?: unknown } | null)?.detail;
  if (typeof detail === 'string') return detail;
  return `Request failed (${error.status})`;
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notify = inject(NotificationService);
  const auth = inject(AuthService);
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const isAuthCall = req.url.includes('/auth/login') || req.url.includes('/auth/register');
      if (error.status === 401 && !isAuthCall) {
        auth.logout();
        notify.info('Your session has expired. Please log in again.');
      } else if (!isAuthCall && !req.headers.has('X-Quiet')) {
        notify.error(messageOf(error));  // components can opt out of the toast with the "X-Quiet" header
      }
      return throwError(() => error);
    }),
  );
};
