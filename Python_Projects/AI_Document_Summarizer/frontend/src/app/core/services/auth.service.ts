import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, of, tap } from 'rxjs';

import { LoginPayload, RegisterPayload, TokenResponse, User } from '../../shared/models/models';
import { ApiService } from './api.service';

const TOKEN_KEY = 'docsum.token';

/** Authentication state held in signals: components read `user()` / `isLoggedIn()` and re-render automatically. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  private readonly _user = signal<User | null>(null);
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);

  get token(): string | null { return localStorage.getItem(TOKEN_KEY); }

  login(payload: LoginPayload): Observable<TokenResponse> {
    return this.api.post<TokenResponse>('/auth/login', payload).pipe(tap((r) => this.startSession(r)));
  }

  register(payload: RegisterPayload): Observable<TokenResponse> {
    return this.api.post<TokenResponse>('/auth/register', payload).pipe(tap((r) => this.startSession(r)));
  }

  /** Called once at startup (provideAppInitializer): restores the session if a stored token is still valid. */
  restoreSession(): Observable<User | null> {
    if (!this.token) return of(null);
    return this.api.get<User>('/auth/me').pipe(
      tap((u) => this._user.set(u)),
      catchError(() => { this.clearSession(); return of(null); }),
    );
  }

  logout(redirect = true): void {
    this.clearSession();
    if (redirect) void this.router.navigate(['/login']);
  }

  private startSession(r: TokenResponse): void {
    localStorage.setItem(TOKEN_KEY, r.access_token);
    this._user.set(r.user);
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    this._user.set(null);
  }
}
