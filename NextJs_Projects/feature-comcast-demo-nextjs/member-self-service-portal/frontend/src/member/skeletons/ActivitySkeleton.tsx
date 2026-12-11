import { Sk, SkCard } from './Skeleton';

const COLS = 'md:grid-cols-[1.9fr_1fr_1fr_.8fr_.7fr]';

/* One table row: icon, eyebrow + title + detail; reason; where; status chip; tier credits. */
const RowSkeleton = () => (
  <div className={`grid gap-3 border-b border-line px-6 py-4 last:border-0 md:items-center md:gap-4 ${COLS}`}>
    <div className="flex items-center gap-3">
      <Sk className="h-9 w-9 shrink-0 rounded-md" />
      <div className="flex-1 space-y-1.5">
        <Sk className="h-2.5 w-32" />
        <Sk className="h-3.5 w-40" />
        <Sk className="h-2.5 w-52 max-w-full" />
      </div>
    </div>
    <div className="hidden space-y-1.5 md:block"><Sk className="h-3 w-24" /><Sk className="h-2.5 w-16" /></div>
    <div className="hidden space-y-1.5 md:block"><Sk className="h-3 w-20" /><Sk className="h-2.5 w-24" /></div>
    <div className="hidden md:block"><Sk className="h-5 w-20 rounded-pill" /></div>
    <div className="hidden md:block"><Sk className="h-4 w-10" /></div>
  </div>
);

/* The four summary tiles - used inside the page too, so no tile shows a zero before the history has loaded. */
export const ActivityTilesSkeleton = () => (
  <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {[0, 1, 2, 3].map((i) => (
      <SkCard key={i} className="flex items-start justify-between gap-3 p-5">
        <div className="flex-1 space-y-2">
          <Sk className="h-2.5 w-24" />
          <Sk className="h-7 w-16" />
          <Sk className="h-2.5 w-32" />
        </div>
        <Sk className="h-9 w-9 shrink-0 rounded-md" />
      </SkCard>
    ))}
  </div>
);

/* Rows only - used inside the page while the history is still loading. */
export const ActivityRowsSkeleton = ({ count = 6 }: { count?: number }) => (
  <>{Array.from({ length: count }, (_, i) => <RowSkeleton key={i} />)}</>
);

/* Whole Activity page: title, four summary tiles, then the table with its toolbar and header. */
export function ActivitySkeleton() {
  return (
    <div className="mx-auto max-w-[1400px] px-6 py-9">
      <div className="mb-7 space-y-2">
        <Sk className="h-8 w-32" />
        <Sk className="h-4 w-80 max-w-full" />
      </div>

      <ActivityTilesSkeleton />

      <SkCard className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-3">
          <Sk className="h-3.5 w-24" />
          <Sk className="h-9 w-72 max-w-[50%] rounded-pill" />
        </div>
        <div className={`hidden gap-4 border-b border-line bg-grey-5 px-6 py-3 md:grid ${COLS}`}>
          {[16, 14, 12, 12, 20].map((w, i) => <Sk key={i} className="h-3" style={{ width: w * 4 }} />)}
        </div>
        <ActivityRowsSkeleton />
      </SkCard>
    </div>
  );
}
