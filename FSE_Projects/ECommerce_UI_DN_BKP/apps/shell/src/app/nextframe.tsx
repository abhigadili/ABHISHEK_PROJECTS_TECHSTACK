import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { BridgeToHost, BridgeToRemote } from '@ecom/remote-contract';
import { getLocale, onLocaleChange } from '@ecom/i18n';
import { Button, useT } from '@ecom/ui-react';
import { session } from './session';
import { getTheme, onTheme, setLocale, setTheme } from './prefs';
import { toastFn } from './toast';
import { bus } from './bus';
import { createLogger } from '@ecom/logger';

const log = createLogger('shell');
/** Hosts a standalone Next.js unit (basePath `/mfe-…`) in an iframe and bridges session, theme, locale, route, toasts and events via postMessage. */
export function NextFrame({ base }: { base: '/mfe-checkout' | '/mfe-orders' }) {
  const t = useT(); const loc = useLocation(); const navigate = useNavigate(); const ref = useRef<HTMLIFrameElement>(null);
  const [h, setH] = useState(640); const [loaded, setLoaded] = useState(false); const [failed, setFailed] = useState(false); const [nonce, setNonce] = useState(0);
  const route = loc.pathname + loc.search; const first = useRef(route); const routeRef = useRef(route); routeRef.current = route;
  const post = (m: BridgeToRemote) => ref.current?.contentWindow?.postMessage(m, window.location.origin);
  const init = () => post({ ecom: 1, type: 'init', token: session.accessToken(), user: session.user(), theme: getTheme(), locale: getLocale(), route: routeRef.current, basePath: base });

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow || e.origin !== window.location.origin) return;
      const m = e.data as BridgeToHost; if (!m || m.ecom !== 1) return;
      switch (m.type) {
        case 'ready': setLoaded(true); init(); break;
        case 'height': setH(Math.max(320, Math.ceil(m.height))); break;
        case 'route': if (m.route !== routeRef.current) navigate(m.route, { replace: true }); break;
        case 'navigate': navigate(m.to); break;
        case 'refresh': session.refresh().then((tok) => post({ ecom: 1, type: 'refreshed', id: m.id, token: tok })); break;
        case 'logout': void session.logout(); break;
        case 'toast': toastFn(m.kind, m.message); break;
        case 'bus': bus.emit(m.event, m.payload); break;
        case 'set-theme': setTheme(m.theme); break;
        case 'set-locale': setLocale(m.locale); break;
      }
    };
    window.addEventListener('message', onMsg);
    const offs = [onTheme((th) => post({ ecom: 1, type: 'theme', theme: th })), onLocaleChange((l) => post({ ecom: 1, type: 'locale', locale: l })), session.onChange((u) => post({ ecom: 1, type: 'token', token: session.accessToken(), user: u }))];
    const slow = setTimeout(() => setFailed((f) => f || !loaded), 15000);
    return () => { window.removeEventListener('message', onMsg); offs.forEach((o) => o()); clearTimeout(slow); };
  }, [base, nonce]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (loaded) post({ ecom: 1, type: 'route', route }); }, [route]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (loaded) log.debug('Frame ready', { base }); }, [loaded, base]);

  return <div className="container page">
    {!loaded && !failed && <div className="skeleton" style={{ height: 320 }} />}
    {failed && !loaded && <div className="empty"><h3>{t('This section could not be loaded.')}</h3><Button icon="refresh" onClick={() => { setFailed(false); setNonce((n) => n + 1); if (ref.current) ref.current.src = ref.current.src; }}>{t('Retry')}</Button></div>}
    <iframe key={nonce} ref={ref} className="frame-host" title={base} src={base + first.current} style={{ height: h, visibility: loaded ? 'visible' : 'hidden', position: loaded ? 'static' : 'absolute' }} />
  </div>;
}
