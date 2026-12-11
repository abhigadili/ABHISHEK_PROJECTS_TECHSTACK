import { cn } from '@/lib/utils';

/** Base shimmer block. Compose these into page-shaped skeletons. */
export const Sk = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <div className={cn('animate-pulse rounded-base bg-grey-10', className)} style={style} />
);

export const SkCircle = ({ size }: { size: number }) => (
  <div className="shrink-0 animate-pulse rounded-full bg-grey-10" style={{ width: size, height: size }} />
);

export const SkCard = ({ className, children }: { className?: string; children?: React.ReactNode }) => (
  <div className={cn('card overflow-hidden', className)}>{children}</div>
);
