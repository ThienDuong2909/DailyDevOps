"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { Skeleton } from "@/components/shared/skeleton";
import { Divider } from "@/components/ui/divider";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { apiClient } from "@/lib/api";
import { withLocale } from "@/lib/i18n/config";
import type { Post, Tag } from "@/types";

interface TagItem {
  name: string;
  href: string;
  count: number;
}

const MAX_TAGS = 12;
const POPULAR_LIMIT = 5;

function formatViews(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function normalizeTagSlug(slug: string): string {
  return slug.replace(/^\/+/, "").trim();
}

interface TrendingToolsPanelProps {
  initialPopularPosts?: Post[];
}

export function TrendingToolsPanel({
  initialPopularPosts,
}: TrendingToolsPanelProps = {}) {
  const locale = useLocale();
  const dictionary = useDictionary();
  const { settings } = useSiteSettings();
  const [tagList, setTagList] = useState<TagItem[]>([]);
  const hasInitialPopular =
    Array.isArray(initialPopularPosts) && initialPopularPosts.length > 0;
  const [popularPosts, setPopularPosts] = useState<Post[]>(() =>
    hasInitialPopular
      ? initialPopularPosts.filter((p) => (p.viewCount ?? 0) > 0)
      : [],
  );
  const [isLoadingTags, setIsLoadingTags] = useState(true);
  const [isLoadingPopular, setIsLoadingPopular] = useState(!hasInitialPopular);
  const lastInitialPopularRef = useRef(initialPopularPosts);
  const lastPopularLocaleRef = useRef(locale);

  /* ── fetch tags ── */
  useEffect(() => {
    let alive = true;

    const fallback: TagItem[] = settings.content.trendingTools.map((t, i) => ({
      name: t.name,
      href: t.href,
      count: settings.content.trendingTools.length - i,
    }));

    (async () => {
      try {
        const res = await apiClient.get<{ data?: Tag[] } | Tag[]>(
          "/api/v1/tags",
        );
        const tags = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
            ? res.data
            : [];

        if (!alive) return;

        const sorted = tags
          .map((t) => {
            const cleanSlug = normalizeTagSlug(t.slug || "");
            return {
              name: t.name,
              href: cleanSlug
                ? `/tag/${cleanSlug}`
                : `/search?q=${encodeURIComponent(t.name)}`,
              count: t._count?.posts ?? 0,
            };
          })
          .filter((t) => t.count > 0)
          .sort((a, b) => b.count - a.count)
          .slice(0, MAX_TAGS);

        setTagList(sorted.length > 0 ? sorted : fallback);
      } catch {
        if (alive) setTagList(fallback);
      } finally {
        if (alive) setIsLoadingTags(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [settings.content.trendingTools]);

  /* ── fetch popular posts (preserves SSR initialPopularPosts) ── */
  useEffect(() => {
    const initialChanged =
      initialPopularPosts !== lastInitialPopularRef.current;
    const localeChanged = locale !== lastPopularLocaleRef.current;
    lastInitialPopularRef.current = initialPopularPosts;
    lastPopularLocaleRef.current = locale;

    if (initialChanged && Array.isArray(initialPopularPosts)) {
      setPopularPosts(
        initialPopularPosts.filter((p) => (p.viewCount ?? 0) > 0),
      );
      setIsLoadingPopular(false);
      if (initialPopularPosts.length > 0 || !localeChanged) {
        return;
      }
    }

    if (
      !localeChanged &&
      Array.isArray(initialPopularPosts) &&
      initialPopularPosts.length > 0
    ) {
      setIsLoadingPopular(false);
      return;
    }

    let alive = true;

    (async () => {
      try {
        const res = await apiClient.get<{ data?: Post[] } | Post[]>(
          `/api/v1/posts/published?limit=${POPULAR_LIMIT}&sortBy=viewCount&sortOrder=desc&locale=${locale}`,
        );
        const posts = Array.isArray(res)
          ? res
          : Array.isArray((res as { data?: Post[] })?.data)
            ? (res as { data: Post[] }).data
            : [];

        if (!alive) return;
        setPopularPosts(posts.filter((p) => (p.viewCount ?? 0) > 0));
      } catch {
        /* silent — section simply omitted */
      } finally {
        if (alive) setIsLoadingPopular(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [initialPopularPosts, locale]);

  return (
    <aside
      aria-label={
        locale === "vi" ? "Mục lục phụ trang chủ" : "Homepage sidebar"
      }
      className="w-full shrink-0 lg:w-[280px]"
    >
      <div className="space-y-8 lg:sticky lg:top-24">
        {/* ── Most Read (SSR-backed) ── */}
        {isLoadingPopular ? (
          <section aria-busy="true">
            <Skeleton className="mb-3 h-4 w-28 rounded" />
            <div className="divide-y divide-border border-t border-border">
              {Array.from({ length: POPULAR_LIMIT }, (_, i) => (
                <div key={i} className="flex items-start gap-3 py-3.5">
                  <Skeleton className="h-4 w-5 shrink-0 rounded" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-full rounded" />
                    <Skeleton className="h-3 w-24 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : popularPosts.length > 0 ? (
          <section>
            <h2 className="border-b border-border pb-3 text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
              {dictionary.blog.popularMostRead}
            </h2>
            <ol className="divide-y divide-border">
              {popularPosts.map((post, idx) => {
                const formattedDate = new Date(
                  post.updatedAt || post.publishedAt || post.createdAt,
                ).toLocaleDateString(locale === "en" ? "en-US" : "vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  timeZone: "Asia/Ho_Chi_Minh",
                });

                return (
                  <li key={post.id}>
                    <Link
                      href={withLocale(`/${post.slug}`, locale)}
                      className="group flex items-start gap-3 rounded py-3.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 w-5 shrink-0 font-mono text-xs font-medium text-text-faint tabular-nums"
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-medium leading-snug text-text transition-colors duration-150 group-hover:text-accent group-hover:underline group-hover:underline-offset-4">
                          {post.title}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-text-faint tabular-nums">
                          <span>
                            {formatViews(post.viewCount)}{" "}
                            {locale === "vi" ? "lượt xem" : "views"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formattedDate}</span>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ) : null}

        {popularPosts.length > 0 || isLoadingPopular ? (
          <Divider className="lg:hidden" />
        ) : null}

        {/* ── Trending Topics / Tags (static, quiet, no infinite animation) ── */}
        <section>
          <h2 className="border-b border-border pb-3 text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            {dictionary.blog.trendingTools}
          </h2>

          {isLoadingTags ? (
            <div className="mt-4 flex flex-wrap gap-2" aria-busy="true">
              {Array.from({ length: 8 }, (_, i) => (
                <Skeleton
                  key={i}
                  className="h-9 rounded"
                  style={{ width: 64 + (i % 3) * 20 }}
                />
              ))}
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {tagList.map((tag) => (
                <Link
                  key={tag.name}
                  href={withLocale(tag.href, locale)}
                  className="inline-flex min-h-[36px] items-center rounded border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-text-muted transition-colors duration-150 hover:border-border-strong hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  {tag.name}
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}
