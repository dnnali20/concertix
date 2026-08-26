export function ConcertCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#17151F] p-3.5 shadow-sm animate-pulse">
      {/* Poster Image Skeleton */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#1D1A27] skeleton-shimmer-dark" />

      {/* Content Skeleton */}
      <div className="flex flex-1 flex-col justify-between p-3 pt-4 space-y-3">
        <div className="space-y-2">
          {/* Badge & Date */}
          <div className="flex items-center justify-between">
            <div className="h-4 w-20 rounded-full bg-[#1D1A27] skeleton-shimmer-dark" />
            <div className="h-4 w-24 rounded-full bg-[#1D1A27] skeleton-shimmer-dark" />
          </div>

          {/* Title */}
          <div className="h-5 w-3/4 rounded-lg bg-[#1D1A27] skeleton-shimmer-dark" />
          {/* Artist */}
          <div className="h-4 w-1/2 rounded-md bg-[#1D1A27] skeleton-shimmer-dark" />
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between border-t border-white/[0.06] pt-3">
          <div className="space-y-1">
            <div className="h-3 w-12 rounded bg-[#1D1A27] skeleton-shimmer-dark" />
            <div className="h-5 w-24 rounded bg-[#1D1A27] skeleton-shimmer-dark" />
          </div>
          <div className="h-9 w-9 rounded-xl bg-[#1D1A27] skeleton-shimmer-dark" />
        </div>
      </div>
    </div>
  );
}

export function ConcertGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <ConcertCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function TableRowSkeleton({ columns = 5 }) {
  return (
    <tr className="animate-pulse border-b border-white/[0.08]">
      {Array.from({ length: columns }).map((_, idx) => (
        <td key={idx} className="px-6 py-4">
          <div className="h-4 w-full rounded bg-[#1D1A27] skeleton-shimmer-dark" />
        </td>
      ))}
    </tr>
  );
}

export default ConcertGridSkeleton;
