'use client';
/**
 * Bridge for the Next.js micro-frontends (rendered inside an iframe of the React shell). Implements the same HostContext the
 * federated remotes get, so shared UI (libs/ui-react) works unchanged. Messages are described in libs/remote-contract.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { applyTheme, DEFAULT_PREFS, loadPrefs, type ThemePrefs } from '@ecom/design-tokens';
import { getLocale, onLocaleChange, setLocale as setI18n, type Locale } from '@ecom/i18n';
import { configureLogger, createLogger, installGlobalHandlers } from '@ecom/logger';
import { createHttp } from '@ecom/session';
import { setTransport } from '@ecom/api-contract';
import type { BridgeToHost, BridgeToRemote, HostContext, HostLocation, SessionUser, ToastKind } from '@ecom/remote-contract';
import { HostProvider, Skeleton, useT } from '@ecom/ui-react';

const SHELL = process.env['NEXT_PUBLIC_SHELL_URL'] || '';
const inFrame = () => typeof window !== 'undefined' && window.parent !== window;
const post = (m: BridgeToHost) => { try { window.parent.postMessage(m, window.location.origin); } catch { /* detached */ } };

function createBridge(unit: string, basePath: string) {
  let token: string | null = null; let user: SessionUser | null = null; let theme: ThemePrefs = DEFAULT_PREFS; let route = '/'; let refreshId = 0;
  const pending = new Map<number, (t: string | null) => void>(); const userL = new Set<(u: SessionUser | null) => void>(); const themeL = new Set<(t: ThemePrefs) => void>(); const locL = new Set<(h: HostLocation) => void>();
  const bus = new Map<string, Set<(p: unknown) => void>>();
  const http = createHttp({ unit, getToken: () => token, refresh: () => new Promise((res) => { const id = ++refreshId; pending.set(id, res); post({ ecom: 1, type: 'refresh', id }); setTimeout(() => { if (pending.delete(id)) res(null); }, 8000); }), onAuthLost: () => post({ ecom: 1, type: 'logout' }) });
  setTransport(http);
  const session = { user: () => user, accessToken: () => token, refresh: () => Promise.resolve(token), logout: async () => post({ ecom: 1, type: 'logout' }), hasRole: (...r: string[]) => !!user && r.some((x) => user!.roles.includes(x)), isStaff: () => !!user && (user.roles.includes('Admin') || user.roles.includes('Manager')), onChange: (cb: (u: SessionUser | null) => void) => { userL.add(cb); return () => { userL.delete(cb); }; } };
  session.refresh = () => new Promise((res) => { const id = ++refreshId; pending.set(id, res); post({ ecom: 1, type: 'refresh', id }); });
  const ctx: HostContext = {
    remoteName: unit, basePath, session, http: (r) => http.request(r) as any, rawHttp: (r) => http.raw(r),
    location: () => ({ pathname: route.split('?')[0], search: route.includes('?') ? '?' + route.split('?')[1] : '', hash: '' }),
    navigate: (to) => post({ ecom: 1, type: 'navigate', to }), onLocationChange: (cb) => { locL.add(cb); return () => { locL.delete(cb); }; },
    theme: () => theme, setTheme: (p) => post({ ecom: 1, type: 'set-theme', theme: p }), onThemeChange: (cb) => { themeL.add(cb); return () => { themeL.delete(cb); }; },
    locale: getLocale, setLocale: (l) => post({ ecom: 1, type: 'set-locale', locale: l }), onLocaleChange: (cb) => onLocaleChange(cb as any),
    toast: (kind: ToastKind, message: string) => post({ ecom: 1, type: 'toast', kind, message }),
    bus: { emit: (event, payload) => post({ ecom: 1, type: 'bus', event, payload }), on: (e, cb) => { if (!bus.has(e)) bus.set(e, new Set()); bus.get(e)!.add(cb); return () => { bus.get(e)!.delete(cb); }; } },
  };
  const onMessage = (e: MessageEvent) => {
    if (e.origin !== window.location.origin || e.source !== window.parent) return; const m = e.data as BridgeToRemote; if (!m || m.ecom !== 1) return;
    if (m.type === 'init') { token = m.token; user = m.user; theme = m.theme; route = m.route; applyTheme(theme); setI18n(m.locale); userL.forEach((c) => c(user)); themeL.forEach((c) => c(theme)); }
    else if (m.type === 'token') { token = m.token; user = m.user; userL.forEach((c) => c(user)); }
    else if (m.type === 'theme') { theme = m.theme; applyTheme(theme); themeL.forEach((c) => c(theme)); }
    else if (m.type === 'locale') setI18n(m.locale);
    else if (m.type === 'route') { route = m.route; locL.forEach((c) => c(ctx.location())); }
    else if (m.type === 'refreshed') { token = m.token; pending.get(m.id)?.(m.token); pending.delete(m.id); }
  };
  return { ctx, onMessage, setRoute: (r: string) => { route = r; } };
}

