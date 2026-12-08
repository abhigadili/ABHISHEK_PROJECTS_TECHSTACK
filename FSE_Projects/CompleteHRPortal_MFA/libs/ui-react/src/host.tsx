import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createHttp } from '@hrp/session';
import { translate, bcp47 } from '@hrp/i18n';
import type { HostContext, Locale, SessionUser, ThemeMode } from '@hrp/remote-contract';

const Ctx = createContext<HostContext>(null as unknown as HostContext);
export const HostProvider = ({ ctx, children }: { ctx: HostContext; children: ReactNode }) => (
  <Ctx.Provider value={ctx}>{children}</Ctx.Provider>
);
export const useHost = () => useContext(Ctx);

function useSub<T>(get: () => T, subscribe: (cb: (v: T) => void) => () => void): T {
  const [v, setV] = useState<T>(get);
  useEffect(() => subscribe((n) => setV(() => n)), [subscribe]);
  return v;
}
export const useLocale = (): Locale => {
  const h = useHost();
  return useSub(() => h.locale(), h.onLocaleChange);
};
export const useThemeMode = (): ThemeMode => {
  const h = useHost();
  return useSub(() => h.theme(), h.onThemeChange);
};
export const useUser = (): SessionUser | null => {
  const h = useHost();
  return useSub(() => h.session.user(), h.session.onChange);
};
export const useT = () => {
  const locale = useLocale();
  return useCallback(
    (key: string, fallback?: string, params?: Record<string, string | number>) =>
      translate(locale, key, fallback, params),
    [locale]
  );
};
export const useFormats = () => {
  const l = bcp47(useLocale());
  return useMemo(() => ({ locale: l }), [l]);
};
export const useHttp = () => {
  const h = useHost();
  return useMemo(() => createHttp(h.apiBaseUrl, h.session), [h]);
};
export const useToast = () => {
  const h = useHost();
  return h.toast;
};
export const useHasRole = () => {
  const h = useHost();
  useUser();
  return h.session.hasRole;
};
