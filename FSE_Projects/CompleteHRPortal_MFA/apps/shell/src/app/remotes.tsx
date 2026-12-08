import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import { REMOTES } from '@hrp/api-contract';
import type { HostContext, HostLocation, RemoteModule } from '@hrp/remote-contract';
import { Icon, useT } from '@hrp/ui-react';
import { API_BASE_URL } from './config';
import { session } from './session';
import { usePrefs } from './prefs';
import { useToastFn } from './toast';

/** Module Federation entry points. Each remote exposes `./mount` (see libs/remote-contract). */
const LOADERS: Record<string, () => Promise<RemoteModule>> = {
  mfe_self_service: () => import('mfe_self_service/mount'),
  mfe_time_leave: () => import('mfe_time_leave/mount'),
  mfe_payroll: () => import('mfe_payroll/mount'),
  mfe_talent: () => import('mfe_talent/mount'),
  mfe_workforce: () => import('mfe_workforce/mount'),
  mfe_people_services: () => import('mfe_people_services/mount'),
  mfe_analytics: () => import('mfe_analytics/mount'),
  mfe_admin: () => import('mfe_admin/mount'),
};

const bus = (() => {
  const m = new Map<string, Set<(p: unknown) => void>>();
  return {
    emit: (e: string, p?: unknown) => m.get(e)?.forEach((cb) => cb(p)),
    on: (e: string, cb: (p: unknown) => void) => {
      if (!m.has(e)) m.set(e, new Set());
      m.get(e)!.add(cb);
      return () => m.get(e)!.delete(cb);
    },
  };
})();
export const eventBus = bus;

class Boundary extends Component<{ children: ReactNode; fallback: (e: Error) => ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null };
  static getDerivedStateFromError(err: Error) {
    return { err };
  }
  render() {
    return this.state.err ? this.props.fallback(this.state.err) : this.props.children;
  }
}

function RemoteFailure({ name, error, onRetry }: { name: string; error: unknown; onRetry: () => void }) {
  const t = useT();
  return (
    <div className="hrp-empty" style={{ minHeight: 360 }}>
      <Icon name="cloud_off" size={52} color="var(--hrp-warning)" />
      <strong>This section could not be loaded.</strong>
      <span className="hrp-muted">
        {name}: {String((error as any)?.message ?? error).slice(0, 160)}
      </span>
      <Button variant="outlined" startIcon={<Icon name="refresh" />} onClick={onRetry}>
        {t('header.retry')}
      </Button>
    </div>
  );
}

export function RemoteHost({ remoteKey }: { remoteKey: string }) {
  const info = REMOTES[remoteKey];
  const loc = useLocation();
  const navigate = useNavigate();
  const prefs = usePrefs();
  const toast = useToastFn();
  const el = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [err, setErr] = useState<unknown>(null);
  const [retry, setRetry] = useState(0);
  const locRef = useRef<HostLocation>({ pathname: loc.pathname, search: loc.search, hash: loc.hash });
  const locListeners = useRef(new Set<(l: HostLocation) => void>());
  const latest = useRef({ prefs, navigate, toast });
  latest.current = { prefs, navigate, toast };

  useEffect(() => {
    locRef.current = { pathname: loc.pathname, search: loc.search, hash: loc.hash };
    locListeners.current.forEach((l) => l(locRef.current));
  }, [loc.pathname, loc.search, loc.hash]);

  const ctx = useMemo<HostContext>(
    () => ({
      remoteName: info.name,
      basePath: info.base,
      apiBaseUrl: API_BASE_URL,
      session,
      location: () => locRef.current,
      navigate: (to, o) => latest.current.navigate(to, { replace: o?.replace }),
      onLocationChange: (cb) => {
        locListeners.current.add(cb);
        return () => locListeners.current.delete(cb);
      },
      theme: () => latest.current.prefs.theme,
      onThemeChange: (cb) => {
        latest.current.prefs.themeListeners.current.add(cb);
        return () => latest.current.prefs.themeListeners.current.delete(cb);
      },
      locale: () => latest.current.prefs.locale,
      setLocale: (l) => latest.current.prefs.setLocale(l),
      onLocaleChange: (cb) => {
        latest.current.prefs.localeListeners.current.add(cb);
        return () => latest.current.prefs.localeListeners.current.delete(cb);
      },
      toast: (k, m) => latest.current.toast(k, m),
      bus,
    }),
    [info.name, info.base]
  );

  useEffect(() => {
    let cancelled = false;
    let unmount: (() => void) | undefined;
    setState('loading');
    // The remote renders into a container that React never manages: Angular/React remotes may remove or replace
    // their host element on destroy, which would otherwise break React's own removeChild on the wrapper div.
    const holder = el.current;
    const box = document.createElement('div');
    box.style.cssText = 'display:contents';
    holder?.appendChild(box);
    const dispose = (u?: () => void) =>
      setTimeout(() => {
        try {
          u?.();
        } catch (e) {
          console.warn('remote unmount', e);
        }
        try {
          box.remove();
        } catch {
          /* already gone */
        }
      }, 0);
    LOADERS[info.name]()
      .then(async (m) => {
        const mod: RemoteModule = (m as any).mount ? m : (m as any).default;
        if (cancelled || !holder) {
          dispose();
          return;
        }
        const u = await mod.mount(box, ctx);
        if (cancelled) {
          dispose(u);
          return;
        }
        unmount = u;
        setState('ready');
      })
      .catch((e) => {
        if (cancelled) return;
        console.error('remote failed', info.name, e);
        const k = `hrp.reload.${info.name}`;
        if (
          /ChunkLoadError|Loading chunk|Failed to fetch dynamically|remoteEntry|Federation/i.test(
            String(e?.message ?? e)
          ) &&
          !sessionStorage.getItem(k)
        ) {
          sessionStorage.setItem(k, '1');
          window.location.reload();
          return;
        } // stale build in cache: one automatic reload
        setErr(e);
        setState('error');
      });
    return () => {
      cancelled = true;
      dispose(unmount); // never unmount a foreign root synchronously inside React's commit phase
    };
  }, [ctx, info.name, retry]);

  return (
    <Boundary fallback={(e) => <RemoteFailure name={info.name} error={e} onRetry={() => setRetry((r) => r + 1)} />}>
      {state === 'loading' && <LinearProgress sx={{ position: 'sticky', top: 0, zIndex: 2 }} />}
      {state === 'error' && <RemoteFailure name={info.name} error={err} onRetry={() => setRetry((r) => r + 1)} />}
      <div
        ref={el}
        data-remote={info.name}
        style={{ minHeight: state === 'ready' ? undefined : 200, display: state === 'error' ? 'none' : undefined }}
      />
    </Boundary>
  );
}
