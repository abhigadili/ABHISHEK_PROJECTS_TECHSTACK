import { Sk, SkCard } from './Skeleton';

/* A reward card: image band, eyebrow, title, copy, two meta lines, footer. */
export const RewardCardSkeleton = ({ featured = false }: { featured?: boolean }) => (
  <SkCard className={`flex overflow-hidden ${featured ? 'flex-col sm:flex-row' : 'flex-col'}`}>
    <Sk className={`rounded-none ${featured ? 'h-44 w-full sm:h-auto sm:w-[46%] sm:shrink-0' : 'h-36 w-full'}`} />
    <div className="flex flex-1 flex-col gap-2.5 p-5">
      <Sk className="h-2.5 w-28" />
      <Sk className="h-4 w-4/5" />
      <Sk className="h-3 w-full" />
      <Sk className="h-3 w-11/12" />
      <div className="mt-1 space-y-1.5">
        <Sk className="h-3 w-40" />
        <Sk className="h-3 w-32" />
      </div>
      <div className="mt-auto flex items-center justify-between pt-4">
        <Sk className="h-2.5 w-24" />
        <Sk className="h-8 w-20 rounded-pill" />
      </div>
    </div>
  </SkCard>
);

const SectionHeaderSkeleton = () => (
  <div className="mb-3.5 space-y-1.5">
    <Sk className="h-5 w-40" />
    <Sk className="h-3 w-56" />
  </div>
);

/* The list on its own - used while the catalog is loading inside the page. */
export const RewardListSkeleton = () => (
  <div className="space-y-10">
    <section>
      <SectionHeaderSkeleton />
      <div className="grid gap-5 lg:grid-cols-2">
        <RewardCardSkeleton featured />
        <RewardCardSkeleton featured />
      </div>
    </section>
    <section>
      <SectionHeaderSkeleton />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => <RewardCardSkeleton key={i} />)}
      </div>
    </section>
  </div>
);

/* Whole Rewards page: sticky header (title, subtitle, tier chip), the two tabs, the category chips, then the list. */
export function RewardsSkeleton() {
  return (
    <div className="mx-auto max-w-[1400px] px-6 pb-9 pt-5">
      <div className="mb-8 -mx-6 px-6">
        <div className="flex items-end justify-between gap-4 pt-4 pb-3">
          <div className="space-y-2">
            <Sk className="h-8 w-36" />
            <Sk className="h-4 w-72 max-w-full" />
          </div>
          <Sk className="h-8 w-32 rounded-pill" />
        </div>
        <div className="flex gap-1 border-b border-line">
          <Sk className="mb-3 h-5 w-36" />
          <Sk className="mb-3 ml-4 h-5 w-32" />
        </div>
        <div className="flex gap-2 pt-3 pb-3">
          {[48, 100, 72, 68, 60].map((w, i) => <Sk key={i} className="h-8 rounded-pill" style={{ width: w }} />)}
        </div>
      </div>
      <RewardListSkeleton />
    </div>
  );
}
