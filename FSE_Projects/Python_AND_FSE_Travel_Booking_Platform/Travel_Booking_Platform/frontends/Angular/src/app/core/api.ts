import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type Dict = Record<string, any>;
export interface Page<T = any> { items: T[]; total: number; page: number; page_size: number; pages: number; }

function clean(params?: Dict): HttpParams {
  let p = new HttpParams();
  for (const [k, v] of Object.entries(params ?? {})) {
    if (v === null || v === undefined || v === '') continue;
    if (Array.isArray(v)) v.forEach((x) => (p = p.append(k, String(x))));
    else p = p.set(k, String(v));
  }
  return p;
}

/** Thin wrapper over HttpClient: the only place that knows the API base URL. */
@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);
  readonly base = environment.apiUrl;
  readonly media = environment.mediaUrl;

  get<T = any>(path: string, params?: Dict): Observable<T> { return this.http.get<T>(this.base + path, { params: clean(params) }); }
  post<T = any>(path: string, body: unknown = {}): Observable<T> { return this.http.post<T>(this.base + path, body); }
  put<T = any>(path: string, body: unknown = {}): Observable<T> { return this.http.put<T>(this.base + path, body); }
  patch<T = any>(path: string, body: unknown = {}): Observable<T> { return this.http.patch<T>(this.base + path, body); }
  delete<T = any>(path: string): Observable<T> { return this.http.delete<T>(this.base + path); }
  blob(path: string, params?: Dict): Observable<Blob> { return this.http.get(this.base + path, { params: clean(params), responseType: 'blob' }); }
  upload<T = any>(path: string, file: File): Observable<T> { const f = new FormData(); f.append('file', file); return this.http.post<T>(this.base + path, f); }

  /** Media URLs from the API may be relative (/media/...). */
  mediaUrl(u?: string | null): string { return !u ? '' : u.startsWith('http') ? u : this.media + u; }
}
