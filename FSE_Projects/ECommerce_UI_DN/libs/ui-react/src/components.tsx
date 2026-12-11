import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode, type ButtonHTMLAttributes } from 'react';
import { iconSvg, passwordStrength, placeholderDataUri, statusLabel, statusTone } from '@ecom/ui-core';
import { fmtMoney } from '@ecom/i18n';
import { useT } from './hooks';

export const Icon = ({ name, size = 20, className, style }: { name: string; size?: number; className?: string; style?: CSSProperties }) => <span className={className} style={{ display: 'inline-flex', ...style }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconSvg(name, size) }} />;
export const Spinner = () => <span className="spinner" role="status" aria-label="Loading" />;
export const Skeleton = ({ h = 16, w = '100%', className = '' }: { h?: number; w?: number | string; className?: string }) => <div className={'skeleton ' + className} style={{ height: h, width: w }} />;
export const SvgChart = ({ svg }: { svg: string }) => <div dangerouslySetInnerHTML={{ __html: svg }} />;

export function Button({ variant, size, loading, icon, children, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger'; size?: 'sm' | 'lg'; loading?: boolean; icon?: string }) {
  return <button {...p} disabled={p.disabled || loading} className={['btn', variant, size, className].filter(Boolean).join(' ')}>{loading ? <span className="spinner" /> : icon ? <Icon name={icon} size={size === 'sm' ? 15 : 18} /> : null}{children}</button>;
}
export function Empty({ icon = 'box', title = 'Nothing here yet', text, children }: { icon?: string; title?: string; text?: string; children?: ReactNode }) {
  const t = useT(); return <div className="empty"><div className="big"><Icon name={icon} size={48} /></div><h3>{t(title)}</h3>{text && <p>{t(text)}</p>}{children}</div>;
}
export const Status = ({ value }: { value?: string | null }) => { useT(); return <span className={'badge ' + statusTone(value)}>{statusLabel(value)}</span>; };
export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  const t = useT(); return <div className="row mb-2"><div><h1 style={{ margin: 0 }}>{t(title)}</h1>{subtitle && <div className="muted">{t(subtitle)}</div>}</div><span className="spacer" />{children}</div>;
}
export function Stat({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: ReactNode; icon?: string }) {
  const t = useT(); return <div className="card"><div className="row nowrap"><div className="stat"><span className="label">{t(label)}</span><span className="value">{value}</span>{hint && <span className="hint">{hint}</span>}</div><span className="spacer" />{icon && <span className="stat-icon"><Icon name={icon} /></span>}</div></div>;
}
export function Money({ v }: { v: number | null | undefined }) { useT(); return <>{fmtMoney(v)}</>; }
export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return <span className="stars" role="img" aria-label={`${value} / 5`}>{[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= Math.round(value) ? '' : 'off'}><Icon name="star" size={size} /></span>)}</span>;
}
export function ProductImage({ name, category, url, className }: { name: string; category?: string; url?: string | null; className?: string }) {
  const src = useMemo(() => (url ? url : placeholderDataUri(name, category)), [url, name, category]);
  const [bad, setBad] = useState(false);
  return <img className={className} src={bad ? placeholderDataUri(name, category) : src} alt={name} loading="lazy" onError={() => setBad(true)} />;
}

