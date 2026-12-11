import { useEffect, useRef, useState } from 'react';
import { PRESETS, buildTokens, resolveMode, type Mode } from '@ecom/design-tokens';
import { LOCALES, getLocale, type Locale } from '@ecom/i18n';
import { Icon, useLocale, useT } from '@ecom/ui-react';
import { getTheme, onTheme, setLocale, setTheme } from './prefs';

function useOutside(cb: () => void) { const r = useRef<HTMLDivElement>(null); useEffect(() => { const f = (e: MouseEvent) => { if (r.current && !r.current.contains(e.target as Node)) cb(); }; const k = (e: KeyboardEvent) => e.key === 'Escape' && cb(); document.addEventListener('mousedown', f); document.addEventListener('keydown', k); return () => { document.removeEventListener('mousedown', f); document.removeEventListener('keydown', k); }; }, [cb]); return r; }

export function ThemeMenu() {
  const t = useT(); const [open, setOpen] = useState(false); const [th, setTh] = useState(getTheme()); useEffect(() => onTheme(setTh), []); const ref = useOutside(() => setOpen(false));
  const modes: { id: Mode; icon: string; label: string }[] = [{ id: 'light', icon: 'sun', label: 'Light' }, { id: 'dark', icon: 'moon', label: 'Dark' }, { id: 'system', icon: 'monitor', label: 'System' }];
  const resolved = resolveMode(th.mode);
  return <div ref={ref} style={{ position: 'relative' }}>
    <button className="icon-btn" aria-label={t('Appearance')} aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="palette" /></button>
    {open && <div className="menu" style={{ width: 320, padding: 14 }} role="dialog" aria-label={t('Appearance')}>
      <div className="small muted mb-1" style={{ fontWeight: 700 }}>{t('Theme')}</div>
      <div className="tabs mb-2" role="radiogroup">{modes.map((m) => <button key={m.id} role="radio" aria-checked={th.mode === m.id} className="tab" onClick={() => setTheme({ mode: m.id })} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><Icon name={m.icon} size={15} />{t(m.label)}</button>)}</div>
      <div className="small muted mb-1" style={{ fontWeight: 700 }}>{t('Colour')}</div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>{PRESETS.map((p) => { const tk = buildTokens(resolved, p.id, p.id); return <button key={p.id} className={'swatch' + (th.accent === p.id && th.bg === p.id ? ' on' : '')} title={p.name} aria-label={p.name} aria-pressed={th.accent === p.id && th.bg === p.id} onClick={() => setTheme({ accent: p.id, bg: p.id })} style={{ padding: 4 }}><div className="pv" style={{ height: 30, background: tk['--bg'] }}><i style={{ background: tk['--accent'], width: 14, height: 14, borderRadius: 4, display: 'block' }} /></div></button>; })}</div>
      <div className="small muted mt-2">{t('All combinations meet WCAG AA contrast.')}</div>
    </div>}
  </div>;
}

export function LangMenu() {
  const t = useT(); const loc = useLocale(); const [open, setOpen] = useState(false); const ref = useOutside(() => setOpen(false)); const cur = LOCALES.find((l) => l.id === loc)!;
  return <div ref={ref} style={{ position: 'relative' }}>
    <button className="icon-btn" aria-label={t('Language')} aria-expanded={open} onClick={() => setOpen(!open)} style={{ width: 'auto', padding: '0 10px', gap: 6, display: 'inline-flex', alignItems: 'center' }}><Icon name="globe" size={18} /><span className="small" style={{ fontWeight: 700 }}>{cur.id.toUpperCase()}</span></button>
    {open && <div className="menu" role="menu">{LOCALES.map((l) => <button key={l.id} role="menuitemradio" aria-checked={l.id === getLocale()} onClick={() => { setLocale(l.id as Locale); setOpen(false); }}>{l.native}{l.id === loc && <Icon name="check" size={16} style={{ marginLeft: 'auto' }} />}</button>)}</div>}
  </div>;
}
export { useOutside };
