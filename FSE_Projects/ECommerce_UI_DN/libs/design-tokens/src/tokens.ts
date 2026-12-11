import { alpha, bestOn, contrast, ensureContrast, mix } from './color';
import { PRESETS } from './presets';

export type Mode = 'light' | 'dark' | 'system';
export type Resolved = 'light' | 'dark';
export interface ThemePrefs { mode: Mode; accent: string; bg: string }
export const DEFAULT_PREFS: ThemePrefs = { mode: 'system', accent: 'ocean', bg: 'ocean' };

const preset = (id: string) => PRESETS.find((p) => p.id === id) || PRESETS[0];

/** All design tokens for a (resolved mode, accent preset, background preset) triple. Every text/background pair is contrast-checked here. */
export function buildTokens(mode: Resolved, accentId: string, bgId: string): Record<string, string> {
  const dark = mode === 'dark';
  const bg = dark ? preset(bgId).bgDark : preset(bgId).bgLight;
  const surface = dark ? mix(bg, '#ffffff', 0.05) : mix(bg, '#ffffff', 0.75);
  const surface2 = dark ? mix(bg, '#ffffff', 0.09) : mix(bg, '#000000', 0.035);
  const surface3 = dark ? mix(bg, '#ffffff', 0.14) : mix(bg, '#000000', 0.07);
  const border = dark ? mix(bg, '#ffffff', 0.2) : mix(bg, '#000000', 0.16);
  const text = ensureContrast(dark ? mix('#f4f6fb', bg, 0.06) : mix('#12151c', bg, 0.08), surface, 11);
  const muted = ensureContrast(dark ? mix(text, bg, 0.38) : mix(text, bg, 0.34), surface3, 4.6);
  // accent: lift it in dark mode so that it is readable as text and as a UI colour against every surface
  let accent = preset(accentId).accent;
  if (dark) accent = mix(accent, '#ffffff', 0.32);
  const accentText = ensureContrast(accent, surface3, 4.5);
  const accentUi = ensureContrast(accent, surface3, 3);
  // filled buttons: choose the foreground first, then darken/lighten the fill until the label has AA contrast
  let fill = accentUi; let on = bestOn(fill);
  if (contrast(on, fill) < 4.5) { fill = ensureContrast(fill, on, 4.5); on = bestOn(fill); }
  const status = (c: string) => ({ fg: ensureContrast(c, surface3, 4.5), bg: alpha(c, dark ? 0.2 : 0.12) });
  const ok = status(dark ? '#4ade80' : '#15803d'), warn = status(dark ? '#fbbf24' : '#a16207'), err = status(dark ? '#f87171' : '#b91c1c'), info = status(dark ? '#60a5fa' : '#1d4ed8');
  return {
    '--bg': bg, '--surface': surface, '--surface-2': surface2, '--surface-3': surface3, '--border': border, '--border-strong': mix(border, text, 0.25),
    '--text': text, '--text-muted': muted, '--accent': fill, '--on-accent': on, '--accent-text': accentText, '--accent-ui': accentUi, '--accent-soft': alpha(accentUi, dark ? 0.2 : 0.12),
    '--accent-hover': mix(fill, on === '#ffffff' ? '#000000' : '#ffffff', 0.14), '--focus': accentUi,
    '--success': ok.fg, '--success-soft': ok.bg, '--warning': warn.fg, '--warning-soft': warn.bg, '--danger': err.fg, '--danger-soft': err.bg, '--info': info.fg, '--info-soft': info.bg,
    '--overlay': dark ? 'rgba(0,0,0,.62)' : 'rgba(15,20,30,.45)', '--shadow-sm': dark ? '0 1px 2px rgba(0,0,0,.5)' : '0 1px 2px rgba(15,23,42,.08)',
    '--shadow-md': dark ? '0 6px 20px rgba(0,0,0,.5)' : '0 6px 20px rgba(15,23,42,.10)', '--shadow-lg': dark ? '0 18px 50px rgba(0,0,0,.6)' : '0 18px 50px rgba(15,23,42,.16)',
    '--code-bg': dark ? mix(bg, '#000000', 0.45) : '#0f172a', '--code-text': '#e2e8f0',
    '--chart-1': accentUi, '--chart-2': dark ? '#34d399' : '#059669', '--chart-3': dark ? '#fbbf24' : '#d97706', '--chart-4': dark ? '#f472b6' : '#db2777', '--chart-5': dark ? '#a78bfa' : '#7c3aed', '--chart-6': dark ? '#38bdf8' : '#0284c7',
    'color-scheme': mode,
  };
}

export const resolveMode = (m: Mode): Resolved => (m === 'system' ? (typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : m);

/** Writes the tokens to <html> (inline custom properties) — instantly affects every micro-frontend sharing the document. */
export function applyTheme(p: ThemePrefs, el: HTMLElement = document.documentElement): Resolved {
  const r = resolveMode(p.mode);
  const t = buildTokens(r, p.accent, p.bg);
  for (const [k, v] of Object.entries(t)) k.startsWith('--') ? el.style.setProperty(k, v) : (el.style.colorScheme = v);
  el.dataset['theme'] = r; el.dataset['mode'] = p.mode; el.dataset['accent'] = p.accent; el.dataset['bg'] = p.bg;
  if (el === document.documentElement) { try { localStorage.setItem('ecom.tokens', JSON.stringify({ k: [r, p.accent, p.bg].join('|'), v: t })); } catch { /* storage unavailable */ } }
  return r;
}

export const STORAGE_KEY = 'ecom.prefs';
export const loadPrefs = (): { theme: ThemePrefs; locale: string } => {
  try { const j = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); return { theme: { ...DEFAULT_PREFS, ...(j.theme || {}) }, locale: j.locale || 'en' }; } catch { return { theme: DEFAULT_PREFS, locale: 'en' }; }
};
export const savePrefs = (theme: ThemePrefs, locale: string) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, locale })); } catch { /* storage unavailable */ } };

/** Tracks the OS colour scheme while mode === 'system'. Returns an unsubscribe function. */
export function watchSystem(cb: () => void): () => void {
  if (typeof matchMedia === 'undefined') return () => undefined;
  const mq = matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

/** Pairs checked by tools/contrast-report.mjs: [token, token, minimum ratio]. */
export const CONTRAST_PAIRS: [string, string, number, string][] = [
  ['--text', '--bg', 7, 'body text on page'], ['--text', '--surface', 7, 'body text on card'], ['--text', '--surface-3', 7, 'text on raised surface'],
  ['--text-muted', '--surface', 4.5, 'muted text on card'], ['--text-muted', '--surface-3', 4.5, 'muted text on raised surface'], ['--text-muted', '--bg', 4.5, 'muted text on page'],
  ['--on-accent', '--accent', 4.5, 'label on primary button'], ['--on-accent', '--accent-hover', 4.5, 'label on hovered primary button'],
  ['--accent-text', '--bg', 4.5, 'links on page'], ['--accent-text', '--surface', 4.5, 'links on card'], ['--accent-ui', '--bg', 3, 'focus ring / UI accent on page'],
  ['--accent-ui', '--surface', 3, 'UI accent on card'], ['--success', '--surface', 4.5, 'success text'], ['--warning', '--surface', 4.5, 'warning text'], ['--danger', '--surface', 4.5, 'error text'], ['--info', '--surface', 4.5, 'info text'],
  ['--border-strong', '--surface', 1.4, 'input border vs card (non-text, informational)'],
];
