import { Injectable, InjectionToken, NgZone, computed, inject, signal, type Signal } from '@angular/core';
import { translate, bcp47 } from '@hrp/i18n';
import type { HostContext, Locale, SessionUser, ThemeMode } from '@hrp/remote-contract';

export const HOST_CONTEXT = new InjectionToken<HostContext>('HOST_CONTEXT');

/** Signal facade over the framework-agnostic HostContext (session, theme, locale, toast, navigation). */
@Injectable({ providedIn: 'root' })
export class Host {
  readonly ctx = inject(HOST_CONTEXT);
  private zone = inject(NgZone);
  readonly locale = signal<Locale>(this.ctx.locale());
  readonly theme = signal<ThemeMode>(this.ctx.theme());
  readonly user = signal<SessionUser | null>(this.ctx.session.user());
  readonly bcp47: Signal<string> = computed(() => bcp47(this.locale()));
  readonly apiBase = this.ctx.apiBaseUrl;
  constructor() {
    this.ctx.onLocaleChange((l) => this.zone.run(() => this.locale.set(l)));
    this.ctx.onThemeChange((t) => this.zone.run(() => this.theme.set(t)));
    this.ctx.session.onChange((u) => this.zone.run(() => this.user.set(u)));
  }
  t(key: string, fallback?: string, params?: Record<string, string | number>): string {
    return translate(this.locale(), key, fallback, params);
  }
  hasRole = (...r: string[]) => {
    this.user();
    return this.ctx.session.hasRole(...r);
  };
  toast = (kind: 'success' | 'error' | 'info' | 'warning', message: string) => this.ctx.toast(kind, message);
  navigate = (to: string, replace = false) => this.ctx.navigate(to, { replace });
}
