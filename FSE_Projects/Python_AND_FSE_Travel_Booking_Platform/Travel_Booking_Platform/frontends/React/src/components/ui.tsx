import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, Inbox, Loader2, Minus, Plus, Star, X, FlaskConical } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { apiError, get } from '../lib/api'
import { clsx, statusTone, titleCase } from '../lib/format'

export const Spinner = ({ className = '' }: { className?: string }) => <Loader2 className={clsx('animate-spin', className || 'h-5 w-5')} aria-label="Loading" />
export const Skeleton = ({ className = 'h-24' }: { className?: string }) => <div className={clsx('skeleton', className)} aria-hidden />
export const SkeletonList = ({ n = 3, h = 'h-36' }: { n?: number; h?: string }) => <div className="space-y-4" role="status" aria-label="Loading">{Array.from({ length: n }, (_, i) => <Skeleton key={i} className={h} />)}</div>

export function ErrorBox({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const e = apiError(error)
  return (
    <div role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="flex-1"><p className="font-semibold">{e.message}</p>{e.status === 403 && <p className="opacity-80">You do not have access to this section.</p>}{e.requestId && <p className="mt-1 text-xs opacity-60">Ref: {e.requestId}</p>}</div>
      {onRetry && <button className="btn-ghost !py-1.5" onClick={onRetry}>Retry</button>}
    </div>
  )
}

export function Empty({ title, hint, action, icon }: { title: string; hint?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-14 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900/30">{icon ?? <Inbox className="h-7 w-7" />}</div>
      <h3 className="text-lg font-bold">{title}</h3>{hint && <p className="max-w-md text-sm text-slate-500">{hint}</p>}{action && <div className="mt-3">{action}</div>}
    </div>
  )
}

export const Badge = ({ status, label }: { status: string; label?: string }) => <span className={clsx('chip', statusTone(status))}>{label ?? titleCase(status)}</span>
export const Pill = ({ children, tone = 'slate' }: { children: ReactNode; tone?: 'slate' | 'brand' | 'sun' | 'rose' }) => (
  <span className={clsx('chip', tone === 'brand' && 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200', tone === 'sun' && 'bg-sun-100 text-sun-600 dark:bg-sun-500/20 dark:text-sun-400', tone === 'rose' && 'bg-rose-100 text-rose-700', tone === 'slate' && 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300')}>{children}</span>
)

export function Field({ label, error, children, hint }: { label: string; error?: string; children: (id: string) => ReactNode; hint?: string }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {children(id)}
      {hint && !error && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  )
}

export function Rating({ value, count }: { value: number; count?: number }) {
  if (!count) return <span className="chip bg-slate-100 text-slate-500 dark:bg-slate-800">New</span>
  return <span className="chip bg-emerald-600 text-white"><Star className="h-3 w-3 fill-current" />{value.toFixed(1)}{count ? <span className="font-normal opacity-80">({count})</span> : null}</span>
}

export function SimulatedBanner({ children }: { children?: ReactNode }) {
  return (
    <div role="note" className="flex items-start gap-2 rounded-2xl border border-dashed border-sun-400 bg-sun-50 px-4 py-3 text-xs text-sun-600 dark:bg-sun-500/10 dark:text-sun-400">
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0" /><span>{children ?? 'Demo platform: inventory and fares are simulated and no real bookings or payments are made.'}</span>
    </div>
  )
}

export function Counter({ value, onChange, min = 0, max = 9, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  return (
    <div className="flex items-center justify-between gap-3" role="group" aria-label={label}>
      <button type="button" className="grid h-8 w-8 place-items-center rounded-full border border-slate-300 disabled:opacity-40 dark:border-slate-700" disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`Decrease ${label}`}><Minus className="h-4 w-4" /></button>
      <span className="w-6 text-center font-bold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className="grid h-8 w-8 place-items-center rounded-full border border-slate-300 disabled:opacity-40 dark:border-slate-700" disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`Increase ${label}`}><Plus className="h-4 w-4" /></button>
    </div>
  )
}

/** Modal on desktop, bottom sheet on mobile. */
export function Sheet({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', h); document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', h); document.body.style.overflow = '' }
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
          <motion.div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div className="relative flex max-h-[90vh] w-full flex-col rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl dark:bg-slate-900" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}>
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800"><h2 className="text-lg font-bold">{title}</h2><button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button></div>
            <div className="overflow-y-auto px-5 py-4">{children}</div>
            {footer && <div className="border-t border-slate-100 px-5 py-4 dark:border-slate-800">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; icon?: ReactNode }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div role="tablist" className="scroll-thin flex gap-1 overflow-x-auto rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={clsx('flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition', value === t.id ? 'bg-white text-brand-700 shadow dark:bg-slate-950 dark:text-brand-300' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200')}>
          {t.icon}{t.label}
        </button>
      ))}
    </div>
  )
}

export function Steps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-2 text-xs font-semibold" aria-label="Progress">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2" aria-current={i === current ? 'step' : undefined}>
          <span className={clsx('grid h-6 w-6 place-items-center rounded-full', i < current ? 'bg-brand-600 text-white' : i === current ? 'bg-sun-500 text-white' : 'bg-slate-200 text-slate-500 dark:bg-slate-800')}>{i < current ? <CheckCircle2 className="h-4 w-4" /> : i + 1}</span>
          <span className={clsx('hidden sm:inline', i === current ? 'text-slate-900 dark:text-white' : 'text-slate-400')}>{s}</span>{i < steps.length - 1 && <span className="h-px w-6 bg-slate-300 dark:bg-slate-700" />}
        </li>
      ))}
    </ol>
  )
}

