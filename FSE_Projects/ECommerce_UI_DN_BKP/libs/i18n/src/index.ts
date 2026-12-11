import { DICT } from './dict';
export type Locale = 'en' | 'te' | 'hi';
export const LOCALES: { id: Locale; label: string; native: string; flag: string }[] = [
  { id: 'en', label: 'English', native: 'English', flag: 'EN' },
  { id: 'te', label: 'Telugu', native: 'తెలుగు', flag: 'తె' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी', flag: 'हि' },
];
type Listener = (l: Locale) => void;
let current: Locale = 'en';
const listeners = new Set<Listener>();
const missing = new Set<string>();
const IDX: Record<Locale, number> = { en: -1, te: 0, hi: 1 };

/** English text is the key. `t('Add to cart')`, `t('{n} items', { n: 3 })`. Unknown strings fall back to English and are recorded in missingKeys(). */
export function t(text: string, vars?: Record<string, string | number>): string {
  let out = text;
  if (current !== 'en') {
    const e = DICT[text];
    if (e && e[IDX[current]]) out = e[IDX[current]];
    else if (/[A-Za-z]{2}/.test(text)) { if (!missing.has(text)) { missing.add(text); if (typeof console !== 'undefined' && (globalThis as any).__ECOM_DEV__) console.warn('[i18n] missing', current, JSON.stringify(text)); } }
  }
  return vars ? out.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`)) : out;
}
export const getLocale = (): Locale => current;
export function setLocale(l: Locale) {
  if (!LOCALES.some((x) => x.id === l) || l === current) return;
  current = l;
  if (typeof document !== 'undefined') document.documentElement.lang = l;
  listeners.forEach((cb) => cb(l));
}
export const onLocaleChange = (cb: Listener) => { listeners.add(cb); return () => listeners.delete(cb); };
export const missingKeys = () => [...missing];
export const hasTranslation = (text: string, l: Locale) => l === 'en' || !!DICT[text]?.[IDX[l]];
export const dictionarySize = () => Object.keys(DICT).length;
/** Formatters follow the active locale (en-IN, te-IN, hi-IN). */
const tag = () => ({ en: 'en-IN', te: 'te-IN', hi: 'hi-IN' })[current];
export const fmtMoney = (n: number | null | undefined) => (n == null ? '—' : new Intl.NumberFormat(tag(), { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n));
export const fmtNumber = (n: number | null | undefined) => (n == null ? '—' : new Intl.NumberFormat(tag()).format(n));
export const fmtDate = (s: string | Date | null | undefined, withTime = false) => {
  if (!s) return '—'; const d = typeof s === 'string' ? new Date(s.endsWith('Z') || /[+-]\d\d:\d\d$/.test(s) ? s : s + 'Z') : s; if (isNaN(+d)) return String(s);
  return new Intl.DateTimeFormat(tag(), withTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' }).format(d);
};
