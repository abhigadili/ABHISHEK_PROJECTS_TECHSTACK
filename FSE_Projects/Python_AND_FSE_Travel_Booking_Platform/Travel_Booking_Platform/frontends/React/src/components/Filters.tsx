import { useState, type ReactNode } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { Sheet } from './ui'

/** Sidebar on desktop, bottom-sheet on mobile. */
export function FilterShell({ children, onClear, count }: { children: ReactNode; onClear: () => void; count?: number }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="btn-ghost mb-3 w-full lg:hidden" onClick={() => setOpen(true)}><SlidersHorizontal className="h-4 w-4" />Filters{count ? ` (${count})` : ''}</button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Filters" footer={<div className="flex gap-2"><button className="btn-ghost flex-1" onClick={onClear}>Clear</button><button className="btn-primary flex-1" onClick={() => setOpen(false)}>Show results</button></div>}><div className="space-y-5">{children}</div></Sheet>
      <aside className="card sticky top-24 hidden space-y-5 p-5 lg:block" aria-label="Filters">
        <div className="flex items-center justify-between"><h2 className="font-extrabold">Filters</h2><button onClick={onClear} className="text-xs font-semibold text-brand-600">Clear all</button></div>{children}
      </aside>
    </>
  )
}
export const FilterGroup = ({ title, children }: { title: string; children: ReactNode }) => <fieldset><legend className="label">{title}</legend><div className="space-y-1.5">{children}</div></fieldset>
export const Check = ({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void }) => <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 rounded accent-brand-600" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>
export const Radio = ({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: () => void }) => <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="radio" className="h-4 w-4 accent-brand-600" checked={checked} onChange={onChange} />{label}</label>

export const TIME_SLOTS = [['Early morning', '00:00', '06:00'], ['Morning', '06:00', '12:00'], ['Afternoon', '12:00', '18:00'], ['Evening', '18:00', '23:59']] as const
