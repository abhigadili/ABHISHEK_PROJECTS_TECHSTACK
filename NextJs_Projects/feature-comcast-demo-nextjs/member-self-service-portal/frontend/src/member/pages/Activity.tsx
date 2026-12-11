import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Gift, CircleCheck, TrendingUp, TrendingDown, Receipt, Compass, XCircle, Award, ShoppingBag, ListChecks, Search, ArrowUp, ArrowDown, ArrowUpDown, X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { LedgerEntry, MemberView } from '@/services/rcx/types';
import { ACCENT, fmtDateLong } from '@/lib/utils';
import { ActivityRowsSkeleton, ActivityTilesSkeleton } from '../skeletons/ActivitySkeleton';
import { RefreshButton } from '../components/RefreshButton';

const KIND_META: Record<LedgerEntry['kind'], { label: string; Icon: typeof Gift }> = {
  benefit_claim: { label: 'Claimed', Icon: Gift },
  benefit_redeem: { label: 'Redeemed', Icon: CircleCheck },
  points_earn: { label: 'Earned', Icon: TrendingUp },
  points_burn: { label: 'Spent', Icon: TrendingDown },
  /** real RCX engagement events (hub visits, service adds, purchases) */
  activity: { label: 'Activity', Icon: Compass },
  /** a real activity event RCX rejected (e.g. cool-off window, already-complete goal) */
  activity_failed: { label: 'Not recorded', Icon: XCircle },
};

const money = (n: number) => `$${n.toFixed(2)}`;
const PAGE_SIZES = [10, 20, 50];

