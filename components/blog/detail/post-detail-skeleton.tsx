"use client";

import { Skeleton } from "@/components/shared/skeleton";

export function PostDetailSkeleton() {
  return (
    <div className="w-full max-w-[1056px] py-2 md:py-4" aria-busy="true">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-3 w-3" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-3 w-3" />
        <Skeleton className="h-4 w-44" />
      </div>

      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,720px)_280px] lg:justify-between">
        {/* Main reading column */}
        <div className="min-w-0">
          <Skeleton className="mb-3 h-4 w-24" />
          <Skeleton className="mb-3 h-9 w-full" />
          <Skeleton className="mb-4 h-9 w-3/4" />
          <Skeleton className="mb-2 h-5 w-full" />
          <Skeleton className="mb-6 h-5 w-4/5" />

          {/* Meta row */}
          <div className="mb-8 flex items-center justify-between pb-6">
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 shrink-0" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3.5 w-48" />
              </div>
            </div>
            <Skeleton className="h-10 w-24" />
          </div>

          {/* Cover */}
          <Skeleton className="mb-10 aspect-[16/9] w-full" />

          {/* Body paragraphs */}
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[90%]" />
            <Skeleton className="mt-6 h-7 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[85%]" />
            <Skeleton className="my-6 h-40 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[75%]" />
          </div>
        </div>

        {/* Desktop sidebar */}
        <aside className="hidden space-y-8 lg:block">
          <div>
            <Skeleton className="mb-3 h-4 w-28" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-5 w-5/6" />
              <Skeleton className="h-5 w-2/3" />
            </div>
          </div>

          <div>
            <Skeleton className="mb-3 h-4 w-32" />
            <div>
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="space-y-1.5 py-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-20" />
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
