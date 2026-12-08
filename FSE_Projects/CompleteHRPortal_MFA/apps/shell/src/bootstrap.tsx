import { StrictMode, useEffect, useMemo } from 'react';
import * as ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { HostContext } from '@hrp/remote-contract';
import { HostProvider } from '@hrp/ui-react';
import App from './app/app';
import { AppBoundary } from './app/boundary';
import { installCellPopover } from './app/cell-popover';
import { installDomI18n } from './app/dom-i18n';
import { PrefsProvider, usePrefs } from './app/prefs';
import { ToastProvider, useToastFn } from './app/toast';
import { store } from './app/state/store';
import { API_BASE_URL } from './app/config';
import { session } from './app/session';
import { eventBus } from './app/remotes';
import 'material-icons/iconfont/material-icons.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/noto-sans-telugu/400.css';
import '@fontsource/noto-sans-telugu/600.css';
import '@fontsource/noto-sans-devanagari/400.css';
import '@fontsource/noto-sans-devanagari/600.css';
import './styles.scss';

/** Context for the shell's own React tree (the shell uses the same ui-react kit as the React remotes). */
function ShellHost({ children }: { children: React.ReactNode }) {
  const prefs = usePrefs();
  const toast = useToastFn();
  const ctx = useMemo<HostContext>(
    () => ({
      remoteName: 'shell',
      basePath: '',
      apiBaseUrl: API_BASE_URL,
      session,
      location: () => ({
        pathname: window.location.pathname,
        search: window.location.search,
        hash: window.location.hash,
      }),
      navigate: (to) => {
        window.history.pushState({}, '', to);
        window.dispatchEvent(new PopStateEvent('popstate'));
      },
      onLocationChange: () => () => undefined,
      theme: () => prefs.theme,
      onThemeChange: (cb) => {
        prefs.themeListeners.current.add(cb);
        return () => prefs.themeListeners.current.delete(cb);
      },
      locale: () => prefs.locale,
      setLocale: prefs.setLocale,
      onLocaleChange: (cb) => {
        prefs.localeListeners.current.add(cb);
        return () => prefs.localeListeners.current.delete(cb);
      },
      toast,
      bus: eventBus,
    }),
    [prefs, toast]
  );
  useEffect(() => {
    document.title = 'HR Portal';
  }, []);
  return <HostProvider ctx={ctx}>{children}</HostProvider>;
}

installCellPopover();
installDomI18n();
const qc = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
});
ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <Provider store={store}>
      <PrefsProvider>
        <ToastProvider>
          <ShellHost>
            <QueryClientProvider client={qc}>
              <BrowserRouter>
                <AppBoundary>
                  <App />
                </AppBoundary>
              </BrowserRouter>
            </QueryClientProvider>
          </ShellHost>
        </ToastProvider>
      </PrefsProvider>
    </Provider>
  </StrictMode>
);
