import { Sk, SkCard } from './Skeleton';

/* One product card: image band, name, category line, price, full-width button. */
export const ProductCardSkeleton = () => (
  <SkCard className="flex flex-col">
    <Sk className="h-32 w-full rounded-none" />
    <div className="flex flex-1 flex-col p-5 pt-4">
      <Sk className="h-4 w-3/4" />
      <Sk className="mt-2 h-3 w-1/2" />
      <Sk className="mt-3 h-6 w-20" />
      <div className="mt-auto pt-4">
        <Sk className="h-10 w-full rounded-pill" />
      </div>
    </div>
  </SkCard>
);

/* The product grid on its own - used while the catalog is loading inside the page. */
export const ProductGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <div className="space-y-9">
    <section>
      <div className="mb-3.5 space-y-1.5">
        <Sk className="h-5 w-28" />
        <Sk className="h-3 w-40" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    </section>
  </div>
);

/* Whole Shop page: sticky header (title, subtitle, Cart) with the category chips, then the grid. */
export function ShopSkeleton() {
  return (
    <div className="mx-auto max-w-[1400px] px-6 pb-9 pt-5">
      <div className="mb-5 -mx-6 px-6">
        <div className="flex items-end justify-between gap-4 pt-4 pb-3">
          <div className="space-y-2">
            <Sk className="h-8 w-24" />
            <Sk className="h-4 w-72 max-w-full" />
          </div>
          <Sk className="h-10 w-24 rounded-pill" />
        </div>
        <div className="flex gap-2 pb-3">
          {[10, 20, 16, 12, 22, 18].map((w, i) => <Sk key={i} className={`h-8 w-${w} rounded-pill`} style={{ width: w * 4 + 20 }} />)}
        </div>
      </div>
      <ProductGridSkeleton />
    </div>
  );
}