/** Page numbers to show: first, last, and a window around the current page, with gaps as null. */
function pageList(current: number, count: number): (number | null)[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const set = new Set<number>([1, count, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((n) => set.add(n));
  if (current >= count - 2) [count - 1, count - 2, count - 3].forEach((n) => set.add(n));
  const nums = [...set].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b);
  const out: (number | null)[] = [];
  nums.forEach((n, i) => { if (i > 0 && n - nums[i - 1] > 1) out.push(null); out.push(n); });
  return out;
}
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

type SortKey = 'date' | 'activity' | 'reason' | 'where' | 'status' | 'credits';
const SORT_LABEL: Record<SortKey, string> = {
  date: 'Date', activity: 'Activity', reason: 'Reason', where: 'Where', status: 'Status', credits: 'Tier Credits',
};

/** Everything a row says, for the search box. */
const haystack = (r: LedgerEntry) => {
  // The date in every form a person might type it: as shown on the row
  // ("September 9, 2026", "9:34 AM"), short ("Sep 9"), and ISO (2026-09-09).
  const d = new Date(r.at);
  const dates = [
    fmtDateLong(r.at), fmtTime(r.at),
    d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
    d.toLocaleDateString(), r.at.slice(0, 10),
  ];
  return [r.title, r.detail, r.code, r.reasonLabel, r.reasonCode, r.channel, r.market, r.status === 'failed' ? 'not recorded' : 'recorded', r.amount != null ? money(r.amount) : '', ...dates]
    .filter(Boolean).join(' ').toLowerCase();
};

const sortValue = (r: LedgerEntry, key: SortKey): string | number => {
  switch (key) {
    case 'date': return new Date(r.at).getTime();
    case 'activity': return r.title.toLowerCase();
    case 'reason': return (r.reasonLabel ?? '').toLowerCase();
    case 'where': return `${r.channel ?? ''} ${r.market ?? ''}`.trim().toLowerCase();
    case 'status': return r.status === 'failed' ? 1 : 0;
    case 'credits': return r.tierCredits ?? (r.amount != null ? -1 : -2);
  }
};

/** Previous, page numbers with gaps, next. Used at the top and the bottom of the list. */
function Pager({ current, count, onPage }: { current: number; count: number; onPage: (n: number) => void }) {
  return (
    <nav aria-label="Pages" className="flex items-center gap-1">
      <button onClick={() => onPage(current - 1)} disabled={current <= 1} aria-label="Previous page"
        className="grid h-8 w-8 place-items-center rounded-full text-grey-60 hover:bg-grey-5 disabled:opacity-30 disabled:hover:bg-transparent">
        <ChevronLeft size={15} />
      </button>
      {pageList(current, count).map((n, i) => n === null ? (
        <span key={`gap-${i}`} className="w-6 text-center text-[12px] text-grey-40">…</span>
      ) : (
        <button key={n} onClick={() => onPage(n)} aria-current={n === current ? 'page' : undefined}
          className={`h-8 min-w-8 rounded-full px-2 text-[12.5px] num transition-colors ${n === current ? 'bg-grey-90 font-semibold text-white' : 'text-grey-60 hover:bg-grey-5'}`}>
          {n}
        </button>
      ))}
      <button onClick={() => onPage(current + 1)} disabled={current >= count} aria-label="Next page"
        className="grid h-8 w-8 place-items-center rounded-full text-grey-60 hover:bg-grey-5 disabled:opacity-30 disabled:hover:bg-transparent">
        <ChevronRight size={15} />
      </button>
    </nav>
  );
}

/**
 * The member's activity, as the program recorded it: what happened, why
 * (the activity's reason code), where it came from, whether the program
 * accepted it, and what it did to Tier Credits. The summary tiles are
 * derived from the same rows - nothing here is estimated.
 */
export function Activity({ view, loading = false, onReload }: { view: MemberView; loading?: boolean; onReload?: () => void | Promise<void> }) {
  const rows = view.ledger;
  const ok = rows.filter((r) => r.status !== 'failed');
  const earned = ok.reduce((n, r) => n + Math.max(0, r.tierCredits ?? 0), 0);
  const takenBack = ok.reduce((n, r) => n + Math.max(0, -(r.tierCredits ?? 0)), 0);
  const tierCredits = earned - takenBack;
  const claimed = ok.filter((r) => r.kind === 'benefit_claim').length;
  const redeemed = ok.filter((r) => r.kind === 'benefit_redeem').length;
  const purchases = ok.filter((r) => r.amount != null);
  const spent = purchases.reduce((n, r) => n + (r.amount ?? 0), 0);
  const services = ok.filter((r) => r.title === 'Service added' || r.title === 'Activated Peacock').length;
  // newest activity, whatever order the rows arrived in
  const last = rows.reduce<string | undefined>((m, r) => (!m || new Date(r.at) > new Date(m) ? r.at : m), undefined);
  const hasLiveColumns = rows.some((r) => r.status !== undefined);

  const tiles = [
    { label: 'Activities', value: String(rows.length), sub: last ? `Last on ${fmtDateLong(last)}` : 'Nothing yet', Icon: ListChecks, tone: 'text-grey-90' },
    { label: 'Tier Credits earned', value: tierCredits > 0 ? `+${tierCredits.toLocaleString()}` : tierCredits < 0 ? tierCredits.toLocaleString() : '0', sub: takenBack > 0 ? `+${earned} earned · ${takenBack} taken back` : services > 0 ? `${services} service${services === 1 ? '' : 's'} added` : 'From services and tenure', Icon: Award, tone: tierCredits > 0 ? 'text-green-50' : tierCredits < 0 ? 'text-red-50' : 'text-grey-90' },
    { label: 'Rewards', value: String(claimed + redeemed), sub: `${claimed} claimed · ${redeemed} redeemed`, Icon: Gift, tone: 'text-purple-60' },
    { label: 'Shop purchases', value: money(spent), sub: `${purchases.length} order${purchases.length === 1 ? '' : 's'}`, Icon: ShoppingBag, tone: 'text-grey-90' },
  ];

  const cols = hasLiveColumns
    ? 'md:grid-cols-[1.9fr_1fr_1fr_.8fr_.7fr]'
    : 'md:grid-cols-[1.7fr_1fr_1fr_.8fr]';
  const headers: { key: SortKey | null; label: string }[] = hasLiveColumns
    ? [{ key: 'activity', label: 'Activity' }, { key: 'reason', label: 'Reason' }, { key: 'where', label: 'Where' }, { key: 'status', label: 'Status' }, { key: 'credits', label: 'Tier Credits' }]
    : [{ key: 'activity', label: 'Activity' }, { key: null, label: 'Code' }, { key: 'date', label: 'Date' }, { key: 'credits', label: 'Points' }];

  // Search across everything a row shows; sort by any column, newest first
  // by default. Ties fall back to date so the order stays stable.
  const [q, setQ] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = needle ? rows.filter((r) => haystack(r).includes(needle)) : rows.slice();
    const dir = sortDir === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      const av = sortValue(a, sortKey), bv = sortValue(b, sortKey);
      const c = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return c !== 0 ? c * dir : new Date(b.at).getTime() - new Date(a.at).getTime();
    });
  }, [rows, q, sortKey, sortDir]);
  const sortBy = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir(key === 'date' || key === 'credits' ? 'desc' : 'asc'); }
  };

  // Pagination over the filtered, sorted list. A new search, sort, page
  // size or data set starts back at page 1; the page is clamped so a
  // shrinking list never leaves an empty page on screen.
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZES[1]);
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [q, sortKey, sortDir, pageSize, rows]);
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pageCount);
  const pageRows = visible.slice((current - 1) * pageSize, current * pageSize);
  const from = visible.length === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, visible.length);

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-9">
      <div className="mb-7">
        <div className="flex items-center gap-1.5">
          <h1 className="t-h1 text-grey-90">Activity</h1>
          {onReload && <RefreshButton busy={loading} onClick={() => void onReload()} label="Refresh activity" />}
        </div>
        <p className="t-body mt-1 text-grey-50">
          Everything the program has recorded on your account.
        </p>
      </div>

      {loading && rows.length === 0 ? (
        <ActivityTilesSkeleton />
      ) : (
      <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="card flex items-start justify-between gap-3 p-5">
            <div className="min-w-0">
              <div className="micro text-grey-50">{t.label}</div>
              <div className={`t-h2 num mt-1.5 ${t.tone}`}>{t.value}</div>
              <div className="mt-1 truncate text-[11.5px] text-grey-50">{t.sub}</div>
            </div>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-grey-5 text-grey-40">
              <t.Icon size={16} />
            </span>
          </div>
        ))}
      </div>
      )}

      {rows.length === 0 && loading ? (
        <div className="card overflow-hidden">
          <div className={`hidden gap-4 border-b border-line bg-grey-5 px-6 py-3 md:grid ${cols}`}>
            {headers.map((h) => <span key={h.label} className="micro text-grey-50">{h.label}</span>)}
          </div>
          <ActivityRowsSkeleton />
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line px-6 py-20 text-center">
          <Receipt size={22} className="mx-auto mb-3 text-grey-40" />
          <p className="t-sm text-grey-50">Nothing here yet. Visit the Rewards Hub, claim a reward or place an order to see it appear.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          {/* toolbar: count and pager on the left, sort picker (small screens) and search on the right */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[12.5px] text-grey-60">
                {q
                  ? <><span className="font-medium text-grey-90">{visible.length}</span> of {rows.length} activities</>
                  : <><span className="font-medium text-grey-90">{rows.length}</span> activit{rows.length === 1 ? 'y' : 'ies'}</>}
              </span>
              {pageCount > 1 && <Pager current={current} count={pageCount} onPage={setPage} />}
            </div>
            <div className="flex min-w-0 flex-1 items-center justify-end gap-3">
              <label className="flex items-center gap-2 text-[12px] text-grey-50 md:hidden">
                Sort
                <select
                  value={`${sortKey}:${sortDir}`}
                  onChange={(e) => { const [k, d] = e.target.value.split(':') as [SortKey, 'asc' | 'desc']; setSortKey(k); setSortDir(d); }}
                  className="rounded-base border border-line bg-white px-2 py-1.5 text-[12.5px] text-grey-90"
                >
                  {(Object.keys(SORT_LABEL) as SortKey[]).flatMap((k) => [
                    <option key={`${k}:desc`} value={`${k}:desc`}>{SORT_LABEL[k]} ↓</option>,
                    <option key={`${k}:asc`} value={`${k}:asc`}>{SORT_LABEL[k]} ↑</option>,
                  ])}
                </select>
              </label>
              <label className="relative w-full max-w-xs">
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-grey-40" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search activity, reason or date…"
                  aria-label="Search activity"
                  className="w-full rounded-pill border border-line bg-white py-2 pl-9 pr-8 text-[13px] text-grey-90 placeholder:text-grey-40 focus:border-purple-60 focus:outline-none"
                />
                {q && (
                  <button onClick={() => setQ('')} aria-label="Clear search"
                    className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-grey-40 hover:bg-grey-5 hover:text-grey-90">
                    <X size={12} />
                  </button>
                )}
              </label>
            </div>
          </div>

          <div className={`hidden gap-4 border-b border-line bg-grey-5 px-6 py-3 md:grid ${cols}`}>
            {headers.map((h) => h.key ? (
              <button key={h.label} onClick={() => sortBy(h.key!)}
                aria-sort={sortKey === h.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                className={`micro inline-flex items-center gap-1 text-left transition-colors hover:text-grey-90 ${sortKey === h.key ? 'text-grey-90' : 'text-grey-50'}`}>
                {h.label}
                {sortKey === h.key
                  ? (sortDir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />)
                  : <ArrowUpDown size={11} className="opacity-40" />}
              </button>
            ) : (
              <span key={h.label} className="micro text-grey-50">{h.label}</span>
            ))}
          </div>

          {visible.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="t-sm text-grey-50">Nothing matches "{q}".</p>
            </div>
          )}

          {pageRows.map((r, i) => {
            const a = ACCENT[r.accent];
            const meta = KIND_META[r.kind];
            const failed = r.status === 'failed';
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: .3, delay: Math.min(i, 8) * .03 }}
                className={`grid gap-3 border-b border-line px-6 py-4 last:border-0 md:items-center md:gap-4 ${cols}`}
              >
                {/* what */}
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md" style={{ background: a.soft }}>
                    <meta.Icon size={15} style={{ color: a.ink }} />
                  </span>
                  <div className="min-w-0">
                    {/* what happened, to what, and when - in that order */}
                    <div className="t-sm font-medium text-grey-90">{r.title}</div>
                    {r.detail && r.detail !== r.title && (
                      <div className="text-[11.5px] leading-snug text-grey-60">
                        {r.detail}{r.amount != null && <span className="num text-grey-70"> · {money(r.amount)}</span>}
                      </div>
                    )}
                    {r.code && <div className="mt-0.5 font-mono text-[11px] tracking-[.08em] text-grey-60">{r.code}</div>}
                    <div className="mt-0.5 text-[11px] text-grey-40">{fmtDateLong(r.at)} · {fmtTime(r.at)}</div>
                  </div>
                </div>

                {hasLiveColumns ? (
                  <>
                    {/* why */}
                    <div className="text-[12.5px] text-grey-60">
                      {r.reasonLabel ? (
                        <>
                          <div>{r.reasonLabel}</div>
                          <div className="font-mono text-[10.5px] tracking-wide text-grey-40">{r.reasonCode}</div>
                        </>
                      ) : <span className="text-grey-40">-</span>}
                    </div>
                    {/* where */}
                    <div className="text-[12.5px] text-grey-60">
                      <div>{r.channel ?? '-'}</div>
                      {r.market && <div className="text-[11px] text-grey-40">{r.market}</div>}
                    </div>
                    {/* status */}
                    <div>
                      <span className={`chip text-[11px] ${failed ? 'bg-red-5 text-red-60' : 'bg-green-5 text-green-40'}`}>
                        {failed ? 'Not recorded' : 'Recorded'}
                      </span>
                    </div>
                    {/* tier credits - what the program awarded or took back */}
                    <div className="text-right md:text-left">
                      {(r.tierCredits ?? 0) !== 0 ? (
                        <>
                          <span className={`t-sm num font-semibold ${(r.tierCredits ?? 0) > 0 ? 'text-green-50' : 'text-red-50'}`}>
                            {(r.tierCredits ?? 0) > 0 ? '+' : ''}{r.tierCredits}
                          </span>
                          {r.balanceAfter != null && <div className="text-[11px] text-grey-40">{r.balanceAfter} after</div>}
                        </>
                      ) : (
                        <span className="text-[12.5px] text-grey-40">-</span>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="font-mono text-[12.5px] tracking-[.08em] text-grey-60 num">{r.code ?? '-'}</div>
                    <div className="text-[12.5px] text-grey-60">{fmtDateLong(r.at)}</div>
                    <div className="text-right md:text-left">
                      {r.points !== 0 ? (
                        <span className={`t-sm num font-semibold ${r.points > 0 ? 'text-green-50' : 'text-red-50'}`}>
                          {r.points > 0 ? '+' : ''}{r.points.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-[12.5px] text-grey-40">-</span>
                      )}
                    </div>
                  </>
                )}
              </motion.div>
            );
          })}

          {visible.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-3">
              <span className="text-[12.5px] text-grey-60">
                Showing <span className="font-medium text-grey-90">{from}</span> to <span className="font-medium text-grey-90">{to}</span> of {visible.length}
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-[12px] text-grey-50">
                  Per page
                  <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}
                    className="rounded-base border border-line bg-white px-2 py-1.5 text-[12.5px] text-grey-90">
                    {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </label>
                <Pager current={current} count={pageCount} onPage={setPage} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
