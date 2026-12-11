import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

export interface PageTab<T extends string> {
  id: T;
  label: string;
  count?: number;
  Icon?: LucideIcon;
}

/**
 * Page-level tabs in the same idiom as the app bar: a text strip on a hairline
 * with the active tab underlined in brand purple (the underline slides
 * between tabs). Counts sit in a small pill so they read as data, not label.
 */
export function PageTabs<T extends string>({ tabs, value, onChange, label = 'Sections', layoutId = 'page-tab-underline' }: {
  tabs: PageTab<T>[];
  value: T;
  onChange: (id: T) => void;
  label?: string;
  layoutId?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="-mx-6 flex gap-1 overflow-x-auto border-b border-line px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.id)}
            className={`relative flex shrink-0 items-center gap-2 px-3 pb-3 pt-2 text-[14px] font-medium transition-colors ${
              on ? 'text-grey-90' : 'text-grey-50 hover:text-grey-80'
            }`}
          >
            {t.Icon && <t.Icon size={15} className={on ? 'text-purple-60' : 'text-grey-40'} />}
            {t.label}
            {t.count != null && (
              <span className={`num rounded-pill px-1.5 py-0.5 text-[11px] font-semibold ${
                on ? 'bg-purple-60 text-white' : 'bg-grey-10 text-grey-60'
              }`}>{t.count}</span>
            )}
            {on && (
              <motion.span layoutId={layoutId}
                className="absolute inset-x-2 -bottom-px h-[2.5px] rounded-full bg-purple-50"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }} />
            )}
          </button>
        );
      })}
    </div>
  );
}
