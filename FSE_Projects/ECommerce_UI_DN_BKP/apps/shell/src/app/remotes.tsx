import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { HostContext, HostLocation, RemoteModule } from '@ecom/remote-contract';
import { Button, Icon, useT } from '@ecom/ui-react';
import { createLogger } from '@ecom/logger';
import { session } from './session';
import { getTheme, onTheme, setTheme, setLocale } from './prefs';
import { getLocale, onLocaleChange } from '@ecom/i18n';
import { toastFn } from './toast';
import { bus } from './bus';

const log = createLogger('shell');
/** Module Federation entry points; each remote exposes `./mount` (see libs/remote-contract). */
const LOADERS: Record<string, () => Promise<RemoteModule>> = {
  mfe_storefront: () => import('mfe_storefront/mount'),
  mfe_account: () => import('mfe_account/mount'),
  mfe_admin: () => import('mfe_admin/mount'),
};
export const REMOTES: Record<string, { name: string; base: string }> = {
  storefront: { name: 'mfe_storefront', base: '/shop' },
  account: { name: 'mfe_account', base: '/account' },
  admin: { name: 'mfe_admin', base: '/admin' },
};

class Boundary extends Component<{ children: ReactNode; fallback: (e: Error) => ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null };
  static getDerivedStateFromError(err: Error) { return { err }; }
  render() { return this.state.err ? this.props.fallback(this.state.err) : this.props.children; }
}
export function Failure({ name, error, onRetry }: { name: string; error: unknown; onRetry: () => void }) {
  const t = useT();
  return <div className="empty" style={{ minHeight: 360 }}><div className="big"><Icon name="alert" size={48} /></div><h3>{t('This section could not be loaded.')}</h3><p className="mono small">{name}: {String((error as any)?.message ?? error).slice(0, 160)}</p><Button icon="refresh" onClick={onRetry}>{t('Retry')}</Button></div>;
}

export function RemoteHost({ remoteKey }: { remoteKey: keyof typeof REMOTES }) {
  const info = REMOTES[remoteKey]; const loc = useLocation(); const navigate = useNavigate();
  const el = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading'); const [err, setErr] = useState<unknown>(null); const [retry, setRetry] = useState(0);
  const locRef = useRef<HostLocation>({ pathname: loc.pathname, search: loc.search, hash: loc.hash });
  const listeners = useRef(new Set<(l: HostLocation) => void>());
  const nav = useRef(navigate); nav.current = navigate;
  useEffect(() => { locRef.current = { pathname: loc.pathname, search: loc.search, hash: loc.hash }; listeners.current.forEach((l) => l(locRef.current)); }, [loc.pathname, loc.search, loc.hash]);

  const ctx = useMemo<HostContext>(() => ({
    remoteName: info.name, basePath: info.base, session, http: (r) => session.http.request(r) as any, rawHttp: (r) => session.http.raw(r),
    location: () => locRef.current, navigate: (to, o) => nav.current(to, { replace: o?.replace }),
    onLocationChange: (cb) => { listeners.current.add(cb); return () => { listeners.current.delete(cb); }; },
    theme: getTheme, setTheme, onThemeChange: onTheme, locale: getLocale, setLocale, onLocaleChange,
    toast: (k, m) => toastFn(k, m), bus,
  }), [info.name, info.base]);

  useEffect(() => {
    let cancelled = false; let unmount: (() => void) | undefined; setState('loading');
    const holder = el.current; const box = document.createElement('div'); box.style.cssText = 'display:contents'; holder?.appendChild(box);
    const dispose = (u?: () => void) => setTimeout(() => { try { u?.(); } catch (e) { console.warn('remote unmount', e); } try { box.remove(); } catch { /* gone */ } }, 0);
    LOADERS[info.name]().then(async (m) => {
      const mod: RemoteModule = (m as any).mount ? m : (m as any).default;
      if (cancelled || !holder) { dispose(); return; }
      const u = await mod.mount(box, ctx);
      if (cancelled) { dispose(u); return; }
      unmount = u; setState('ready'); sessionStorage.removeItem('ecom.reload.' + info.name);
    }).catch((e) => {
      if (cancelled) return; log.error('Remote failed to load: ' + info.name, { remote: info.name }, e);
      const k = 'ecom.reload.' + info.name;
      if (/ChunkLoadError|Loading chunk|Failed to fetch dynamically|remoteEntry|Federation/i.test(String(e?.message ?? e)) && !sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); window.location.reload(); return; }
      setErr(e); setState('error');
    });
    return () => { cancelled = true; dispose(unmount); };
  }, [ctx, info.name, retry]);

  return <Boundary fallback={(e) => <Failure name={info.name} error={e} onRetry={() => setRetry((r) => r + 1)} />}>
    {state === 'loading' && <div className="container page"><div className="skeleton" style={{ height: 12, width: 160, marginBottom: 16 }} /><div className="grid cols-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton card-sk" />)}</div></div>}
    {state === 'error' && <Failure name={info.name} error={err} onRetry={() => setRetry((r) => r + 1)} />}
    <div ref={el} data-remote={info.name} style={{ display: state === 'error' ? 'none' : undefined }} />
  </Boundary>;
}