export function Pager({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const t = useT(); const n = Math.max(1, Math.ceil(total / pageSize)); const from = total ? (page - 1) * pageSize + 1 : 0; const to = Math.min(total, page * pageSize);
  const arr = [...new Set([1, n, page, page - 1, page + 1])].filter((x) => x >= 1 && x <= n).sort((a, b) => a - b); const pages: number[] = []; arr.forEach((x, i) => { if (i && x - arr[i - 1] > 1) pages.push(0); pages.push(x); });
  return <div className="pager"><span className="muted small">{t('Showing {from}-{to} of {total}', { from, to, total })}</span><div className="pages"><button className="btn sm icon" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label={t('Previous page')}><Icon name="chevronLeft" size={16} /></button>{pages.map((p, i) => p === 0 ? <span key={'e' + i} className="muted" style={{ padding: '0 6px' }}>…</span> : <button key={p} className={'btn sm' + (p === page ? ' primary' : '')} onClick={() => onPage(p)}>{p}</button>)}<button className="btn sm icon" disabled={page >= n} onClick={() => onPage(page + 1)} aria-label={t('Next page')}><Icon name="chevronRight" size={16} /></button></div></div>;
}

/** Modal dialog: focus trap, Escape closes, focus is restored. */
export function Dialog({ title, onClose, children, footer, size = '' }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; size?: '' | 'wide' | 'xl' }) {
  const t = useT(); const box = useRef<HTMLDivElement>(null); const prev = useRef<HTMLElement | null>(document.activeElement as HTMLElement | null);
  useEffect(() => {
    const el = box.current!; const sel = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    (el.querySelector<HTMLElement>(sel) ?? el).focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } else if (e.key === 'Tab') { const f = Array.from(el.querySelectorAll<HTMLElement>(sel)); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } };
    document.addEventListener('keydown', key); const p = prev.current; return () => { document.removeEventListener('keydown', key); p?.focus?.(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div ref={box} tabIndex={-1} className={'dialog ' + size} role="dialog" aria-modal="true" aria-label={t(title)}><div className="dialog-head"><h3>{t(title)}</h3><button className="btn ghost icon sm" onClick={onClose} aria-label={t('Close')}><Icon name="close" size={18} /></button></div><div className="dialog-body">{children}</div>{footer && <div className="dialog-foot">{footer}</div>}</div></div>;
}
export function Confirm({ title = 'Are you sure?', message, confirmText = 'Confirm', danger, onYes, onNo }: { title?: string; message: string; confirmText?: string; danger?: boolean; onYes: () => void; onNo: () => void }) {
  const t = useT(); return <Dialog title={title} onClose={onNo} footer={<><button className="btn" onClick={onNo}>{t('Cancel')}</button><button className={'btn ' + (danger ? 'danger' : 'primary')} onClick={onYes}>{t(confirmText)}</button></>}><p>{t(message)}</p></Dialog>;
}

export interface Col<T> { key: string; label: string; sortable?: boolean; align?: 'right' | 'center'; render?: (r: T) => ReactNode; width?: string }
export function Table<T>({ columns, rows, loading, sort, desc, onSort, onRow, actions, empty = 'No records found' }: { columns: Col<T>[]; rows: T[]; loading?: boolean; sort?: string; desc?: boolean; onSort?: (k: string) => void; onRow?: (r: T) => void; actions?: (r: T) => ReactNode; empty?: string }) {
  const t = useT(); const span = columns.length + (actions ? 1 : 0);
  return <div className="table-wrap"><table className="table"><thead><tr>{columns.map((c) => <th key={c.key} className={c.sortable ? 'sortable' : ''} style={{ textAlign: c.align, width: c.width }} onClick={() => c.sortable && onSort?.(c.key)} aria-sort={sort === c.key ? (desc ? 'descending' : 'ascending') : undefined}>{t(c.label)}{c.sortable && sort === c.key && <Icon name="chevron" size={12} style={{ transform: desc ? 'none' : 'rotate(180deg)', marginLeft: 4 }} />}</th>)}{actions && <th />}</tr></thead>
    <tbody>{loading ? [1, 2, 3, 4, 5].map((i) => <tr key={i}><td colSpan={span}><Skeleton h={22} /></td></tr>) : rows.length ? rows.map((r, i) => <tr key={i} style={{ cursor: onRow ? 'pointer' : undefined }} onClick={() => onRow?.(r)}>{columns.map((c) => <td key={c.key} data-label={t(c.label)} style={{ textAlign: c.align }}>{c.render ? c.render(r) : String((r as any)[c.key] ?? '—')}</td>)}{actions && <td className="right nowrap actions-cell" onClick={(e) => e.stopPropagation()}>{actions(r)}</td>}</tr>) : <tr><td colSpan={span}><div className="empty"><h3>{t(empty)}</h3></div></td></tr>}</tbody></table></div>;
}

export type FieldType = 'text' | 'email' | 'password' | 'number' | 'select' | 'textarea' | 'checkbox' | 'url' | 'tel';
export interface Field { key: string; label: string; type?: FieldType; options?: { value: string | number | boolean; label: string }[]; required?: boolean; min?: number; max?: number; minLength?: number; maxLength?: number; pattern?: string; hint?: string; full?: boolean; placeholder?: string; show?: (m: Record<string, any>) => boolean; step?: string; rows?: number; autoComplete?: string; disabled?: boolean }
export function validateField(f: Field, v: any): string | null {
  const empty = v === undefined || v === null || v === '';
  if (f.required && (empty || (v === false && f.type === 'checkbox'))) return 'This field is required';
  if (empty) return null;
  if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v))) return 'Enter a valid e-mail address';
  if (f.minLength && String(v).length < f.minLength) return 'Too short'; if (f.maxLength && String(v).length > f.maxLength) return 'Too long';
  if (f.type === 'number') { if (isNaN(+v)) return 'Enter a number'; if (f.min !== undefined && +v < f.min) return 'Value is too small'; if (f.max !== undefined && +v > f.max) return 'Value is too large'; }
  if (f.pattern && !new RegExp(f.pattern).test(String(v))) return 'Invalid format'; return null;
}
export const hasErrors = (fields: Field[], m: Record<string, any>) => fields.filter((f) => !f.show || f.show(m)).some((f) => validateField(f, m[f.key]));
export function Form({ fields, model, onChange, touched }: { fields: Field[]; model: Record<string, any>; onChange: (m: Record<string, any>) => void; touched?: boolean }) {
  const t = useT(); const uid = useId(); const set = (k: string, v: unknown) => onChange({ ...model, [k]: v });
  return <div className="form-grid">{fields.map((f) => { if (f.show && !f.show(model)) return null; const err = touched ? validateField(f, model[f.key]) : null; const id = uid + f.key; const common = { id, className: (f.type === 'select' ? 'select' : f.type === 'textarea' ? 'textarea' : 'input') + (err ? ' invalid' : ''), disabled: f.disabled, 'aria-invalid': !!err, 'aria-describedby': err ? id + 'e' : undefined };
    return <div key={f.key} className={'field' + (f.full || f.type === 'textarea' ? ' full' : '')}>{f.type !== 'checkbox' && <label htmlFor={id}>{t(f.label)}{f.required && <span aria-hidden="true"> *</span>}</label>}
      {f.type === 'select' ? <select {...common} value={String(model[f.key] ?? '')} onChange={(e) => { const o = f.options?.find((x) => String(x.value) === e.target.value); set(f.key, o ? o.value : e.target.value); }}><option value="" disabled>{t('Select…')}</option>{f.options?.map((o) => <option key={String(o.value)} value={String(o.value)}>{t(o.label)}</option>)}</select>
        : f.type === 'textarea' ? <textarea {...common} rows={f.rows || 4} value={model[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />
        : f.type === 'checkbox' ? <label className="check"><input type="checkbox" id={id} checked={!!model[f.key]} onChange={(e) => set(f.key, e.target.checked)} /> {t(f.hint || f.label)}</label>
        : <input {...common} type={f.type || 'text'} value={model[f.key] ?? ''} placeholder={f.placeholder} min={f.min} max={f.max} step={f.step} autoComplete={f.autoComplete} onChange={(e) => set(f.key, f.type === 'number' ? (e.target.value === '' ? null : +e.target.value) : e.target.value)} />}
      {err ? <span id={id + 'e'} className="error" role="alert">{t(err)}</span> : f.hint && f.type !== 'checkbox' ? <span className="hint">{t(f.hint)}</span> : null}</div>; })}</div>;
}
export function FormDialog({ title, fields, value, submitText = 'Save', size, onSubmit, onClose, children }: { title: string; fields: Field[]; value?: Record<string, any>; submitText?: string; size?: '' | 'wide'; onSubmit: (v: Record<string, any>) => Promise<unknown>; onClose: () => void; children?: ReactNode }) {
  const t = useT(); const [m, setM] = useState<Record<string, any>>(() => ({ ...Object.fromEntries(fields.map((f) => [f.key, f.type === 'checkbox' ? false : ''])), ...(value || {}) })); const [touched, setTouched] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const go = async () => { setTouched(true); if (hasErrors(fields, m)) return; setBusy(true); setErr(''); try { await onSubmit(m); } catch (e: any) { setErr(e?.message || t('Something went wrong')); } finally { setBusy(false); } };
  return <Dialog title={title} size={size} onClose={onClose} footer={<><button className="btn" onClick={onClose}>{t('Cancel')}</button><Button variant="primary" loading={busy} onClick={go}>{t(submitText)}</Button></>}><form onSubmit={(e) => { e.preventDefault(); void go(); }} noValidate><Form fields={fields} model={m} onChange={setM} touched={touched} />{children}{err && <div className="alert err mt-2" role="alert"><div className="grow">{err}</div></div>}<button type="submit" hidden /></form></Dialog>;
}
export function Strength({ value }: { value: string }) { const t = useT(); const s = passwordStrength(value); return <div><div className="strength" aria-hidden="true"><i style={{ width: s.score * 20 + '%', background: s.color }} /></div><span className="small muted">{t(s.label)}</span></div>; }
export function Alert({ kind = 'info', children }: { kind?: 'info' | 'ok' | 'warn' | 'err'; children: ReactNode }) { return <div className={'alert ' + kind} role={kind === 'err' ? 'alert' : 'status'}><div className="grow">{children}</div></div>; }
export function ErrorBox({ error, onRetry }: { error: any; onRetry?: () => void }) {
  const t = useT(); const [open, setOpen] = useState(false);
  return <div className="alert err" role="alert"><Icon name="alert" /><div className="grow"><strong>{error?.message || t('Something went wrong')}</strong>{error?.correlationId && <div><button className="link-btn small" onClick={() => setOpen(!open)}>{t('Details')}</button>{open && <div className="small mono mt-1">{t('Correlation id')}: {error.correlationId} {error.status ? `· HTTP ${error.status}` : ''}</div>}</div>}</div>{onRetry && <button className="btn sm" onClick={onRetry}>{t('Retry')}</button>}</div>;
}
export function Tabs({ tabs, value, onChange }: { tabs: { id: string; label: string }[]; value: string; onChange: (id: string) => void }) { const t = useT(); return <div className="tabs" role="tablist">{tabs.map((x) => <button key={x.id} role="tab" aria-selected={value === x.id} className="tab" onClick={() => onChange(x.id)}>{t(x.label)}</button>)}</div>; }
export function Steps({ steps, current, failed }: { steps: string[]; current: number; failed?: boolean }) { const t = useT(); return <div className="steps">{steps.map((s, i) => <div key={s} className={'step ' + (failed && i === current ? 'bad' : i < current ? 'done' : i === current ? 'now' : '')}>{t(s)}</div>)}</div>; }
export function Qty({ value, onChange, min = 1, max = 50 }: { value: number; onChange: (n: number) => void; min?: number; max?: number }) { const t = useT(); return <div className="qty"><button onClick={() => onChange(Math.max(min, value - 1))} aria-label={t('Decrease')}>−</button><input value={value} inputMode="numeric" aria-label={t('Quantity')} onChange={(e) => { const n = parseInt(e.target.value, 10); if (!isNaN(n)) onChange(Math.min(max, Math.max(min, n))); }} /><button onClick={() => onChange(Math.min(max, value + 1))} aria-label={t('Increase')}>+</button></div>; }
