import { Sk, SkCircle, SkCard } from './Skeleton';

/* Row-1 widgets (Tier / Billing / Wallet) share one shape on purpose, so
   the three tiles read as a row while loading: eyebrow + chip, hero number
   with a caption, three list rows, a full-width button. */
const WidgetSkeleton = () => (
  <SkCard className="widget-h flex flex-col p-5">
    <div className="flex items-center justify-between">
      <Sk className="h-3 w-20" />
      <Sk className="h-5 w-20 rounded-pill" />
    </div>
    <div className="mt-5 flex items-end gap-2">
      <Sk className="h-10 w-16" />
      <Sk className="mb-1 h-3 w-28" />
    </div>
    <div className="mt-4 space-y-2">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-base bg-grey-5 px-3 py-2">
          <Sk className="h-8 w-8 shrink-0 rounded-md" />
          <div className="flex-1 space-y-1.5">
            <Sk className="h-3 w-3/5" />
            <Sk className="h-2.5 w-2/5" />
          </div>
        </div>
      ))}
    </div>
    <Sk className="mt-auto h-10 w-full rounded-pill" />
  </SkCard>
);

/* The single full-width challenge card: brief on the left (title, copy,
   reward callout), progress bar + three-node stepper + CTA on the right.
   Same breakpoints as ChallengeCard so nothing jumps when data lands. */
const ChallengeSkeleton = () => (
  <SkCard className="overflow-hidden">
    <div className="grid lg:grid-cols-[minmax(280px,360px)_1fr]">
      <div className="flex flex-col gap-5 bg-grey-5 p-6 lg:p-7">
        <div className="flex items-center justify-between">
          <Sk className="h-3 w-20" />
          <Sk className="h-5 w-24 rounded-pill" />
        </div>
        <div className="space-y-2.5">
          <Sk className="h-6 w-4/5" />
          <Sk className="h-3 w-full" />
          <Sk className="h-3 w-11/12" />
          <Sk className="h-3 w-2/3" />
        </div>
        <div className="mt-auto rounded-md bg-white/80 p-4">
          <div className="flex items-center gap-3">
            <SkCircle size={40} />
            <div className="flex-1 space-y-2">
              <Sk className="h-2.5 w-20" />
              <Sk className="h-4 w-32" />
            </div>
          </div>
          <Sk className="mt-3 h-3 w-4/5" />
        </div>
      </div>

      <div className="flex flex-col p-6 lg:p-7">
        <div className="flex items-center justify-between">
          <Sk className="h-3 w-24" />
          <Sk className="h-4 w-8" />
        </div>
        <Sk className="mt-3 h-2 w-full rounded-pill" />

        <div className="mt-7 grid gap-5 md:grid-cols-3 md:gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-start gap-3.5 md:flex-col md:items-center">
              <SkCircle size={40} />
              <div className="flex-1 space-y-2 md:mt-1 md:flex md:flex-col md:items-center">
                <Sk className="h-3.5 w-28" />
                <Sk className="h-3 w-36" />
                <Sk className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-7">
          <Sk className="h-3 w-48 max-w-full" />
          <Sk className="h-9 w-52 max-w-full rounded-pill" />
        </div>
      </div>
    </div>
  </SkCard>
);

/* Rewards & benefits cards: image band, title, copy, code/CTA.
   Exported so Overview can hold the catalog's place while it loads after the
   member view has already arrived. */
export const RewardSkeleton = () => (
  <SkCard className="overflow-hidden">
    <Sk className="h-28 w-full rounded-none" />
    <div className="space-y-2.5 p-5">
      <Sk className="h-4 w-4/5" />
      <Sk className="h-3 w-full" />
      <Sk className="h-3 w-3/4" />
      <Sk className="mt-3 h-10 w-full rounded-base" />
      <div className="flex justify-between pt-1">
        <Sk className="h-2.5 w-16" />
        <Sk className="h-2.5 w-24" />
      </div>
    </div>
  </SkCard>
);

const SectionHeader = ({ title, sub }: { title: string; sub: string }) => (
  <div className="mb-3.5 space-y-1.5">
    <Sk className={`h-4 ${title}`} />
    <Sk className={`h-3 ${sub}`} />
  </div>
);

export function OverviewSkeleton() {
  return (
    <div className="mx-auto max-w-[1400px] px-6 py-7">
      <div className="grid items-start gap-6 lg:grid-cols-[300px_1fr]">
        {/* profile column */}
        <SkCard className="flex h-full flex-col overflow-hidden">
          <div className="space-y-3.5 bg-grey-5 px-6 pb-6 pt-7">
            <div className="flex items-center gap-3.5">
              <SkCircle size={56} />
              <div className="flex-1 space-y-2">
                <Sk className="h-4 w-28" />
                <Sk className="h-5 w-32 rounded-pill" />
              </div>
            </div>
            <Sk className="h-5 w-24 rounded-pill" />
          </div>
          <div className="space-y-6 p-6">
            <div className="space-y-2.5">
              {[200, 170, 130, 190, 150].map((w, i) => <Sk key={i} className="h-3" style={{ width: w, maxWidth: '100%' }} />)}
            </div>
            <div className="space-y-2">
              <Sk className="h-2.5 w-24" />
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3 rounded-base bg-grey-5 px-3 py-2.5">
                  <Sk className="h-7 w-7 shrink-0 rounded-md" />
                  <div className="flex-1 space-y-1.5">
                    <Sk className="h-3 w-28" />
                    <Sk className="h-2.5 w-36" />
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2.5">
              <Sk className="h-2.5 w-24" />
              <div className="flex gap-2">
                <Sk className="h-6 w-24 rounded-pill" />
                <Sk className="h-6 w-20 rounded-pill" />
              </div>
            </div>
          </div>
        </SkCard>

        {/* right column */}
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <WidgetSkeleton />
            <WidgetSkeleton />
            <WidgetSkeleton />
          </div>

          <section className="py-2.5">
            <SectionHeader title="w-32" sub="w-28" />
            <ChallengeSkeleton />
          </section>

          <section>
            <SectionHeader title="w-36" sub="w-64" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((i) => <RewardSkeleton key={i} />)}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