export function Countdown({ until, onExpire, label = 'Seats held for' }: { until: string; onExpire?: () => void; label?: string }) {
  const [left, setLeft] = useState(() => Math.max(0, Math.floor((new Date(until).getTime() - Date.now()) / 1000)))
  const fired = useRef(false)
  useEffect(() => {
    const t = setInterval(() => {
      const s = Math.max(0, Math.floor((new Date(until).getTime() - Date.now()) / 1000)); setLeft(s)
      if (s === 0 && !fired.current) { fired.current = true; onExpire?.() }
    }, 1000)
    return () => clearInterval(t)
  }, [until, onExpire])
  const m = Math.floor(left / 60), s = left % 60
  return <span className={clsx('chip', left < 120 ? 'bg-rose-100 text-rose-700' : 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200')} role="timer">{label} {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}</span>
}

export function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null
  return (
    <nav className="mt-6 flex items-center justify-center gap-3" aria-label="Pagination">
      <button className="btn-ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
      <span className="text-sm text-slate-500">Page {page} of {pages}</span>
      <button className="btn-ghost" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  )
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>{subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}</div>{actions}
    </div>
  )
}

/** Type-ahead for stations / cities / airports etc. `fetcher` returns options; `value` is the displayed text. */
export interface Option { key: string; label: string; sub?: string; value: string }
export function Autocomplete({ label, value, onPick, endpoint, params, map, placeholder, icon, defaultOptions }: {
  label: string; value: string; onPick: (v: string, text: string) => void; endpoint: string; params?: Record<string, unknown>; map: (row: any) => Option; placeholder?: string; icon?: ReactNode; defaultOptions?: Option[]
}) {
  const [text, setText] = useState(value)
  const [open, setOpen] = useState(false)
  const [opts, setOpts] = useState<Option[]>(defaultOptions ?? [])
  const [active, setActive] = useState(0)
  const id = useId()
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => { setText(value) }, [value])
  const search = useCallback((q: string) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(async () => {
      try { const rows = await get<any[]>(endpoint, { ...params, q: q || undefined, limit: 8 }); setOpts(rows.map(map)); setActive(0) } catch { setOpts([]) }
    }, 180)
  }, [endpoint, params, map])
  const pick = (o: Option) => { onPick(o.value, o.label); setText(o.label); setOpen(false) }
  return (
    <div className="relative">
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand-600">{icon}</span>}
        <input id={id} className={clsx('input', icon ? '!pl-10' : '')} placeholder={placeholder} value={text} autoComplete="off" role="combobox" aria-expanded={open} aria-controls={`${id}-list`}
          onFocus={() => { setOpen(true); search(text) }} onBlur={() => setTimeout(() => setOpen(false), 150)}
          onChange={(e) => { setText(e.target.value); setOpen(true); search(e.target.value) }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, opts.length - 1)) }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
            else if (e.key === 'Enter' && open && opts[active]) { e.preventDefault(); pick(opts[active]) }
            else if (e.key === 'Escape') setOpen(false)
          }} />
      </div>
      {open && opts.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-2xl border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-slate-900">
          {opts.map((o, i) => (
            <li key={o.key} role="option" aria-selected={i === active} onMouseDown={(e) => { e.preventDefault(); pick(o) }} onMouseEnter={() => setActive(i)}
              className={clsx('cursor-pointer rounded-xl px-3 py-2 text-sm', i === active && 'bg-brand-50 dark:bg-brand-900/30')}>
              <div className="font-semibold">{o.label}</div>{o.sub && <div className="text-xs text-slate-500">{o.sub}</div>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ---- toasts ---- */
interface Toast { id: number; kind: 'ok' | 'err' | 'info'; text: string }
const ToastCtx = createContext<(kind: Toast['kind'], text: string) => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([])
  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = Date.now() + Math.random(); setItems((t) => [...t, { id, kind, text }]); setTimeout(() => setItems((t) => t.filter((x) => x.id !== id)), 5000)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-20 right-4 z-[60] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2 md:bottom-4" aria-live="polite">
        {items.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className={clsx('flex items-start gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-xl', t.kind === 'ok' ? 'bg-emerald-600' : t.kind === 'err' ? 'bg-rose-600' : 'bg-slate-800')}>
            {t.kind === 'ok' ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : t.kind === 'err' ? <AlertTriangle className="h-5 w-5 shrink-0" /> : <Info className="h-5 w-5 shrink-0" />}{t.text}
          </motion.div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function Confirm({ open, title, text, onYes, onNo, yesLabel = 'Confirm', danger }: { open: boolean; title: string; text: string; onYes: () => void; onNo: () => void; yesLabel?: string; danger?: boolean }) {
  return <Sheet open={open} onClose={onNo} title={title} footer={<div className="flex justify-end gap-2"><button className="btn-ghost" onClick={onNo}>Back</button><button className={danger ? 'btn-danger' : 'btn-primary'} onClick={onYes}>{yesLabel}</button></div>}><p className="text-sm text-slate-600 dark:text-slate-300">{text}</p></Sheet>
}

export function Disclaimer({ text }: { text?: string }) { return text ? <SimulatedBanner>{text}</SimulatedBanner> : null }

export function Row({ label, value, bold }: { label: ReactNode; value: ReactNode; bold?: boolean }) {
  return <div className={clsx('flex items-baseline justify-between gap-4 py-1 text-sm', bold && 'border-t border-slate-200 pt-3 text-base font-extrabold dark:border-slate-700')}><span className={bold ? '' : 'text-slate-500'}>{label}</span><span className="text-right tabular-nums">{value}</span></div>
}
