import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { createHrTheme } from '@hrp/ui-react';
import type { Locale, ThemeMode } from '@hrp/remote-contract';

export type ThemePref = 'light' | 'dark' | 'system';
interface Prefs {
  themePref: ThemePref;
  theme: ThemeMode;
  locale: Locale;
  setThemePref: (t: ThemePref) => void;
  setLocale: (l: Locale) => void;
  themeListeners: React.MutableRefObject<Set<(t: ThemeMode) => void>>;
  localeListeners: React.MutableRefObject<Set<(l: Locale) => void>>;
}
const Ctx = createContext<Prefs>(null as unknown as Prefs);
export const usePrefs = () => useContext(Ctx);
const rd = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const wr = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* ignore */
  }
};

/** React Context: theme + language (applied to <html>, MUI, and broadcast to every micro-frontend). */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const [themePref, setTP] = useState<ThemePref>(() => (rd('hrp.theme') as ThemePref) || 'system');
  const [locale, setL] = useState<Locale>(() => (rd('hrp.locale') as Locale) || 'en');
  const [sys, setSys] = useState<ThemeMode>(() =>
    window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  );
  const themeListeners = useRef(new Set<(t: ThemeMode) => void>());
  const localeListeners = useRef(new Set<(l: Locale) => void>());
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const h = (e: MediaQueryListEvent) => setSys(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);
  const theme: ThemeMode = themePref === 'system' ? sys : themePref;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    themeListeners.current.forEach((l) => l(theme));
  }, [theme]);
  useEffect(() => {
    document.documentElement.lang = locale;
    localeListeners.current.forEach((l) => l(locale));
  }, [locale]);
  const setThemePref = useCallback((t: ThemePref) => {
    wr('hrp.theme', t);
    setTP(t);
  }, []);
  const setLocale = useCallback((l: Locale) => {
    wr('hrp.locale', l);
    setL(l);
  }, []);
  const muiTheme = useMemo(() => createHrTheme(theme), [theme]);
  const value = useMemo(
    () => ({ themePref, theme, locale, setThemePref, setLocale, themeListeners, localeListeners }),
    [themePref, theme, locale, setThemePref, setLocale]
  );
  return (
    <Ctx.Provider value={value}>
      <ThemeProvider theme={muiTheme}>
        <CssBaseline enableColorScheme />
        {children}
      </ThemeProvider>
    </Ctx.Provider>
  );
}
