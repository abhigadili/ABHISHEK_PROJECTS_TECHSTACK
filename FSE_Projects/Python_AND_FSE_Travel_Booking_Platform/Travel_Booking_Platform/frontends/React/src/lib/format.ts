const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 })
export const money = (n?: number | null) => (n == null ? '-' : inr.format(n))
export const moneyExact = (n?: number | null) => (n == null ? '-' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n))
export const dur = (min: number) => `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`
export const time = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })
export const dayShort = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', timeZone: 'Asia/Kolkata' })
export const dateTime = (iso?: string | null) => (iso ? new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }) : '-')
export const dateOnly = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '-')
export const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (n: number, from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() + n); return d }
export const today = () => isoDate(new Date())
export const tomorrow = () => isoDate(addDays(1))
export const titleCase = (s: string) => s.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
export const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n))
export const clsx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')
export const statusTone = (s: string): string => {
  if (['CONFIRMED', 'SUCCESS', 'PAID', 'REFUNDED', 'COMPLETED', 'AVAILABLE', 'ACTIVE'].includes(s)) return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
  if (['FAILED', 'EXPIRED', 'CANCELLED', 'REVERSED', 'SOLD_OUT'].includes(s)) return 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
  if (['PENDING_PAYMENT', 'PAYMENT_PROCESSING', 'INITIATED', 'REFUND_PENDING', 'PROCESSING', 'CANCEL_REQUESTED', 'PARTIALLY_CANCELLED', 'PARTIALLY_REFUNDED', 'FEW_SEATS', 'UNPAID', 'CREATED'].includes(s)) return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
  return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
}
