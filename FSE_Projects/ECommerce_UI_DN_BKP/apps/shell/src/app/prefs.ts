import { applyTheme, DEFAULT_PREFS, loadPrefs, savePrefs, watchSystem, type ThemePrefs } from '@ecom/design-tokens';
import { getLocale, setLocale as setI18n, onLocaleChange, type Locale } from '@ecom/i18n';
import { createLogger } from '@ecom/logger';

const log = createLogger('shell');
let theme: ThemePrefs = DEFAULT_PREFS;
const themeListeners = new Set<(t: ThemePrefs) => void>();
const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('ecom-prefs') : null;

export const getTheme = () => theme;
export const onTheme = (cb: (t: ThemePrefs) => void) => { themeListeners.add(cb); return () => { themeListeners.delete(cb); }; };
function emitTheme(broadcast: boolean) { applyTheme(theme); themeListeners.forEach((cb) => cb(theme)); if (broadcast) bc?.postMessage({ theme, locale: getLocale() }); }

export function initPrefs() {
  const p = loadPrefs(); theme = p.theme; setI18n(p.locale as Locale); applyTheme(theme);
  watchSystem(() => { if (theme.mode === 'system') emitTheme(false); });
  onLocaleChange((l) => { savePrefs(theme, l); document.documentElement.lang = l; });
  bc && (bc.onmessage = (m) => { const d = m.data; if (d?.theme) { theme = d.theme; emitTheme(false); } if (d?.locale) setI18n(d.locale); });
}
export function setTheme(p: Partial<ThemePrefs>) { theme = { ...theme, ...p }; savePrefs(theme, getLocale()); log.debug('Theme changed', { ...theme }); emitTheme(true); }
export function setLocale(l: Locale) { setI18n(l); savePrefs(theme, l); log.debug('Language changed', { locale: l }); bc?.postMessage({ theme, locale: l }); }
