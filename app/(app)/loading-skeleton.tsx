// Shared loading placeholders; no hooks so they can render from server or client components

type SkeletonProps = { className?: string };

export const Skeleton = ({ className = "" }: SkeletonProps) => (
  <div aria-hidden="true" className={`animate-pulse rounded-lg bg-rose-100/80 motion-reduce:animate-none ${className}`} />
);

type LoadingCardsProps = { count?: number; label: string };

// A stack of card-shaped placeholders announced once to assistive tech
export const LoadingCards = ({ count = 4, label }: LoadingCardsProps) => (
  <div role="status" aria-busy="true" className="flex flex-col gap-3">
    <span className="sr-only">{label}</span>
    {Array.from({ length: count }, (_, i) => (
      <div
        key={i}
        aria-hidden="true"
        className="flex items-center justify-between gap-3 rounded-2xl bg-surface/80 p-4 shadow-sm ring-1 ring-rose-100"
      >
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
        <Skeleton className="h-12 w-16 rounded-xl" />
      </div>
    ))}
  </div>
);

// Full-page placeholder: heading bar plus cards
export const PageSkeleton = ({ label }: { label: string }) => (
  <div className="flex flex-col gap-4">
    <Skeleton className="h-8 w-3/4" />
    <LoadingCards label={label} />
  </div>
);
