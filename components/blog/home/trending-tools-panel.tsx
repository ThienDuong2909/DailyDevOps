"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { SectionHeading } from "@/components/shared/section-heading";
import { Skeleton } from "@/components/shared/skeleton";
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
const BAR_SHAPES = ["line", "under3", "under"];
const POPULAR_GRID = "grid grid-cols-1 gap-x-14 gap-y-7 md:grid-cols-2";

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

  const topViews = Math.max(1, ...popularPosts.map((p) => p.viewCount ?? 0));

  return (
    <aside
      aria-label={
        locale === "vi" ? "Mục lục phụ trang chủ" : "Homepage sidebar"
      }
      className="flex w-full flex-col gap-20 md:gap-24"
    >
      {/* ── Most Read (SSR-backed) ── */}
      {isLoadingPopular ? (
        <section aria-busy="true" className="space-y-8">
          <Skeleton className="h-7 w-48" />
          <div className={POPULAR_GRID}>
            {Array.from({ length: POPULAR_LIMIT }, (_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>
        </section>
      ) : popularPosts.length > 0 ? (
        <section className="space-y-8">
          <SectionHeading title={dictionary.blog.popularMostRead} />
          <ol className={POPULAR_GRID}>
            {popularPosts.map((post, idx) => (
              <li key={post.id}>
                <Link
                  href={withLocale(`/${post.slug}`, locale)}
                  className="group flex items-baseline gap-4"
                >
                  <span
                    aria-hidden="true"
                    className="w-6 shrink-0 text-2xl font-bold text-text-faint tabular-nums"
                  >
                    {idx + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="ui-link-title text-lg font-semibold leading-relaxed text-text">
                      {post.title}
                    </span>
                    <span className="mt-1 block text-sm text-text-muted tabular-nums">
                      {formatViews(post.viewCount)}{" "}
                      {locale === "vi" ? "lượt xem" : "views"}
                      {`, ${new Date(
                        post.updatedAt || post.publishedAt || post.createdAt,
                      ).toLocaleDateString(
                        locale === "en" ? "en-US" : "vi-VN",
                        {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          timeZone: "Asia/Ho_Chi_Minh",
                        },
                      )}`}
                    </span>
                    {/* Vệt dài theo số lượt xem */}
                    <span
                      aria-hidden="true"
                      className="brush-line mt-1.5 h-3.5"
                      style={
                        {
                          "--ink": "var(--brush-wash)",
                          "--shape": `var(--stroke-${BAR_SHAPES[idx % BAR_SHAPES.length]})`,
                          width: `${Math.max(8, (post.viewCount / topViews) * 100)}%`,
                        } as React.CSSProperties
                      }
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* ── Trending Topics / Tags ── */}
      <section className="space-y-6">
        <SectionHeading title={dictionary.blog.trendingTools} />
        <div
          className="flex flex-wrap gap-x-9 gap-y-1.5"
          aria-busy={isLoadingTags || undefined}
        >
          {isLoadingTags
            ? Array.from({ length: MAX_TAGS }, (_, i) => (
                <Skeleton
                  key={i}
                  className="my-2 h-7"
                  style={{ width: 56 + (i % 4) * 18 }}
                />
              ))
            : tagList.map((tag) => (
                <Link
                  key={tag.name}
                  href={withLocale(tag.href, locale)}
                  className="brush-tag"
                >
                  {tag.name}
                </Link>
              ))}
        </div>
      </section>
    </aside>
  );
}
