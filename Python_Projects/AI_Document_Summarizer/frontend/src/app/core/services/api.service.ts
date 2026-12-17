import { HttpClient, HttpEvent, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

/** Thin wrapper over HttpClient: one place that knows the backend base URL. Feature services build on it. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = environment.apiBaseUrl;

  get<T>(path: string, params?: Record<string, string | number | boolean | undefined | null>, headers?: Record<string, string>): Observable<T> {
    return this.http.get<T>(this.baseUrl + path, { params: this.toParams(params), headers });
  }

  post<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http.post<T>(this.baseUrl + path, body);
  }

  delete(path: string): Observable<void> {
    return this.http.delete<void>(this.baseUrl + path);
  }

  /** Multipart upload with progress events (reportProgress). */
  upload<T>(path: string, form: FormData): Observable<HttpEvent<T>> {
    return this.http.post<T>(this.baseUrl + path, form, { reportProgress: true, observe: 'events' });
  }

  /** Binary download; keeps headers so the caller can read Content-Disposition. */
  blob(path: string) {
    return this.http.get(this.baseUrl + path, { responseType: 'blob', observe: 'response' });
  }

  private toParams(params?: Record<string, string | number | boolean | undefined | null>): HttpParams {
    let result = new HttpParams();
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value !== undefined && value !== null && value !== '') result = result.set(key, String(value));
    }
    return result;
  }
}
