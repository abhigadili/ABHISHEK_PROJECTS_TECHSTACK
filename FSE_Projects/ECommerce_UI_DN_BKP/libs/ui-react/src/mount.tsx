import { setLocale } from '@ecom/i18n';
import { StrictMode, useEffect, useState, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Router } from 'react-router-dom';
import { setTransport } from '@ecom/api-contract';
import { createLogger } from '@ecom/logger';
import type { HostContext, MountFn } from '@ecom/remote-contract';
import { HostProvider, useHost } from './hooks';
import { Component, type ReactNode } from 'react';
import { ErrorBox } from './components';

/** react-router <-> host URL bridge: the remote reads/writes the host's address bar through ctx.navigate(). */
function HostRouter({ children }: { children: ReactNode }) {
  const ctx = useHost(); const [loc, setLoc] = useState(ctx.location());
  useEffect(() => ctx.onLocationChange(setLoc), [ctx]);
  const base = ctx.basePath; const rel = loc.pathname.startsWith(base) ? loc.pathname.slice(base.length) || '/' : loc.pathname;
  const toStr = (to: any) => (typeof to === 'string' ? to : (to.pathname || '') + (to.search || '') + (to.hash || ''));
  const navigator = { createHref: (to: any) => base + toStr(to), go: (n: number) => history.go(n), push: (to: any) => ctx.navigate(base + toStr(to)), replace: (to: any) => ctx.navigate(base + toStr(to), { replace: true }) };
  return <Router location={{ pathname: rel, search: loc.search, hash: loc.hash, state: null, key: loc.pathname + loc.search }} navigator={navigator}>{children}</Router>;
}
class Boundary extends Component<{ unit: string; children: ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null };
  static getDerivedStateFromError(err: Error) { return { err }; }
  componentDidCatch(err: Error, info: { componentStack?: string | null }) { createLogger(this.props.unit).error('React render error: ' + err.message, { componentStack: (info.componentStack || '').slice(0, 600) }, err); }
  render() { return this.state.err ? <div className="container page"><ErrorBox error={this.state.err} onRetry={() => this.setState({ err: null })} /></div> : this.props.children; }
}

/** Turns a React app into a federated `mount` function (same contract as the Angular remotes). */
export function createReactRemote(App: ComponentType): MountFn {
  return (el: HTMLElement, ctx: HostContext) => {
    setTransport({ request: (r) => ctx.http(r) as any });
    setLocale(ctx.locale());                                  // this remote's own copy of @ecom/i18n follows the host
    const offLocale = ctx.onLocaleChange((l) => setLocale(l));
    const root = createRoot(el);
    root.render(<StrictMode><HostProvider ctx={ctx}><Boundary unit={ctx.remoteName}><HostRouter><App /></HostRouter></Boundary></HostProvider></StrictMode>);
    return () => { try { (offLocale as any)?.(); } catch { /* ignore */ } setTimeout(() => root.unmount(), 0); };
  };
}
