import en from './en.json';
import te from './te.json';
import hi from './hi.json';
import type { Locale } from '@hrp/remote-contract';

type Dict = Record<string, string>;
export const MESSAGES: Record<Locale, Dict> = { en, te, hi } as Record<Locale, Dict>;
export const LOCALES: { code: Locale; label: string; bcp47: string }[] = [
  { code: 'en', label: 'English', bcp47: 'en-IN' },
  { code: 'te', label: 'తెలుగు', bcp47: 'te-IN' },
  { code: 'hi', label: 'हिन्दी', bcp47: 'hi-IN' },
];
export const bcp47 = (l: Locale) => LOCALES.find((x) => x.code === l)?.bcp47 ?? 'en-IN';

/** Translate `key`; fall back to English, then to `fallback`, then to the key's last segment. */
export function translate(
  locale: Locale,
  key: string,
  fallback?: string,
  params?: Record<string, string | number>
): string {
  let s = MESSAGES[locale]?.[key] ?? MESSAGES.en[key] ?? fallback ?? key.split('.').pop() ?? key;
  if (params)
    for (const [k, v] of Object.entries(params)) s = s.replace(new RegExp(`{{\\s*${k}\\s*}}`, 'g'), String(v));
  return s;
}
/** Translate a status code, falling back to Title Case. */
export function statusLabel(locale: Locale, code: string): string {
  return translate(
    locale,
    `status.${code}`,
    code
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
  );
}
