import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, firstValueFrom, tap } from 'rxjs';
import { Api, Dict } from './api';

const ACCESS = 'td_access';
const REFRESH = 'td_refresh';

@Injectable({ providedIn: 'root' })
export class Auth {
  private api = inject(Api);
  private router = inject(Router);
  readonly user = signal<Dict | null>(null);
  readonly ready = signal(false);
  readonly loggedIn = computed(() => !!this.user());
  readonly isStaff = computed(() => (this.user()?.['roles'] ?? []).some((r: string) => r !== 'CUSTOMER'));
  readonly picture = computed(() => this.api.mediaUrl(this.user()?.['profile_picture_url']));

  get accessToken(): string | null { return localStorage.getItem(ACCESS); }
  get refreshToken(): string | null { return localStorage.getItem(REFRESH); }

  can(...perms: string[]): boolean {
    const have: string[] = this.user()?.['permissions'] ?? [];
    return perms.some((p) => have.includes(p));
  }
  hasRole(...roles: string[]): boolean { return (this.user()?.['roles'] ?? []).some((r: string) => roles.includes(r)); }

  private store(res: Dict): void {
    localStorage.setItem(ACCESS, res['access_token']);
    localStorage.setItem(REFRESH, res['refresh_token']);
    if (res['user']) this.user.set(res['user']);
  }

  login(email: string, password: string): Observable<Dict> { return this.api.post('/auth/login', { email, password }).pipe(tap((r) => this.store(r))); }
  register(body: Dict): Observable<Dict> { return this.api.post('/auth/register', body); }

  /** Called once at startup: restores the session from the stored token. */
  async restore(): Promise<void> {
    if (this.accessToken) {
      try { this.user.set(await firstValueFrom(this.api.get('/auth/me'))); } catch { this.clear(); }
    }
    this.ready.set(true);
  }

  refreshUser(): void { this.api.get('/auth/me').subscribe((u) => this.user.set(u)); }

  /** Rotating refresh token: each refresh returns a new pair. */
  refresh(): Observable<Dict> { return this.api.post('/auth/refresh', { refresh_token: this.refreshToken }).pipe(tap((r) => this.store(r))); }

  clear(): void { localStorage.removeItem(ACCESS); localStorage.removeItem(REFRESH); this.user.set(null); }

  logout(): void {
    const rt = this.refreshToken;
    if (rt) this.api.post('/auth/logout', { refresh_token: rt }).subscribe({ error: () => {} });
    this.clear();
    this.router.navigate(['/login']);
  }
}
