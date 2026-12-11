import { Injectable, InjectionToken, NgZone, inject, signal } from '@angular/core';
import { getLocale, setLocale, t as translate, type Locale } from '@ecom/i18n';
import type { ThemePrefs } from '@ecom/design-tokens';
import type { HostContext, SessionUser } from '@ecom/remote-contract';

export const HOST_CONTEXT = new InjectionToken<HostContext>('HOST_CONTEXT');

/** Signal facade over the framework-agnostic HostContext (session, theme, locale, toast, navigation). */
@Injectable({ providedIn: 'root' })
export class Host {
  readonly ctx = inject(HOST_CONTEXT);
  private zone = inject(NgZone);
  readonly locale = signal<Locale>(this.ctx.locale());
  readonly theme = signal<ThemePrefs>(this.ctx.theme());
  readonly user = signal<SessionUser | null>(this.ctx.session.user());
  constructor() {
    // each remote bundle carries its own copy of @ecom/i18n: push the host's locale into it (and keep it in sync)
    setLocale(this.ctx.locale());
    this.ctx.onLocaleChange((l) => this.zone.run(() => { setLocale(l); this.locale.set(l); }));
    this.ctx.onThemeChange((t) => this.zone.run(() => this.theme.set(t)));
    this.ctx.session.onChange((u) => this.zone.run(() => this.user.set(u)));
  }
  t = (text: string, vars?: Record<string, string | number>) => { this.locale(); return translate(text, vars); };
  hasRole = (...r: string[]) => { this.user(); return this.ctx.session.hasRole(...r); };
  isStaff = () => { this.user(); return this.ctx.session.isStaff(); };
  toast = (kind: 'success' | 'error' | 'info' | 'warning', message: string) => this.ctx.toast(kind, message);
  navigate = (to: string, replace = false) => this.ctx.navigate(to, { replace });
  currentLocale = getLocale;
}
