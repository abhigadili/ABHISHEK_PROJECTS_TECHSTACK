import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { getLocale, onLocaleChange, t as translate, type Locale } from '@ecom/i18n';
import type { HostContext, SessionUser } from '@ecom/remote-contract';
import type { ThemePrefs } from '@ecom/design-tokens';

export const HostCtx = createContext<HostContext | null>(null);
export const HostProvider = ({ ctx, children }: { ctx: HostContext; children: ReactNode }) => <HostCtx.Provider value={ctx}>{children}</HostCtx.Provider>;
export const useHost = (): HostContext => { const c = useContext(HostCtx); if (!c) throw new Error('HostProvider missing'); return c; };

/** Re-renders on locale change and returns the translate function (`t('English text', vars)`). */
export function useT() { useSyncExternalStore(onLocaleChange as any, getLocale, getLocale); return translate; }
export const useLocale = (): Locale => useSyncExternalStore(onLocaleChange as any, getLocale, getLocale);
export function useUser(): SessionUser | null { const h = useHost(); const [u, setU] = useState(h.session.user()); useEffect(() => h.session.onChange(setU), [h]); return u; }
export function useTheme(): ThemePrefs { const h = useHost(); const [t, setT] = useState(h.theme()); useEffect(() => h.onThemeChange(setT), [h]); return t; }

export interface Async<T> { data: T | undefined; error: Error | null; loading: boolean; reload: () => void; set: (v: T) => void }
/** Minimal data hook: runs `fn` on mount and whenever `deps` change; ignores stale responses. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []): Async<T> {
  const [s, setS] = useState<{ data?: T; error: Error | null; loading: boolean }>({ loading: true, error: null }); const n = useRef(0); const [tick, setTick] = useState(0);
  useEffect(() => { const id = ++n.current; setS((p) => ({ ...p, loading: true, error: null })); fn().then((d) => id === n.current && setS({ data: d, error: null, loading: false }), (e) => id === n.current && setS((p) => ({ ...p, error: e, loading: false }))); }, [...deps, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  return { data: s.data, error: s.error, loading: s.loading, reload: useCallback(() => setTick((x) => x + 1), []), set: (v) => setS({ data: v, error: null, loading: false }) };
}
export function useDebounced<T>(v: T, ms = 300): T { const [d, setD] = useState(v); useEffect(() => { const h = setTimeout(() => setD(v), ms); return () => clearTimeout(h); }, [v, ms]); return d; }
