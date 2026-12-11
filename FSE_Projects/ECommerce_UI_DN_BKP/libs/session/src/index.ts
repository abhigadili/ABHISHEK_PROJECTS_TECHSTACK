import { api, setTransport, type ApiError } from '@ecom/api-contract';
import type { HostSession, SessionUser } from '@ecom/remote-contract';
import { createLogger } from '@ecom/logger';
import { createHttp } from './http';
export { createHttp, lastCorrelationId } from './http';

const KEY = 'ecom.session';
const log = createLogger('session');
interface Stored { access: string; refresh: string; remember: boolean }
type Listener = (u: SessionUser | null) => void;

/** Owns tokens + the current user. Tokens live in sessionStorage (tab-scoped) or, with "remember me", localStorage; a BroadcastChannel keeps tabs in sync (logout everywhere). */
export function createSession(unit = 'shell') {
  let tokens: Stored | null = null; let user: SessionUser | null = null; let refreshing: Promise<string | null> | null = null;
  const listeners = new Set<Listener>(); const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('ecom-session') : null;
  const read = (): Stored | null => { try { return JSON.parse(sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const write = (t: Stored | null) => { try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); if (t) (t.remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(t)); } catch { /* storage blocked */ } };
  const emit = () => listeners.forEach((cb) => cb(user));
  tokens = read();

  const http = createHttp({ unit, getToken: () => tokens?.access ?? null, refresh: () => refresh(), onAuthLost: () => { void clear('expired'); } });
  setTransport(http);

  async function refresh(): Promise<string | null> {
    if (!tokens?.refresh) return null;
    if (refreshing) return refreshing;
    const rt = tokens.refresh;
    refreshing = (async () => {
      try {
        const r: any = await api.identity.postAuthRefresh({ body: { refreshToken: rt } });
        tokens = { access: r.accessToken, refresh: r.refreshToken || rt, remember: tokens?.remember ?? false }; write(tokens); bc?.postMessage({ type: 'tokens' });
        log.debug('Token refreshed'); return tokens.access;
      } catch (e) { log.warn('Token refresh failed', { status: (e as ApiError).status }); return null; }
      finally { refreshing = null; }
    })();
    return refreshing;
  }
  async function loadUser() {
    const me: any = await api.identity.getAuthMe();
    user = { id: me.id, userName: me.userName, email: me.email, firstName: me.firstName, lastName: me.lastName, roles: me.roles || [], emailConfirmed: me.emailConfirmed };
    emit();
  }
  async function clear(reason: string) {
    log.info('Session cleared', { reason }); tokens = null; user = null; write(null); bc?.postMessage({ type: 'cleared' }); emit();
  }
  bc && (bc.onmessage = async (m) => {
    if (m.data?.type === 'cleared') { tokens = null; user = null; emit(); }
    if (m.data?.type === 'tokens') { tokens = read(); }
    if (m.data?.type === 'login') { tokens = read(); if (tokens) await loadUser().catch(() => undefined); }
  });

  const session: HostSession & { init(): Promise<void>; login(u: string, p: string, remember: boolean): Promise<SessionUser>; clear(reason: string): Promise<void>; http: typeof http; setUser(u: SessionUser): void } = {
    user: () => user, accessToken: () => tokens?.access ?? null, refresh,
    async logout() {
      const had = tokens; try { if (had) await api.identity.postAuthLogout({ body: {} }); } catch { /* token may already be dead */ } log.info('Logout'); await clear('logout');
    },
    hasRole: (...r) => !!user && r.some((x) => user!.roles.includes(x)),
    isStaff: () => !!user && (user.roles.includes('Admin') || user.roles.includes('Manager')),
    onChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
    async init() { if (tokens) { try { await loadUser(); } catch { await clear('init-failed'); } } },
    async login(userNameOrEmail, password, remember) {
      const r: any = await api.identity.postAuthLogin({ body: { userNameOrEmail, password } });
      tokens = { access: r.accessToken, refresh: r.refreshToken, remember }; write(tokens); await loadUser(); bc?.postMessage({ type: 'login' }); log.info('Login succeeded', { roles: user!.roles });
      return user!;
    },
    clear, http, setUser(u) { user = u; emit(); },
  };
  return session;
}
export type Session = ReturnType<typeof createSession>;
