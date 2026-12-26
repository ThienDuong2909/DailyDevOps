import { Skeleton } from "@/components/shared/skeleton";

export function BlogPageSkeleton() {
  return (
    <div className="flex w-full max-w-[1056px] flex-col gap-10 py-2 md:gap-12 md:py-4">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-10">
        <div className="space-y-4">
          <Skeleton className="h-4 w-44 rounded" />
          <div className="space-y-2.5">
            <Skeleton className="h-9 w-full rounded" />
            <Skeleton className="h-9 w-4/5 rounded" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-full max-w-xl rounded" />
            <Skeleton className="h-4 w-3/4 rounded" />
          </div>
          <div className="flex gap-3 pt-1">
            <Skeleton className="h-10 w-32 rounded" />
            <Skeleton className="h-10 w-36 rounded" />
          </div>
        </div>
        <Skeleton className="aspect-[16/9] w-full rounded-md" />
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-24 rounded" />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="divide-y divide-border border-t border-border">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
            >
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-3.5 w-24 rounded" />
                <Skeleton className="h-5 w-full rounded" />
                <Skeleton className="h-4 w-5/6 rounded" />
                <Skeleton className="h-3.5 w-32 rounded" />
              </div>
              <Skeleton className="aspect-[16/9] w-full shrink-0 rounded-md sm:w-44" />
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <Skeleton className="h-64 w-full rounded-md" />
          <Skeleton className="h-40 w-full rounded-md" />
        </div>
      </div>
    </div>
  );
}
