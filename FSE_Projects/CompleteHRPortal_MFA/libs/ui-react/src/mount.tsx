import { useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Router } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';
import ScopedCssBaseline from '@mui/material/ScopedCssBaseline';
import type { HostContext, HostLocation, MountFn } from '@hrp/remote-contract';
import { HostProvider, useHost, useThemeMode } from './host';
import { createHrTheme } from './theme';

/** react-router bound to the host's URL: the remote never touches window.history itself. */
export function HostRouter({ children }: { children: ReactNode }) {
  const ctx = useHost();
  const [loc, setLoc] = useState<HostLocation>(() => ctx.location());
  useEffect(() => ctx.onLocationChange((l) => setLoc(l)), [ctx]);
  const navigator = useMemo(() => {
    const href = (to: any) => (typeof to === 'string' ? to : `${to.pathname ?? ''}${to.search ?? ''}${to.hash ?? ''}`);
    return {
      createHref: href,
      go: (n: number) => window.history.go(n),
      push: (to: any) => ctx.navigate(href(to)),
      replace: (to: any) => ctx.navigate(href(to), { replace: true }),
    };
  }, [ctx]);
  const location = useMemo(
    () => ({ pathname: loc.pathname, search: loc.search, hash: loc.hash, state: null, key: loc.pathname + loc.search }),
    [loc]
  );
  return (
    <Router basename={ctx.basePath} location={location} navigator={navigator}>
      {children}
    </Router>
  );
}

function ThemeBridge({ children }: { children: ReactNode }) {
  const mode = useThemeMode();
  const theme = useMemo(() => createHrTheme(mode), [mode]);
  return (
    <ThemeProvider theme={theme}>
      <ScopedCssBaseline enableColorScheme style={{ background: 'transparent', minHeight: '100%' }}>
        {children}
      </ScopedCssBaseline>
    </ThemeProvider>
  );
}

/** Turns a React component tree into a federated `mount` function (uniform contract with the Angular remotes). */
export function createReactRemote(App: ComponentType): MountFn {
  return (el: HTMLElement, ctx: HostContext) => {
    const root = createRoot(el);
    const qc = new QueryClient({
      defaultOptions: {
        queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
        mutations: { retry: 0 },
      },
    });
    root.render(
      <HostProvider ctx={ctx}>
        <ThemeBridge>
          <QueryClientProvider client={qc}>
            <HostRouter>
              <App />
            </HostRouter>
          </QueryClientProvider>
        </ThemeBridge>
      </HostProvider>
    );
    return () => {
      root.unmount();
      qc.clear();
    };
  };
}
