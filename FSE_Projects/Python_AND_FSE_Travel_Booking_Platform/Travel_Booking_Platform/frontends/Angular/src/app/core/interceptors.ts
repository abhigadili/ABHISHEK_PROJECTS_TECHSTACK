import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from 'rxjs';
import { Auth } from './auth';
import { environment } from '../../environments/environment';

let refreshing = false;
const refreshed$ = new BehaviorSubject<string | null>(null);
const isAuthCall = (url: string) => /\/auth\/(login|register|refresh|forgot-password|reset-password)/.test(url);

/** Adds the bearer token and transparently refreshes it once on a 401 (single-flight, rotating refresh tokens). */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const withToken = (token: string | null) => (token && req.url.startsWith(environment.apiUrl) ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);

  return next(withToken(auth.accessToken)).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status !== 401 || isAuthCall(req.url) || !auth.refreshToken) return throwError(() => err);
      if (!refreshing) {
        refreshing = true;
        refreshed$.next(null);
        return auth.refresh().pipe(
          switchMap((r) => { refreshing = false; refreshed$.next(r['access_token']); return next(withToken(r['access_token'])); }),
          catchError((e) => { refreshing = false; auth.clear(); router.navigate(['/login'], { queryParams: { expired: 1 } }); return throwError(() => e); }),
        );
      }
      return refreshed$.pipe(filter((t) => t !== null), take(1), switchMap((t) => next(withToken(t))));
    }),
  );
};

/** Normalises API failures ({detail, code, errors}) into an `ApiError` carried on the error object. */
export interface ApiError { message: string; code: string; status: number; fields: Record<string, string>; }
export function toApiError(e: any): ApiError {
  if (e && e.apiError) return e.apiError;
  const body = e?.error;
  const fields: Record<string, string> = {};
  for (const f of body?.errors ?? []) fields[String(f.field ?? '').split('.').pop() ?? ''] = f.message;
  const first = body?.errors?.[0];
  let message = body?.detail ?? (e?.status === 0 ? 'Cannot reach the server. Check that the backend is running.' : 'Something went wrong. Please try again.');
  if (body?.code === 'validation_error' && first) message = `${String(first.field ?? '').replace(/^.*?\./, '')}: ${first.message}`.replace(/^: /, '');
  return { message, code: body?.code ?? 'error', status: e?.status ?? 0, fields };
}
