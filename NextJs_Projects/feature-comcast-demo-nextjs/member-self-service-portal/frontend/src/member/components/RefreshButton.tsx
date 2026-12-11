import { LoaderCircle, RefreshCw } from 'lucide-react';

/**
 * A page's own refresh: re-reads only the API data that page shows and
 * puts the page's skeleton up meanwhile. Never a full reload, never the
 * other pages, never another member. Sits beside the page heading, centred
 * on its text, with a tooltip that shows on hover and keyboard focus.
 */
export function RefreshButton({ busy, onClick, label }: { busy: boolean; onClick: () => void; label: string }) {
  return (
    <span className="group relative inline-flex self-center">
      <button
        type="button"
        onClick={() => { if (!busy) onClick(); }}
        disabled={busy}
        aria-label={label}
        className="grid h-8 w-8 place-items-center rounded-full text-grey-40 transition-colors hover:bg-grey-10 hover:text-grey-90 focus-visible:bg-grey-10 focus-visible:text-grey-90 disabled:text-purple-60 disabled:hover:bg-transparent"
      >
        {/* The refresh glyph's arrows are not symmetric inside its box, so
            spinning it wobbles; while busy a symmetric arc spins instead,
            drawn as a block so the axis is the box centre. */}
        {busy
          ? <LoaderCircle size={15} className="block animate-spin [transform-origin:center]" aria-hidden />
          : <RefreshCw size={15} className="block" aria-hidden />}
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-full z-20 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-base bg-grey-90 px-2.5 py-1 text-[11.5px] font-medium text-white opacity-0 shadow-xfinLg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {busy ? 'Refreshing…' : label}
      </span>
    </span>
  );
}
