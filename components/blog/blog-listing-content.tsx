"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ChevronRight, RotateCcw, Search, X } from "lucide-react";
import { PostCard } from "@/components/blog/post-card";
import { NewsletterSignupForm } from "@/components/blog/newsletter-signup-form";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { Skeleton } from "@/components/shared/skeleton";
import { Button } from "@/components/ui/button";
import { authStore } from "@/stores/auth-store";
import { apiClient } from "@/lib/api";
import { withLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import type { Category, Post, Tag } from "@/types";

/* ── constants ── */
const POSTS_PER_PAGE = 12;
const POPULAR_LIMIT = 5;
const MAX_TAGS = 14;

type ApiListPayload<T> = { data?: T[] } | T[];

type SortOption = "latest" | "popular" | "oldest";

interface SortConfig {
  label: string;
  sortBy: string;
  sortOrder: string;
}

function emptyPostList() {
  return { posts: [], total: 0, totalPages: 1 };
}

function parseNestedPostList(
  nested: unknown,
  meta?: { total?: number; totalPages?: number },
) {
  if (Array.isArray(nested)) {
    return {
      posts: nested as Post[],
      total: meta?.total ?? nested.length,
      totalPages: meta?.totalPages ?? 1,
    };
  }

  if (!nested || typeof nested !== "object" || !("data" in nested)) {
    return null;
  }

  const inner = nested as {
    data?: Post[];
    meta?: { total?: number; totalPages?: number };
  };

  return {
    posts: Array.isArray(inner.data) ? inner.data : [],
    total: inner.meta?.total ?? 0,
    totalPages: inner.meta?.totalPages ?? 1,
  };
}

/* ── helpers ── */
function extractPosts(payload: unknown): {
  posts: Post[];
  total: number;
  totalPages: number;
} {
  if (Array.isArray(payload)) {
    return { posts: payload, total: payload.length, totalPages: 1 };
  }

  if (!payload || typeof payload !== "object" || !("data" in payload)) {
    return emptyPostList();
  }

  const response = payload as {
    data?: unknown;
    meta?: { total?: number; totalPages?: number };
  };

  return parseNestedPostList(response.data, response.meta) ?? emptyPostList();
}

function resolveListData<T>(payload: ApiListPayload<T>): T[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  return Array.isArray(payload?.data) ? payload.data : [];
}

function normalizeTagSlug(slug: string): string {
  return slug.replace(/^\/+/, "");
}

function formatDate(value: string | undefined, locale: string): string {
  if (!value) {
    return locale === "en" ? "Recently" : "Gần đây";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return locale === "en" ? "Recently" : "Gần đây";
  }

  return parsed.toLocaleDateString(locale === "en" ? "en-US" : "vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

function getSkeletonRowCount() {
  return Math.min(POSTS_PER_PAGE, 6);
}

export interface BlogListingContentProps {
  initialCategorySlug?: string;
  initialLocale?: string;
  initialPosts?: Post[];
  initialTotalPosts?: number;
  initialTotalPages?: number;
  initialCategories?: Category[];
  initialPopularPosts?: Post[];
  initialTags?: Tag[];
  initialPage?: number;
  initialSort?: SortOption;
}

/* ── component ── */
export function BlogListingContent({
  initialCategorySlug,
  initialLocale,
  initialPosts,
  initialTotalPosts,
  initialTotalPages,
  initialCategories,
  initialPopularPosts,
  initialTags,
  initialPage = 1,
  initialSort = "latest",
}: BlogListingContentProps = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAuthenticated = authStore((s) => s.isAuthenticated);
  const locale = useLocale();
  const dictionary = useDictionary();
  const isEn = locale === "en";

  /* ── derived from URL ── */
  const parsedPage = Number(searchParams.get("page") || "1");
  const currentPage =
    Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;
  const currentCategory =
    initialCategorySlug || searchParams.get("category") || "all";
  const rawSort = searchParams.get("sort");
  const currentSort: SortOption =
    rawSort === "popular" || rawSort === "oldest" ? rawSort : "latest";
  const currentSearch = searchParams.get("q") || "";

  const resolvedInitialCategory = initialCategorySlug || "all";
  const matchesSsrPosts =
    initialPosts !== undefined &&
    (!initialLocale || initialLocale === locale) &&
    currentCategory === resolvedInitialCategory &&
    currentPage === initialPage &&
    currentSort === initialSort &&
    currentSearch === "";

  /* ── state ── */
  const [posts, setPosts] = useState<Post[]>(() => initialPosts ?? []);
  const [totalPosts, setTotalPosts] = useState(
    () => initialTotalPosts ?? initialPosts?.length ?? 0,
  );
  const [totalPages, setTotalPages] = useState(() => initialTotalPages ?? 1);
  const [isLoading, setIsLoading] = useState(() => !matchesSsrPosts);
  const [loadError, setLoadError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  const [categories, setCategories] = useState<Category[]>(
    () => initialCategories ?? [],
  );
  const [isLoadingCategories, setIsLoadingCategories] = useState(
    () => initialCategories === undefined,
  );
  const [popularPosts, setPopularPosts] = useState<Post[]>(
    () => initialPopularPosts ?? [],
  );
  const [isLoadingPopular, setIsLoadingPopular] = useState(
    () => initialPopularPosts === undefined,
  );
  const [tagCloud, setTagCloud] = useState<Tag[]>(() => initialTags ?? []);
  const [isLoadingTags, setIsLoadingTags] = useState(
    () => initialTags === undefined,
  );

  const [searchInput, setSearchInput] = useState(currentSearch);

  const sortOptions = useMemo<Record<SortOption, SortConfig>>(
    () => ({
      latest: {
        label: dictionary.blog.sortLatest,
        sortBy: "publishedAt",
        sortOrder: "desc",
      },
      popular: {
        label: dictionary.blog.sortPopular,
        sortBy: "viewCount",
        sortOrder: "desc",
      },
      oldest: {
        label: dictionary.blog.sortOldest,
        sortBy: "publishedAt",
        sortOrder: "asc",
      },
    }),
    [
      dictionary.blog.sortLatest,
      dictionary.blog.sortOldest,
      dictionary.blog.sortPopular,
    ],
  );

  const activeCategory = useMemo(
    () =>
      currentCategory !== "all"
        ? (categories.find((cat) => cat.slug === currentCategory) ?? null)
        : null,
    [categories, currentCategory],
  );

  const baseListingPath =
    currentCategory && currentCategory !== "all"
      ? `/category/${encodeURIComponent(currentCategory)}`
      : "/category";

  /* ── URL update helper ── */
  const updateUrl = useCallback(
    (params: Record<string, string>) => {
      const url = new URLSearchParams(searchParams.toString());
      url.delete("category");
      Object.entries(params).forEach(([key, value]) => {
        if (
          !value ||
          value === "all" ||
          value === "latest" ||
          (key === "page" && value === "1")
        ) {
          url.delete(key);
        } else {
          url.set(key, value);
        }
      });
      const qs = url.toString();
      const targetPath = withLocale(baseListingPath, locale);
      router.push(qs ? `${targetPath}?${qs}` : targetPath, { scroll: false });
    },
    [baseListingPath, locale, router, searchParams],
  );

  const buildPageHref = useCallback(
    (targetPage: number) => {
      const url = new URLSearchParams(searchParams.toString());
      url.delete("category");
      if (targetPage <= 1) {
        url.delete("page");
      } else {
        url.set("page", String(targetPage));
      }
      const qs = url.toString();
      const targetPath = withLocale(baseListingPath, locale);
      return qs ? `${targetPath}?${qs}` : targetPath;
    },
    [baseListingPath, locale, searchParams],
  );

  useEffect(() => {
    setSearchInput(currentSearch);
  }, [currentSearch]);

  /* ── fetch posts ── */
  useEffect(() => {
    if (matchesSsrPosts && retryTick === 0 && initialPosts !== undefined) {
      setPosts(initialPosts);
      setTotalPosts(initialTotalPosts ?? initialPosts.length);
      setTotalPages(initialTotalPages ?? 1);
      setLoadError(false);
      setIsLoading(false);
      return;
    }

    let alive = true;

    const fetchPosts = async () => {
      setIsLoading(true);
      setLoadError(false);

      try {
        const sortConfig = sortOptions[currentSort] || sortOptions.latest;
        let url = `/api/v1/posts/published?limit=${POSTS_PER_PAGE}&page=${currentPage}&sortBy=${sortConfig.sortBy}&sortOrder=${sortConfig.sortOrder}&locale=${locale}`;

        if (currentCategory && currentCategory !== "all") {
          url += `&categorySlug=${encodeURIComponent(currentCategory)}`;
        }

        if (currentSearch) {
          url += `&search=${encodeURIComponent(currentSearch)}`;
        }

        const res = await apiClient.get<unknown>(url);
        const {
          posts: fetchedPosts,
          total,
          totalPages: pages,
        } = extractPosts(res);

        if (!alive) return;

        setPosts(fetchedPosts);
        setTotalPosts(total);
        setTotalPages(pages);
      } catch {
        if (alive) {
          setLoadError(true);
          setPosts([]);
          setTotalPosts(0);
          setTotalPages(1);
        }
      } finally {
        if (alive) setIsLoading(false);
      }
    };

    fetchPosts();
    return () => {
      alive = false;
    };
  }, [
    currentPage,
    currentCategory,
    currentSort,
    currentSearch,
    initialPosts,
    initialTotalPages,
    initialTotalPosts,
    locale,
    matchesSsrPosts,
    retryTick,
    sortOptions,
  ]);

  /* ── fetch categories ── */
  useEffect(() => {
    if (initialCategories !== undefined) {
      setCategories(initialCategories);
      setIsLoadingCategories(false);
      return;
    }

    let alive = true;

    (async () => {
      try {
        const res = await apiClient.get<{ data?: Category[] } | Category[]>(
          "/api/v1/categories",
        );
        const cats = resolveListData(res);
        if (alive) setCategories(cats);
      } catch {
        /* silent */
      } finally {
        if (alive) setIsLoadingCategories(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [initialCategories]);

  /* ── fetch popular posts ── */
  useEffect(() => {
    if (
      initialPopularPosts !== undefined &&
      (!initialLocale || initialLocale === locale)
    ) {
      setPopularPosts(initialPopularPosts);
      setIsLoadingPopular(false);
      return;
    }

    let alive = true;

    (async () => {
      try {
        const res = await apiClient.get<{ data?: Post[] } | Post[]>(
          `/api/v1/posts/published?limit=${POPULAR_LIMIT}&sortBy=viewCount&sortOrder=desc&locale=${locale}`,
        );
        const result = resolveListData(res);
        if (alive)
          setPopularPosts(result.filter((p) => (p.viewCount ?? 0) > 0));
      } catch {
        /* silent */
      } finally {
        if (alive) setIsLoadingPopular(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [initialLocale, initialPopularPosts, locale]);

  /* ── fetch tags ── */
  useEffect(() => {
    if (initialTags !== undefined) {
      setTagCloud(initialTags);
      setIsLoadingTags(false);
      return;
    }

    let alive = true;

    (async () => {
      try {
        const res = await apiClient.get<{ data?: Tag[] } | Tag[]>(
          "/api/v1/tags",
        );
        const tags = resolveListData(res);
        if (alive) {
          setTagCloud(
            tags
              .filter((t) => (t._count?.posts ?? 0) > 0)
              .sort((a, b) => (b._count?.posts ?? 0) - (a._count?.posts ?? 0))
              .slice(0, MAX_TAGS),
          );
        }
      } catch {
        /* silent */
      } finally {
        if (alive) setIsLoadingTags(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [initialTags]);

  /* ── search handler ── */
  useEffect(() => {
    const normalizedInput = searchInput.trim();
    const normalizedCurrentSearch = currentSearch.trim();

    const timeout = setTimeout(() => {
      if (normalizedInput === normalizedCurrentSearch) {
        return;
      }

      updateUrl({ q: normalizedInput, page: "1" });
    }, 400);

    return () => clearTimeout(timeout);
  }, [currentSearch, searchInput, updateUrl]);

  const clearSearch = useCallback(() => {
    setSearchInput("");
    updateUrl({ q: "", page: "1" });
  }, [updateUrl]);

  /* ── pagination ── */
  const pageNumbers = useMemo(() => {
    return Array.from({ length: totalPages }, (_, i) => i + 1).filter(
      (p) => Math.abs(p - currentPage) <= 2 || p === 1 || p === totalPages,
    );
  }, [totalPages, currentPage]);

  /* ── header copy ── */
  const isCategoryDetail = currentCategory !== "all";
  const headingTitle = isCategoryDetail
    ? activeCategory?.name || currentCategory
    : dictionary.blog.allPostsTitle;

  const hasDistinctCategoryDescription = Boolean(
    activeCategory?.description &&
    activeCategory.description.trim().toLowerCase() !==
      activeCategory.name.trim().toLowerCase(),
  );

  const headingDescription = isCategoryDetail
    ? hasDistinctCategoryDescription
      ? activeCategory!.description
      : isEn
        ? `Practical engineering guides and notes in ${headingTitle}.`
        : `Bài viết và ghi chú kỹ thuật thực chiến thuộc chuyên mục ${headingTitle}.`
    : dictionary.blog.allPostsDescription.replace(
        "{count}",
        totalPosts > 0 ? `${totalPosts} ` : "",
      );

  const copy = isEn
    ? {
        breadcrumbHome: "Home",
        breadcrumbArticles: "Articles",
        eyebrowIndex: "Archive",
        eyebrowCategory: "Category",
        searchLabel: "Filter articles in this listing",
        sortLabel: "Sort articles",
        categoryNavLabel: "Browse by category",
        resultsHeading: "Article list",
        paginationLabel: "Pagination",
        prevPage: "Previous page",
        nextPage: "Next page",
        loadErrorTitle: "Could not load articles",
        loadErrorBody:
          "Please check your connection and try loading the list again.",
        retry: "Try again",
        backHome: "Back to home",
        browseAllCategories: "All categories",
      }
    : {
        breadcrumbHome: "Trang chủ",
        breadcrumbArticles: "Bài viết",
        eyebrowIndex: "Thư mục bài viết",
        eyebrowCategory: "Chuyên mục",
        searchLabel: "Lọc bài viết trong danh sách",
        sortLabel: "Sắp xếp bài viết",
        categoryNavLabel: "Điều hướng chuyên mục",
        resultsHeading: "Danh sách bài viết",
        paginationLabel: "Phân trang",
        prevPage: "Trang trước",
        nextPage: "Trang sau",
        loadErrorTitle: "Không thể tải danh sách bài viết",
        loadErrorBody:
          "Vui lòng kiểm tra kết nối mạng và thử tải lại danh sách.",
        retry: "Thử lại",
        backHome: "Về trang chủ",
        browseAllCategories: "Tất cả chuyên mục",
      };

  return (
    <div className="flex w-full max-w-[1056px] flex-col gap-10 pb-8 md:gap-12">
      {/* ── Page Header ── */}
      <header className="space-y-6">
        {isCategoryDetail ? (
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted"
          >
            <Link
              href={withLocale("/", locale)}
              className="rounded transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {copy.breadcrumbHome}
            </Link>
            <ChevronRight
              className="size-3.5 text-text-faint"
              aria-hidden="true"
            />
            <Link
              href={withLocale("/category", locale)}
              className="rounded transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {copy.breadcrumbArticles}
            </Link>
            <ChevronRight
              className="size-3.5 text-text-faint"
              aria-hidden="true"
            />
            <span className="font-medium text-text" aria-current="page">
              {headingTitle}
            </span>
          </nav>
        ) : null}

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            {isCategoryDetail ? copy.eyebrowCategory : copy.eyebrowIndex}
          </p>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <h1 className="text-[clamp(1.875rem,4vw,2.5rem)] font-bold leading-[1.18] tracking-[-0.015em] text-text">
              {headingTitle}
            </h1>
            {!isLoading && !loadError && totalPosts > 0 ? (
              <span className="text-sm text-text-faint tabular-nums">
                {dictionary.blog.postCount.replace(
                  "{count}",
                  String(totalPosts),
                )}
              </span>
            ) : null}
          </div>
          {headingDescription ? (
            <p className="max-w-[65ch] text-sm leading-relaxed text-text-muted sm:text-base">
              {headingDescription}
            </p>
          ) : null}
        </div>

        {/* ── Category Navigation (Calm text + underline bar) ── */}
        <nav
          aria-label={copy.categoryNavLabel}
          className="border-b border-border"
        >
          {isLoadingCategories ? (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pb-3">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton
                  key={i}
                  className="h-5 rounded-sm"
                  style={{ width: 64 + (i % 3) * 20 }}
                />
              ))}
            </div>
          ) : (
            <div className="scrollbar-hide -mb-px flex items-center gap-x-5 gap-y-1 overflow-x-auto sm:flex-wrap">
              <Link
                href={withLocale("/category", locale)}
                aria-current={currentCategory === "all" ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-[40px] shrink-0 items-center border-b-2 px-0.5 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                  currentCategory === "all"
                    ? "border-accent font-semibold text-text"
                    : "border-transparent font-medium text-text-muted hover:text-text",
                )}
              >
                {dictionary.blog.allCategories}
              </Link>
              {categories.map((cat) => {
                const isActive = currentCategory === cat.slug;
                return (
                  <Link
                    key={cat.id}
                    href={withLocale(`/category/${cat.slug}`, locale)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-[40px] shrink-0 items-center gap-1.5 border-b-2 px-0.5 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                      isActive
                        ? "border-accent font-semibold text-text"
                        : "border-transparent font-medium text-text-muted hover:text-text",
                    )}
                  >
                    <span>{cat.name}</span>
                    {typeof cat._count?.posts === "number" &&
                    cat._count.posts > 0 ? (
                      <span className="text-xs text-text-faint tabular-nums">
                        {cat._count.posts}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          )}
        </nav>

        {/* ── Search + Sort Controls ── */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <label htmlFor="category-search-input" className="sr-only">
              {copy.searchLabel}
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-faint"
              aria-hidden="true"
            />
            <input
              id="category-search-input"
              type="text"
              placeholder={dictionary.blog.searchArticlesPlaceholder}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="min-h-[40px] w-full rounded-md border border-border-strong bg-surface py-2 pl-9 pr-10 text-sm text-text placeholder:text-text-faint transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
            />
            {searchInput ? (
              <button
                onClick={clearSearch}
                className="absolute right-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-sm text-text-muted transition-colors duration-150 hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                type="button"
                aria-label={dictionary.blog.clearSearch}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div
            role="group"
            aria-label={copy.sortLabel}
            className="inline-flex w-fit items-center gap-1 rounded-md border border-border bg-surface-muted p-1"
          >
            {(Object.entries(sortOptions) as [SortOption, SortConfig][]).map(
              ([key, config]) => {
                const isActive = currentSort === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => updateUrl({ sort: key, page: "1" })}
                    className={cn(
                      "inline-flex min-h-[34px] items-center rounded-sm px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                      isActive
                        ? "bg-surface font-semibold text-text"
                        : "text-text-muted hover:text-text",
                    )}
                  >
                    {config.label}
                  </button>
                );
              },
            )}
          </div>
        </div>
      </header>

      {/* ── Main Content + Quiet Sidebar ── */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-12">
        {/* ── Editorial Article List ── */}
        <section aria-labelledby="category-results-heading" className="min-w-0">
          <h2 id="category-results-heading" className="sr-only">
            {copy.resultsHeading}
          </h2>

          {isLoading ? (
            <div className="divide-y divide-border" aria-busy="true">
              {Array.from({ length: getSkeletonRowCount() }, (_, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-4 py-6 first:pt-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
                >
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <Skeleton className="h-3.5 w-20 rounded-sm" />
                    <Skeleton className="h-5 w-4/5 rounded-sm" />
                    <Skeleton className="h-4 w-full rounded-sm" />
                    <Skeleton className="h-3.5 w-32 rounded-sm" />
                  </div>
                  <Skeleton className="aspect-[16/9] w-full shrink-0 rounded-md sm:w-44 md:w-48" />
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
                {copy.loadErrorTitle}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-text-muted">
                {copy.loadErrorBody}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="default"
                  size="default"
                  onClick={() => setRetryTick((n) => n + 1)}
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  {copy.retry}
                </Button>
                <Link
                  href={withLocale("/", locale)}
                  className="inline-flex min-h-[40px] items-center rounded-sm border border-border-strong bg-surface px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {copy.backHome}
                </Link>
              </div>
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-md border border-border bg-surface px-6 py-12 text-center">
              <h3 className="text-base font-semibold text-text">
                {currentSearch
                  ? dictionary.blog.noSearchResults
                  : dictionary.blog.noPostsYet}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
                {currentSearch
                  ? dictionary.blog.noSearchResultsBody.replace(
                      "{query}",
                      currentSearch,
                    )
                  : dictionary.blog.noPostsYetBody}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {currentSearch || currentCategory !== "all" ? (
                  <Button
                    type="button"
                    variant="default"
                    size="default"
                    onClick={() => {
                      setSearchInput("");
                      router.push(withLocale("/category", locale));
                    }}
                  >
                    {dictionary.blog.clearFilters}
                  </Button>
                ) : null}
                <Link
                  href={withLocale("/", locale)}
                  className="inline-flex min-h-[40px] items-center rounded-sm border border-border-strong bg-surface px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {copy.backHome}
                </Link>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} variant="row" />
              ))}
            </div>
          )}

          {/* ── Pagination ── */}
          {!isLoading && !loadError && totalPages > 1 ? (
            <nav
              aria-label={copy.paginationLabel}
              className="mt-8 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm text-text-muted tabular-nums">
                {dictionary.blog.pageProgress
                  .replace("{page}", String(currentPage))
                  .replace("{totalPages}", String(totalPages))}
                <span className="ml-2 text-text-faint">
                  ·{" "}
                  {dictionary.blog.postCount.replace(
                    "{count}",
                    String(totalPosts),
                  )}
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <Link
                  href={buildPageHref(Math.max(1, currentPage - 1))}
                  aria-label={copy.prevPage}
                  aria-disabled={currentPage === 1}
                  tabIndex={currentPage === 1 ? -1 : undefined}
                  className={cn(
                    "inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-sm border border-border-strong bg-surface px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    currentPage === 1
                      ? "pointer-events-none opacity-45"
                      : "text-text hover:border-accent hover:text-accent",
                  )}
                >
                  ←
                </Link>
                {pageNumbers.map((pn, idx) => {
                  const prev = pageNumbers[idx - 1];
                  const showGap = prev && pn - prev > 1;
                  const isActive = pn === currentPage;

                  return (
                    <span key={pn} className="contents">
                      {showGap ? (
                        <span
                          className="inline-flex min-h-[40px] items-center px-1.5 text-sm text-text-faint"
                          aria-hidden="true"
                        >
                          …
                        </span>
                      ) : null}
                      <Link
                        href={buildPageHref(pn)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-sm border px-3 text-sm font-medium tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                          isActive
                            ? "border-accent bg-accent text-white"
                            : "border-border-strong bg-surface text-text hover:border-accent hover:text-accent",
                        )}
                      >
                        {pn}
                      </Link>
                    </span>
                  );
                })}
                <Link
                  href={buildPageHref(Math.min(totalPages, currentPage + 1))}
                  aria-label={copy.nextPage}
                  aria-disabled={currentPage === totalPages}
                  tabIndex={currentPage === totalPages ? -1 : undefined}
                  className={cn(
                    "inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-sm border border-border-strong bg-surface px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    currentPage === totalPages
                      ? "pointer-events-none opacity-45"
                      : "text-text hover:border-accent hover:text-accent",
                  )}
                >
                  →
                </Link>
              </div>
            </nav>
          ) : null}
        </section>

        {/* ── Quiet Sidebar (stacks below feed on mobile/tablet, sticky on desktop) ── */}
        <aside className="min-w-0 border-t border-border pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className="space-y-8 lg:sticky lg:top-24">
            {/* ── Most Read ── */}
            {isLoadingPopular ? (
              <section aria-label={dictionary.blog.popularMostRead}>
                <Skeleton className="h-3.5 w-28 rounded-sm" />
                <div className="mt-4 divide-y divide-border">
                  {Array.from({ length: POPULAR_LIMIT }, (_, i) => (
                    <div key={i} className="flex items-start gap-3 py-3">
                      <Skeleton className="mt-0.5 h-4 w-5 shrink-0 rounded-sm" />
                      <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton className="h-4 w-full rounded-sm" />
                        <Skeleton className="h-3 w-20 rounded-sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : popularPosts.length > 0 ? (
              <section aria-labelledby="category-popular-heading">
                <h2
                  id="category-popular-heading"
                  className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint"
                >
                  {dictionary.blog.popularMostRead}
                </h2>
                <ol className="mt-3 divide-y divide-border">
                  {popularPosts.map((post, idx) => (
                    <li key={post.id} className="py-3 first:pt-2 last:pb-0">
                      <Link
                        href={withLocale(`/${post.slug}`, locale)}
                        className="group flex items-start gap-3 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-0.5 w-5 shrink-0 font-mono text-xs text-text-faint tabular-nums"
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="line-clamp-2 block text-sm font-medium leading-snug text-text transition-colors duration-150 group-hover:text-accent group-hover:underline group-hover:underline-offset-4">
                            {post.title}
                          </span>
                          <span className="mt-1 block text-xs text-text-faint tabular-nums">
                            {formatDate(
                              post.publishedAt ||
                                post.createdAt ||
                                post.updatedAt,
                              locale,
                            )}
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {/* ── Static Topics / Tags ── */}
            {isLoadingTags ? (
              <section
                aria-label={dictionary.blog.tagCloudTitle}
                className="border-t border-border pt-8"
              >
                <Skeleton className="h-3.5 w-24 rounded-sm" />
                <div className="mt-4 flex flex-wrap gap-2">
                  {Array.from({ length: 8 }, (_, i) => (
                    <Skeleton
                      key={i}
                      className="h-8 rounded-sm"
                      style={{ width: 58 + (i % 3) * 18 }}
                    />
                  ))}
                </div>
              </section>
            ) : tagCloud.length > 0 ? (
              <section
                aria-labelledby="category-tags-heading"
                className="border-t border-border pt-8"
              >
                <h2
                  id="category-tags-heading"
                  className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint"
                >
                  {dictionary.blog.tagCloudTitle}
                </h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tagCloud.map((tag) => {
                    const cleanSlug = normalizeTagSlug(tag.slug);
                    return (
                      <Link
                        key={tag.id}
                        href={withLocale(`/tag/${cleanSlug}`, locale)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-sm border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-muted transition-colors duration-150 hover:border-border-strong hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                      >
                        <span className="text-text-faint" aria-hidden="true">
                          #
                        </span>
                        <span>{tag.name}</span>
                        {typeof tag._count?.posts === "number" &&
                        tag._count.posts > 0 ? (
                          <span className="text-[11px] text-text-faint tabular-nums">
                            {tag._count.posts}
                          </span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </div>
        </aside>
      </div>

      {/* ── Quiet Newsletter CTA Surface (aligned with Phase 4 NewsletterCta) ── */}
      {!isAuthenticated ? (
        <section
          aria-labelledby="category-newsletter-heading"
          className="border-t border-border pt-10"
        >
          <div className="rounded-md border border-border bg-surface p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(440px,540px)] lg:items-center lg:gap-10">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
                  {dictionary.common.newsletter}
                </p>
                <h2
                  id="category-newsletter-heading"
                  className="text-xl font-bold tracking-tight text-text sm:text-2xl"
                >
                  {dictionary.blog.newsletterCtaTitle}
                </h2>
                <p className="max-w-[56ch] text-sm leading-relaxed text-text-muted">
                  {dictionary.blog.newsletterCtaBody}
                </p>
              </div>
              <div className="min-w-0">
                <NewsletterSignupForm
                  buttonClassName="h-10 min-h-[40px] rounded px-5 sm:col-span-2 xl:col-span-1"
                  buttonLabel={dictionary.blog.newsletterCtaButton}
                  formClassName="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
                  helperText={dictionary.blog.newsletterCtaHelper}
                  inputClassName="h-10 min-h-[40px] w-full rounded border border-border-strong bg-bg px-3.5 py-2 text-sm text-text placeholder:text-text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                  tone="surface"
                />
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
