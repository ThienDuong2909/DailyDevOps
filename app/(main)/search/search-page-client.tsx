"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { PostCard } from "@/components/blog/post-card";
import { useLocale } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import { withLocale } from "@/lib/i18n/config";
import {
  getSearchEngine,
  loadSearchIndex,
  type SearchCategoryItem,
  type SearchPostItem,
  type SearchTagItem,
} from "@/lib/search/search-engine";
import { trackSearch } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { Post } from "@/types";

const POSTS_PER_PAGE = 12;

type SortMode = "relevance" | "latest" | "oldest";

function searchItemToPost(item: SearchPostItem): Post {
  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    excerpt: item.excerpt,
    featuredImage: item.featuredImage || undefined,
    category: item.category
      ? {
          id: item.category.slug,
          name: item.category.name,
          slug: item.category.slug,
          color: item.category.color || "#1d4ed8",
        }
      : undefined,
    tags: (item.tags || []).map((t) => ({ id: t, name: t, slug: t })),
    publishedAt: item.publishedAt || undefined,
    author: {
      id: "devops-daily",
      firstName: "DevOps",
      lastName: "Daily",
    },
    viewCount: 0,
    readingTime: 5,
    status: "PUBLISHED" as const,
    content: "",
  } as unknown as Post;
}

