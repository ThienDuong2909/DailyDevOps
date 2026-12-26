export function BlogListingFallback() {
  return (
    <div className="flex w-full max-w-[1056px] flex-col gap-10 pb-8">
      <header className="space-y-6">
        <div className="space-y-2">
          <div className="h-3.5 w-24 animate-pulse rounded-sm bg-surface-muted" />
          <div className="h-9 w-56 animate-pulse rounded-sm bg-surface-muted" />
          <div className="h-4 w-96 max-w-full animate-pulse rounded-sm bg-surface-muted" />
        </div>
        <div className="flex flex-wrap gap-5 border-b border-border pb-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="h-5 animate-pulse rounded-sm bg-surface-muted"
              style={{ width: 64 + (i % 3) * 20 }}
            />
          ))}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="h-10 w-full animate-pulse rounded-md bg-surface-muted sm:max-w-sm" />
          <div className="h-10 w-52 animate-pulse rounded-md bg-surface-muted" />
        </div>
      </header>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="divide-y divide-border">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="flex flex-col gap-4 py-6 first:pt-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
            >
              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="h-3.5 w-20 animate-pulse rounded-sm bg-surface-muted" />
                <div className="h-5 w-4/5 animate-pulse rounded-sm bg-surface-muted" />
                <div className="h-4 w-full animate-pulse rounded-sm bg-surface-muted" />
                <div className="h-3.5 w-32 animate-pulse rounded-sm bg-surface-muted" />
              </div>
              <div className="aspect-[16/9] w-full shrink-0 animate-pulse rounded-md bg-surface-muted sm:w-44 md:w-48" />
            </div>
          ))}
        </div>
        <div className="space-y-4 border-t border-border pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className="h-3.5 w-28 animate-pulse rounded-sm bg-surface-muted" />
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="space-y-2 py-2">
              <div className="h-4 w-full animate-pulse rounded-sm bg-surface-muted" />
              <div className="h-3 w-20 animate-pulse rounded-sm bg-surface-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
