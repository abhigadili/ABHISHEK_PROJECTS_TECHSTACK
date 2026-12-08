import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, firstValueFrom, throwError } from 'rxjs';
import type { ApiErrorBody } from '@hrp/remote-contract';
import { Host } from './host';

export class ApiError extends Error implements ApiErrorBody {
  status: number;
  code?: string;
  fieldErrors?: Record<string, string>;
  correlationId?: string;
  constructor(b: ApiErrorBody) {
    super(b.message);
    this.status = b.status;
    this.code = b.code;
    this.fieldErrors = b.fieldErrors;
    this.correlationId = b.correlationId;
  }
}
const toApiError = (e: unknown): ApiError => {
  if (e instanceof ApiError) return e;
  const h = e as HttpErrorResponse;
  const b = (h?.error ?? {}) as Record<string, any>;
  return new ApiError({
    status: h?.status ?? 0,
    code: b['code'],
    message: b['message'] || (h?.status === 0 ? 'Cannot reach the HR API' : h?.statusText || 'Request failed'),
    fieldErrors: b['fieldErrors'],
    correlationId: b['correlationId'],
  });
};

/** Thin HttpClient wrapper: base URL from the host, normalised errors, promise helpers for imperative code. */
@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);
  private host = inject(Host);
  private url = (p: string) => this.host.apiBase + p;
  private params(q?: Record<string, any>): HttpParams {
    let hp = new HttpParams();
    for (const [k, v] of Object.entries(q ?? {}))
      if (v !== undefined && v !== null && v !== '') hp = hp.set(k, String(v));
    return hp;
  }
  private wrap<T>(o: Observable<T>): Observable<T> {
    return o.pipe(catchError((e) => throwError(() => toApiError(e))));
  }
  get$<T>(p: string, q?: Record<string, any>) {
    return this.wrap(this.http.get<T>(this.url(p), { params: this.params(q) }));
  }
  post$<T>(p: string, b?: unknown) {
    return this.wrap(this.http.post<T>(this.url(p), b ?? {}));
  }
  put$<T>(p: string, b?: unknown) {
    return this.wrap(this.http.put<T>(this.url(p), b ?? {}));
  }
  patch$<T>(p: string, b?: unknown) {
    return this.wrap(this.http.patch<T>(this.url(p), b ?? {}));
  }
  delete$<T>(p: string) {
    return this.wrap(this.http.delete<T>(this.url(p)));
  }
  get = <T>(p: string, q?: Record<string, any>) => firstValueFrom(this.get$<T>(p, q));
  post = <T>(p: string, b?: unknown) => firstValueFrom(this.post$<T>(p, b));
  put = <T>(p: string, b?: unknown) => firstValueFrom(this.put$<T>(p, b));
  patch = <T>(p: string, b?: unknown) => firstValueFrom(this.patch$<T>(p, b));
  del = <T>(p: string) => firstValueFrom(this.delete$<T>(p));
  upload = <T>(p: string, form: FormData) => firstValueFrom(this.wrap(this.http.post<T>(this.url(p), form)));
  blob = (p: string) => firstValueFrom(this.wrap(this.http.get(this.url(p), { responseType: 'blob' })));
  /** Safe fetch for optional data (returns null on 4xx/5xx). */
  safe = async <T>(p: string, q?: Record<string, any>): Promise<T | null> => {
    try {
      return await this.get<T>(p, q);
    } catch {
      return null;
    }
  };
}