function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();

  // Query params
  const qParam = searchParams.get("q")?.trim() || "";
  const categoryParam = searchParams.get("category")?.trim() || "";
  const tagParam = searchParams.get("tag")?.trim() || "";
  const sortParam = (searchParams.get("sort")?.trim() ||
    (qParam ? "relevance" : "latest")) as SortMode;
  const pageParam = Math.max(
    1,
    parseInt(searchParams.get("page") || "1", 10) || 1,
  );

  // Local state
  const [inputValue, setInputValue] = useState(qParam);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Micro-index loaded data
  const [allPosts, setAllPosts] = useState<SearchPostItem[]>([]);
  const [allCategories, setAllCategories] = useState<SearchCategoryItem[]>([]);
  const [allTags, setAllTags] = useState<SearchTagItem[]>([]);

  // Translations
  const isEn = locale === "en";
  const text = isEn
    ? {
        eyebrow: "Search",
        heading: "Search articles",
        subtitle:
          "Find guides, production notes, architectures, and tooling walkthroughs.",
        inputLabel: "Search articles by keyword",
        placeholder: "Search Kubernetes, Docker, CI/CD, Ansible...",
        searchBtn: "Search",
        clearSearch: "Clear search keyword",
        filtersTitle: "Filters",
        resetFilters: "Reset filters",
        allCategories: "All categories",
        categories: "Categories",
        popularTags: "Tags",
        sortBy: "Sort by",
        sortRelevance: "Relevance",
        sortLatest: "Newest",
        sortOldest: "Oldest",
        resultsHeading: "Search results",
        resultsFound: (n: number, q: string) =>
          q
            ? `${n} result${n === 1 ? "" : "s"} for "${q}"`
            : `${n} article${n === 1 ? "" : "s"} available`,
        loadingIndex: "Loading search index...",
        errorStatus: "Could not load search index.",
        errorTitle: "Unable to load search data",
        errorDesc:
          "The search index could not be fetched right now. Check your connection and try again.",
        retry: "Retry",
        browseCategories: "Browse all articles",
        noResultsTitle: "No articles found",
        noResultsDesc:
          "Try another keyword, check spelling, or clear active filters.",
        quickTopicsLabel: "Topics:",
        suggestedTopicsTitle: "Try searching by topic",
        clearTag: "Remove tag",
        clearCategory: "Remove category",
        pageProgress: (page: number, total: number) => `Page ${page}/${total}`,
        paginationLabel: "Search results pagination",
        prev: "Previous",
        next: "Next",
      }
    : {
        eyebrow: "Tìm kiếm",
        heading: "Tìm kiếm bài viết",
        subtitle:
          "Tra cứu hướng dẫn thực chiến, kiến trúc hệ thống, CI/CD và xử lý sự cố production.",
        inputLabel: "Nhập từ khóa tìm kiếm bài viết",
        placeholder: "Tìm kiếm Docker, Kubernetes, CI/CD, Ansible...",
        searchBtn: "Tìm kiếm",
        clearSearch: "Xóa từ khóa tìm kiếm",
        filtersTitle: "Bộ lọc",
        resetFilters: "Đặt lại bộ lọc",
        allCategories: "Tất cả chuyên mục",
        categories: "Chuyên mục",
        popularTags: "Thẻ",
        sortBy: "Sắp xếp theo",
        sortRelevance: "Độ liên quan",
        sortLatest: "Mới nhất",
        sortOldest: "Cũ nhất",
        resultsHeading: "Kết quả tìm kiếm",
        resultsFound: (n: number, q: string) =>
          q ? `Tìm thấy ${n} bài viết cho "${q}"` : `Hiển thị ${n} bài viết`,
        loadingIndex: "Đang tải chỉ mục tìm kiếm...",
        errorStatus: "Không thể tải dữ liệu tìm kiếm.",
        errorTitle: "Không thể tải dữ liệu tìm kiếm",
        errorDesc:
          "Chỉ mục tìm kiếm hiện chưa phản hồi. Vui lòng kiểm tra kết nối và thử lại.",
        retry: "Thử lại",
        browseCategories: "Xem tất cả bài viết",
        noResultsTitle: "Không tìm thấy bài viết phù hợp",
        noResultsDesc:
          "Thử từ khóa ngắn hơn, bỏ dấu hoặc xóa bộ lọc đang áp dụng.",
        quickTopicsLabel: "Chủ đề:",
        suggestedTopicsTitle: "Thử tìm theo chủ đề hiện có",
        clearTag: "Bỏ chọn thẻ",
        clearCategory: "Bỏ chọn chuyên mục",
        pageProgress: (page: number, total: number) => `Trang ${page}/${total}`,
        paginationLabel: "Phân trang kết quả tìm kiếm",
        prev: "Trang trước",
        next: "Trang sau",
      };

  // Keep local input in sync when URL changes externally (e.g. Back/Forward)
  useEffect(() => {
    setInputValue(qParam);
  }, [qParam]);

  // Close mobile filters on Escape
  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileFiltersOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileFiltersOpen]);

  // Load search index on mount / locale change / retry
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setLoadError(false);

    loadSearchIndex(locale, {
      throwOnError: true,
      forceRefresh: retryTick > 0,
    })
      .then((engine) => {
        if (!isMounted) return;
        setAllPosts(engine.getAllPosts());
        setAllCategories(engine.getAllCategories());
        setAllTags(engine.getAllTags());
      })
      .catch(() => {
        if (!isMounted) return;
        setLoadError(true);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [locale, retryTick]);

  // Push URL changes
  const updateSearch = useCallback(
    (updates: {
      q?: string | null;
      category?: string | null;
      tag?: string | null;
      sort?: string | null;
      page?: number | null;
    }) => {
      const params = new URLSearchParams(searchParams.toString());

      if (updates.q !== undefined) {
        if (updates.q && updates.q.trim()) {
          params.set("q", updates.q.trim());
        } else {
          params.delete("q");
        }
      }

      if (updates.category !== undefined) {
        if (updates.category) {
          params.set("category", updates.category);
        } else {
          params.delete("category");
        }
      }

      if (updates.tag !== undefined) {
        if (updates.tag) {
          params.set("tag", updates.tag);
        } else {
          params.delete("tag");
        }
      }

      if (updates.sort !== undefined) {
        if (updates.sort) {
          params.set("sort", updates.sort);
        } else {
          params.delete("sort");
        }
      }

      if (updates.page !== undefined) {
        if (updates.page && updates.page > 1) {
          params.set("page", String(updates.page));
        } else {
          params.delete("page");
        }
      } else if (
        updates.q !== undefined ||
        updates.category !== undefined ||
        updates.tag !== undefined ||
        updates.sort !== undefined
      ) {
        params.delete("page");
      }

      const queryString = params.toString();
      const targetUrl = queryString
        ? `${withLocale("/search", locale)}?${queryString}`
        : withLocale("/search", locale);

      router.push(targetUrl, { scroll: false });
    },
    [locale, router, searchParams],
  );

  // Form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSearch({ q: inputValue });
  };

  // Real suggested topics derived strictly from categories & tags that have >= 1 post
  const suggestedTopics = useMemo(() => {
    const activeCatSlugs = new Set<string>();
    const activeTagNames = new Map<string, number>();

    for (const post of allPosts) {
      if (post.category?.slug) {
        activeCatSlugs.add(post.category.slug);
      }
      for (const t of post.tags || []) {
        const key = t.toLowerCase();
        activeTagNames.set(key, (activeTagNames.get(key) || 0) + 1);
      }
    }

    const seen = new Set<string>();
    const items: string[] = [];

    for (const cat of allCategories) {
      if (allPosts.length > 0 && !activeCatSlugs.has(cat.slug)) continue;
      const label = cat.name.trim();
      const key = label.toLowerCase();
      if (label && !seen.has(key)) {
        seen.add(key);
        items.push(label);
      }
      if (items.length >= 6) break;
    }

    const sortedActiveTags = [...allTags]
      .filter((tag) => (activeTagNames.get(tag.name.toLowerCase()) || 0) > 0)
      .sort(
        (a, b) =>
          (activeTagNames.get(b.name.toLowerCase()) || 0) -
          (activeTagNames.get(a.name.toLowerCase()) || 0),
      );

    for (const tag of sortedActiveTags) {
      if (items.length >= 8) break;
      const label = tag.name.trim();
      const key = label.toLowerCase();
      if (label && !seen.has(key)) {
        seen.add(key);
        items.push(label);
      }
    }

    return items;
  }, [allCategories, allPosts, allTags]);

  // Perform Smart In-Memory Search
  const matchedPosts = useMemo(() => {
    if (!qParam) {
      return allPosts;
    }
    const engine = getSearchEngine();
    if (!engine.isReady()) {
      return allPosts;
    }
    const res = engine.search(qParam, { limit: 1000 });
    return res.posts;
  }, [allPosts, qParam]);

  // Dynamic facet counts based on matchedPosts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const post of matchedPosts) {
      if (post.category?.slug) {
        counts[post.category.slug] = (counts[post.category.slug] || 0) + 1;
      }
    }
    return counts;
  }, [matchedPosts]);

  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const post of matchedPosts) {
      if (post.tags) {
        for (const t of post.tags) {
          counts[t.toLowerCase()] = (counts[t.toLowerCase()] || 0) + 1;
        }
      }
    }
    return counts;
  }, [matchedPosts]);

  // Filter & sort
  const filteredPosts = useMemo(() => {
    let result = matchedPosts;

    if (categoryParam) {
      result = result.filter((post) => post.category?.slug === categoryParam);
    }

    if (tagParam) {
      const targetTag = tagParam.toLowerCase();
      result = result.filter((post) =>
        post.tags?.some((t) => t.toLowerCase() === targetTag),
      );
    }

    if (sortParam === "latest") {
      result = [...result].sort((a, b) => {
        const timeA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
        const timeB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
        return timeB - timeA;
      });
    } else if (sortParam === "oldest") {
      result = [...result].sort((a, b) => {
        const timeA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
        const timeB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
        return timeA - timeB;
      });
    } else if (sortParam === "relevance" && !qParam) {
      result = [...result].sort((a, b) => {
        const timeA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
        const timeB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
        return timeB - timeA;
      });
    }

    return result;
  }, [categoryParam, matchedPosts, qParam, sortParam, tagParam]);

  // Track search analytics once loaded without error
  useEffect(() => {
    if (qParam && !isLoading && !loadError) {
      trackSearch(qParam, filteredPosts.length);
    }
  }, [filteredPosts.length, isLoading, loadError, qParam]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredPosts.length / POSTS_PER_PAGE),
  );
  const currentPage = Math.min(pageParam, totalPages);
  const paginatedPosts = useMemo(() => {
    const start = (currentPage - 1) * POSTS_PER_PAGE;
    return filteredPosts.slice(start, start + POSTS_PER_PAGE);
  }, [currentPage, filteredPosts]);

  const hasActiveFilters = Boolean(
    categoryParam ||
    tagParam ||
    (sortParam !== "relevance" && sortParam !== "latest"),
  );

  return (
    <div className="flex w-full flex-col gap-8 pb-8 md:gap-10">
      {/* ── Quiet Search Header ── */}
      <header className="space-y-5 border-b border-border pb-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            {text.eyebrow}
          </p>
          <h1 className="text-[clamp(1.875rem,4vw,2.5rem)] font-bold leading-[1.18] tracking-[-0.015em] text-text">
            {text.heading}
          </h1>
          <p className="max-w-[62ch] text-sm leading-relaxed text-text-muted sm:text-base">
            {text.subtitle}
          </p>
        </div>

        {/* Search Input Form */}
        <form
          role="search"
          onSubmit={handleSubmit}
          className="flex w-full max-w-2xl flex-col gap-2.5 sm:flex-row sm:items-center"
        >
          <div className="relative flex flex-1 items-center">
            <label htmlFor="site-search-input" className="sr-only">
              {text.inputLabel}
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 size-4 text-text-faint"
              aria-hidden="true"
            />
            <input
              id="site-search-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={text.placeholder}
              className="min-h-[44px] w-full rounded-md border border-border-strong bg-surface py-2.5 pl-10 pr-10 text-sm text-text placeholder:text-text-faint transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 sm:text-base"
            />
            {inputValue ? (
              <button
                type="button"
                aria-label={text.clearSearch}
                onClick={() => {
                  setInputValue("");
                  updateSearch({ q: "" });
                }}
                className="absolute right-1.5 inline-flex size-8 items-center justify-center rounded-sm text-text-muted transition-colors duration-150 hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <Button
            type="submit"
            variant="default"
            size="default"
            className="min-h-[44px] shrink-0 px-6"
          >
            {text.searchBtn}
          </Button>
        </form>

        {/* Quick Topic Shortcuts (shown on initial /search landing only; derived from active categories/tags with fixed min-height to prevent CLS) */}
        {!qParam ? (
          <div className="flex min-h-[32px] flex-wrap items-center gap-x-2 gap-y-2 text-xs text-text-muted">
            {isLoading ? (
              <>
                <span className="font-medium text-text-faint">
                  {text.quickTopicsLabel}
                </span>
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className="inline-block h-8 animate-pulse rounded-sm bg-surface-muted"
                    style={{ width: 64 + (i % 3) * 16 }}
                    aria-hidden="true"
                  />
                ))}
              </>
            ) : !loadError && suggestedTopics.length > 0 ? (
              <>
                <span className="font-medium text-text-faint">
                  {text.quickTopicsLabel}
                </span>
                {suggestedTopics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setInputValue(topic);
                      updateSearch({ q: topic });
                    }}
                    className="inline-flex min-h-[32px] items-center rounded-sm border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-muted transition-colors duration-150 hover:border-border-strong hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {topic}
                  </button>
                ))}
              </>
            ) : null}
          </div>
        ) : null}
      </header>

      {/* ── Status Line, Active Chips & Mobile Filter Toggle ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <p
            role="status"
            aria-live="polite"
            className="text-sm font-medium text-text-muted tabular-nums"
          >
            {isLoading
              ? text.loadingIndex
              : loadError
                ? text.errorStatus
                : text.resultsFound(filteredPosts.length, qParam)}
          </p>

          {/* Active Category Chip */}
          {categoryParam ? (
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-accent/30 bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
              <span>
                {allCategories.find((c) => c.slug === categoryParam)?.name ||
                  categoryParam}
              </span>
              <button
                type="button"
                onClick={() => updateSearch({ category: null })}
                className="inline-flex size-4 items-center justify-center rounded-sm hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label={text.clearCategory}
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </span>
          ) : null}

          {/* Active Tag Chip */}
          {tagParam ? (
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-border-strong bg-surface-muted px-2.5 py-1 text-xs font-medium text-text">
              <span>#{tagParam}</span>
              <button
                type="button"
                onClick={() => updateSearch({ tag: null })}
                className="inline-flex size-4 items-center justify-center rounded-sm hover:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label={text.clearTag}
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </span>
          ) : null}

          {/* Reset Filters */}
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() =>
                updateSearch({
                  category: null,
                  tag: null,
                  sort: qParam ? "relevance" : "latest",
                })
              }
              className="inline-flex min-h-[32px] items-center gap-1 rounded-sm px-2 text-xs font-medium text-text-muted transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              {text.resetFilters}
            </button>
          ) : null}
        </div>

        {/* Mobile Filter Drawer Toggle */}
        <button
          type="button"
          aria-expanded={mobileFiltersOpen}
          aria-controls="search-filters-panel"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border-strong bg-surface px-3.5 text-xs font-medium text-text transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:hidden"
        >
          <SlidersHorizontal className="size-3.5" aria-hidden="true" />
          <span>{text.filtersTitle}</span>
          {hasActiveFilters ? (
            <span
              className="size-1.5 rounded-full bg-accent"
              aria-hidden="true"
            />
          ) : null}
        </button>
      </div>

      {/* ── Main 2-Column Layout (Filters + Editorial Results) ── */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10">
        {/* ── Filter Sidebar ── */}
        <aside
          id="search-filters-panel"
          aria-label={text.filtersTitle}
          className={cn(
            "flex-col gap-6 lg:flex",
            mobileFiltersOpen ? "flex" : "hidden",
          )}
        >
          <div className="space-y-6 rounded-md border border-border bg-surface p-5 lg:sticky lg:top-24">
            {/* Sort */}
            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
                {text.sortBy}
              </h2>
              <div className="flex flex-col gap-1">
                {[
                  {
                    mode: "relevance" as const,
                    label: text.sortRelevance,
                    show: Boolean(qParam),
                  },
                  {
                    mode: "latest" as const,
                    label: text.sortLatest,
                    show: true,
                  },
                  {
                    mode: "oldest" as const,
                    label: text.sortOldest,
                    show: true,
                  },
                ]
                  .filter((item) => item.show)
                  .map((item) => {
                    const isSelected = sortParam === item.mode;
                    return (
                      <button
                        key={item.mode}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => updateSearch({ sort: item.mode })}
                        className={cn(
                          "flex min-h-[38px] items-center justify-between rounded-sm px-2.5 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                          isSelected
                            ? "bg-accent-soft font-semibold text-accent"
                            : "font-medium text-text-muted hover:bg-surface-muted hover:text-text",
                        )}
                      >
                        <span>{item.label}</span>
                        {isSelected ? (
                          <Check
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    );
                  })}
              </div>
            </div>

            <hr className="border-border" />

            {/* Categories */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
                  {text.categories}
                </h2>
                {categoryParam ? (
                  <button
                    type="button"
                    onClick={() => updateSearch({ category: null })}
                    className="rounded text-xs font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {text.resetFilters}
                  </button>
                ) : null}
              </div>
              <div className="flex max-h-64 flex-col gap-1 overflow-y-auto pr-0.5">
                <button
                  type="button"
                  aria-pressed={!categoryParam}
                  onClick={() => updateSearch({ category: null })}
                  className={cn(
                    "flex min-h-[38px] items-center justify-between rounded-sm px-2.5 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    !categoryParam
                      ? "bg-accent-soft font-semibold text-accent"
                      : "font-medium text-text-muted hover:bg-surface-muted hover:text-text",
                  )}
                >
                  <span>{text.allCategories}</span>
                  <span className="text-xs text-text-faint tabular-nums">
                    {matchedPosts.length}
                  </span>
                </button>
                {allCategories.map((category) => {
                  const isSelected = categoryParam === category.slug;
                  const count = categoryCounts[category.slug] || 0;
                  return (
                    <button
                      key={category.slug}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        updateSearch({
                          category: isSelected ? null : category.slug,
                        })
                      }
                      className={cn(
                        "flex min-h-[38px] items-center justify-between rounded-sm px-2.5 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                        isSelected
                          ? "bg-accent-soft font-semibold text-accent"
                          : count === 0
                            ? "text-text-faint hover:bg-surface-muted hover:text-text-muted"
                            : "font-medium text-text-muted hover:bg-surface-muted hover:text-text",
                      )}
                    >
                      <span className="truncate pr-2">{category.name}</span>
                      <span className="text-xs text-text-faint tabular-nums">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {allTags.length > 0 ? (
              <>
                <hr className="border-border" />

                {/* Tags */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
                      {text.popularTags}
                    </h2>
                    {tagParam ? (
                      <button
                        type="button"
                        onClick={() => updateSearch({ tag: null })}
                        className="rounded text-xs font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {text.resetFilters}
                      </button>
                    ) : null}
                  </div>
                  <div className="flex max-h-56 flex-wrap gap-1.5 overflow-y-auto pr-0.5">
                    {allTags.slice(0, 20).map((tag) => {
                      const isSelected =
                        tagParam.toLowerCase() === tag.name.toLowerCase();
                      const count = tagCounts[tag.name.toLowerCase()] || 0;
                      return (
                        <button
                          key={tag.slug || tag.name}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() =>
                            updateSearch({ tag: isSelected ? null : tag.name })
                          }
                          className={cn(
                            "inline-flex min-h-[32px] items-center gap-1 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                            isSelected
                              ? "border-accent bg-accent-soft font-semibold text-accent"
                              : count === 0
                                ? "border-border bg-surface-muted text-text-faint hover:text-text-muted"
                                : "border-border bg-surface text-text-muted hover:border-border-strong hover:text-text",
                          )}
                        >
                          <span>#{tag.name}</span>
                          {count > 0 ? (
                            <span className="text-[11px] text-text-faint tabular-nums">
                              {count}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </aside>

        {/* ── Results Section (NOT <main> — MainLayout already provides <main id="main-content">) ── */}
        <section
          aria-labelledby="search-results-heading"
          className="flex min-w-0 flex-col gap-6"
        >
          <h2 id="search-results-heading" className="sr-only">
            {text.resultsHeading}
          </h2>

          {isLoading ? (
            <div className="divide-y divide-border" aria-busy="true">
              {Array.from({ length: 5 }).map((_, i) => (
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
          ) : loadError ? (
            <div
              role="alert"
              className="rounded-md border border-border bg-surface px-6 py-10 text-center"
            >
              <AlertCircle
                className="mx-auto size-6 text-danger"
                aria-hidden="true"
              />
              <h3 className="mt-3 text-base font-semibold text-text">
                {text.errorTitle}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-text-muted">
                {text.errorDesc}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="default"
                  size="default"
                  onClick={() => setRetryTick((n) => n + 1)}
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  {text.retry}
                </Button>
                <Link
                  href={withLocale("/category", locale)}
                  className="inline-flex min-h-[40px] items-center rounded-sm border border-border-strong bg-surface px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {text.browseCategories}
                </Link>
              </div>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="rounded-md border border-border bg-surface px-6 py-12 text-center">
              <h3 className="text-lg font-semibold text-text">
                {text.noResultsTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-text-muted">
                {text.noResultsDesc}
              </p>

              {hasActiveFilters ? (
                <div className="mt-5">
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    onClick={() =>
                      updateSearch({
                        category: null,
                        tag: null,
                        sort: qParam ? "relevance" : "latest",
                      })
                    }
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    {text.resetFilters}
                  </Button>
                </div>
              ) : null}

              {suggestedTopics.length > 0 ? (
                <div className="mt-6 flex flex-col items-center gap-3 border-t border-border pt-6">
                  <span className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
                    {text.suggestedTopicsTitle}
                  </span>
                  <div className="flex max-w-lg flex-wrap justify-center gap-2">
                    {suggestedTopics.map((topic) => (
                      <button
                        key={`empty-${topic}`}
                        type="button"
                        onClick={() => {
                          setInputValue(topic);
                          updateSearch({
                            q: topic,
                            category: null,
                            tag: null,
                          });
                        }}
                        className="inline-flex min-h-[36px] items-center rounded-sm border border-border-strong bg-surface px-3 py-1 text-xs font-medium text-text transition-colors duration-150 hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <div className="divide-y divide-border">
                {paginatedPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={searchItemToPost(post)}
                    variant="row"
                    highlightQuery={qParam}
                  />
                ))}
              </div>

              {totalPages > 1 ? (
                <nav
                  aria-label={text.paginationLabel}
                  className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between"
                >
                  <p className="text-sm text-text-muted tabular-nums">
                    {text.pageProgress(currentPage, totalPages)}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateSearch({ page: currentPage - 1 })}
                      disabled={currentPage <= 1}
                      className="inline-flex min-h-[40px] items-center rounded-sm border border-border-strong bg-surface px-3.5 text-sm font-medium text-text transition-colors duration-150 hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-45"
                    >
                      {text.prev}
                    </button>

                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const p = idx + 1;
                      if (
                        p === 1 ||
                        p === totalPages ||
                        Math.abs(p - currentPage) <= 1
                      ) {
                        const isActive = p === currentPage;
                        return (
                          <button
                            key={p}
                            type="button"
                            aria-current={isActive ? "page" : undefined}
                            onClick={() => updateSearch({ page: p })}
                            className={cn(
                              "inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-sm border px-3 text-sm font-medium tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                              isActive
                                ? "border-accent bg-accent text-white"
                                : "border-border-strong bg-surface text-text hover:border-accent hover:text-accent",
                            )}
                          >
                            {p}
                          </button>
                        );
                      }
                      if (
                        (p === 2 && currentPage > 3) ||
                        (p === totalPages - 1 && currentPage < totalPages - 2)
                      ) {
                        return (
                          <span
                            key={`gap-${p}`}
                            className="inline-flex min-h-[40px] items-center px-1.5 text-sm text-text-faint"
                            aria-hidden="true"
                          >
                            …
                          </span>
                        );
                      }
                      return null;
                    })}

                    <button
                      type="button"
                      onClick={() => updateSearch({ page: currentPage + 1 })}
                      disabled={currentPage >= totalPages}
                      className="inline-flex min-h-[40px] items-center rounded-sm border border-border-strong bg-surface px-3.5 text-sm font-medium text-text transition-colors duration-150 hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-45"
                    >
                      {text.next}
                    </button>
                  </div>
                </nav>
              ) : null}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export function SearchPageClient() {
  return (
    <Suspense
      fallback={
        <div className="flex w-full flex-col gap-8 pb-8">
          <div className="space-y-4 border-b border-border pb-8">
            <div className="h-3.5 w-20 animate-pulse rounded-sm bg-surface-muted" />
            <div className="h-9 w-56 animate-pulse rounded-sm bg-surface-muted" />
            <div className="h-11 max-w-2xl animate-pulse rounded-md bg-surface-muted" />
          </div>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[248px_minmax(0,1fr)]">
            <div className="h-80 animate-pulse rounded-md bg-surface-muted" />
            <div className="divide-y divide-border">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-2.5 py-6 first:pt-2">
                  <div className="h-3.5 w-20 animate-pulse rounded-sm bg-surface-muted" />
                  <div className="h-5 w-4/5 animate-pulse rounded-sm bg-surface-muted" />
                  <div className="h-4 w-full animate-pulse rounded-sm bg-surface-muted" />
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
