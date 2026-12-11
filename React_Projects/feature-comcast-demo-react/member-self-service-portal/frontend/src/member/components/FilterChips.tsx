export interface FilterOption {
  id: string;
  label: string;
  /** shown after the label, e.g. how many items the filter would show */
  count?: number;
}

/**
 * One row of category chips - "All" first, then each category - so a long
 * page can be narrowed from the top instead of scrolled. Scrolls sideways
 * on narrow screens rather than wrapping into a wall of pills.
 */
export function FilterChips({ options, value, onChange, label = 'Filter' }: {
  options: FilterOption[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.id)}
            className={`chip shrink-0 whitespace-nowrap px-3 py-1.5 text-[12.5px] transition-colors ${
              on ? 'bg-grey-90 text-white' : 'bg-white text-grey-70 ring-1 ring-inset ring-line hover:bg-grey-5 hover:text-grey-90'
            }`}
          >
            {o.label}
            {o.count != null && (
              <span className={`num text-[11px] ${on ? 'text-white/70' : 'text-grey-40'}`}>{o.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
