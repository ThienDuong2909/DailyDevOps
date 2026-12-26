"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { Divider } from "@/components/ui/divider";
import { useScrollSpy } from "@/hooks/use-scroll-spy";
import type { TocItem } from "@/lib/content-transform";
import { withLocale } from "@/lib/i18n/config";
import type { SiteLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import type { RefObject } from "react";

type ScrollToHeading = (
  headingId: string,
  options?: { updateHash?: boolean },
) => void;

type PopularPost = {
  id: string | number;
  slug: string;
  title: string;
  viewCount?: number;
};

function formatViews(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

/**
 * Reusable quiet sidebar section wrapper.
 */
export function SidebarCard({
  title,
  children,
  className,
}: Readonly<{
  title: string;
  icon?: "toc" | "trending_up";
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <section className={cn("min-w-0", className)}>
      <h2 className="border-b border-border pb-3 text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/**
 * Sticky desktop sidebar with article TOC (desktop only; mobile uses inline
 * disclosure above article body) and popular posts.
 */
export function PostSidebar({
  contentRef,
  derivedTocItems,
  scrollToHeading,
  popularPosts,
}: Readonly<{
  contentRef: RefObject<HTMLDivElement | null>;
  derivedTocItems: TocItem[];
  scrollToHeading: ScrollToHeading;
  popularPosts: PopularPost[];
}>) {
  const locale = useLocale();

  return (
    <aside
      aria-label={
        locale === "vi" ? "Mục lục và bài nổi bật" : "Article sidebar"
      }
      className="min-w-0 lg:sticky lg:top-24 lg:self-start"
    >
      <Divider className="mb-8 lg:hidden" />
      <div className="space-y-8">
        <TableOfContentsCard
          contentRef={contentRef}
          derivedTocItems={derivedTocItems}
          scrollToHeading={scrollToHeading}
        />
        {derivedTocItems.length > 0 && popularPosts.length > 0 ? (
          <Divider className="hidden lg:block" />
        ) : null}
        <PopularPostsCard popularPosts={popularPosts} locale={locale} />
      </div>
    </aside>
  );
}

function TableOfContentsCard({
  contentRef,
  derivedTocItems,
  scrollToHeading,
}: Readonly<{
  contentRef: RefObject<HTMLDivElement | null>;
  derivedTocItems: TocItem[];
  scrollToHeading: ScrollToHeading;
}>) {
  const dictionary = useDictionary();
  const [activeTocId, setActiveTocId] = useState(derivedTocItems[0]?.id ?? "");
  const effectiveActiveTocId = activeTocId || derivedTocItems[0]?.id || "";

  useEffect(() => {
    const firstItemId = derivedTocItems[0]?.id ?? "";
    setActiveTocId((currentId) =>
      currentId && derivedTocItems.some((item) => item.id === currentId)
        ? currentId
        : firstItemId,
    );
  }, [derivedTocItems]);

  useScrollSpy({
    contentRef,
    derivedTocItems,
    setActiveTocId,
    scrollToHeading,
  });

  if (derivedTocItems.length === 0) {
    return null;
  }

  return (
    <SidebarCard title={dictionary.blog.onThisPage} className="hidden lg:block">
      <nav aria-label={dictionary.blog.onThisPage}>
        <ul className="custom-scrollbar max-h-[calc(100vh-16rem)] space-y-0.5 overflow-y-auto border-l border-border pr-1">
          {derivedTocItems.map((item: TocItem) => {
            const isActive = effectiveActiveTocId === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  data-toc-id={item.id}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => {
                    setActiveTocId(item.id);
                    scrollToHeading(item.id);
                  }}
                  className={cn(
                    "-ml-px flex w-full items-start border-l-2 py-1.5 text-left leading-snug transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset",
                    item.level === 3
                      ? "pl-6 pr-2 text-[13px]"
                      : "pl-3.5 pr-2 text-sm",
                    isActive
                      ? "border-accent font-medium text-accent"
                      : "border-transparent text-text-muted hover:border-border-strong hover:text-text",
                  )}
                >
                  {item.text}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </SidebarCard>
  );
}

function PopularPostsCard({
  popularPosts,
  locale,
}: Readonly<{
  popularPosts: PopularPost[];
  locale: SiteLocale;
}>) {
  const dictionary = useDictionary();

  if (popularPosts.length === 0) {
    return null;
  }

  return (
    <SidebarCard title={dictionary.blog.popularMostRead}>
      <ol className="divide-y divide-border">
        {popularPosts.map((item, index) => (
          <li key={`popular-${item.id}`}>
            <Link
              href={withLocale(`/${item.slug}`, locale)}
              className="group flex items-start gap-3 rounded py-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 w-5 shrink-0 font-mono text-xs font-medium text-text-faint tabular-nums"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-medium leading-snug text-text transition-colors duration-150 group-hover:text-accent group-hover:underline group-hover:underline-offset-4">
                  {item.title}
                </p>
                <p className="mt-1 text-xs text-text-faint tabular-nums">
                  {formatViews(item.viewCount || 0)}{" "}
                  {locale === "vi" ? "lượt xem" : "views"}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </SidebarCard>
  );
}