/** Wrap every page tree with this. Renders children once the host sent `init` (or shows a hint when opened outside the shell). */
export function BridgeProvider({ unit, basePath, children }: { unit: string; basePath: string; children: ReactNode }) {
  const bridge = useMemo(() => (typeof window === 'undefined' ? null : createBridge(unit, basePath)), [unit, basePath]);
  const [ready, setReady] = useState(false); const [standalone, setStandalone] = useState(false); const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const router = useRouter(); const path = usePathname(); const sp = useSearchParams(); const route = path + (sp.toString() ? '?' + sp.toString() : ''); const last = useRef('');
  useEffect(() => {
    if (!bridge) return; configureLogger({ getContext: () => ({ route: location.pathname }) }); installGlobalHandlers(unit);
    if (!inFrame()) { const p = loadPrefs(); applyTheme(p.theme); setStandalone(true); createLogger(unit).info('Opened outside the shell; redirecting'); const target = (SHELL || `${location.protocol}//${location.hostname}:27000`) + route; setTimeout(() => { location.replace(target); }, 1200); return; }
    window.addEventListener('message', bridge.onMessage); const un = onLocaleChange(() => undefined);
    const iv = setInterval(() => post({ ecom: 1, type: 'ready' }), 600); const stop = (e: MessageEvent) => { if (e.data?.ecom === 1 && e.data.type === 'init') { clearInterval(iv); setReady(true); } }; window.addEventListener('message', stop); post({ ecom: 1, type: 'ready' });
    const ro = new ResizeObserver(() => post({ ecom: 1, type: 'height', height: document.documentElement.scrollHeight })); ro.observe(document.body);
    return () => { window.removeEventListener('message', bridge.onMessage); window.removeEventListener('message', stop); clearInterval(iv); ro.disconnect(); un(); };
  }, [bridge, unit]); // eslint-disable-line react-hooks/exhaustive-deps
  const now = useRef(route); now.current = route;
  // host-driven navigation (e.g. header link /cart while the checkout frame is on /checkout)
  useEffect(() => { if (!ready || !bridge) return; return bridge.ctx.onLocationChange((l) => { const r = l.pathname + l.search; if (r !== now.current) router.push(r); }); }, [ready, bridge, router]);
  useEffect(() => { if (ready && bridge && last.current !== route) { last.current = route; bridge.setRoute(route); post({ ecom: 1, type: 'route', route }); } }, [route, ready, bridge]);
  // identical markup on the server and on the first client render (avoids a hydration mismatch)
  if (standalone) return <div className="container page"><div className="empty"><h3>Opening the shop…</h3><p className="muted">This section runs inside the ShopSphere shell. Redirecting…</p></div></div>;
  if (!mounted || !bridge || !ready) return <div className="container page"><Skeleton h={24} w={200} /><div style={{ height: 12 }} /><Skeleton h={220} /></div>;
  return <HostProvider ctx={bridge.ctx}>{children}</HostProvider>;
}
export function useRouteSync() { return useT(); }
