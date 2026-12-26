import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PostCard } from "@/components/blog/post-card";
import { normalizeLocale, withLocale } from "@/lib/i18n/config";
import { getRequestLocale } from "@/lib/i18n/server";
import type { PaginatedResponse, Post, Tag } from "@/types";

const apiBaseUrl =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001";

type TagsPayload = { data?: Tag[] } | Tag[];
type PostsPayload =
  | PaginatedResponse<Post>
  | { data?: PaginatedResponse<Post> | Post[] }
  | Post[];

function normalizeTagSlug(slug: string): string {
  return slug.replace(/^\/+/, "");
}

function findMatchingTag(tags: Tag[], slug: string): Tag | undefined {
  const normalized = normalizeTagSlug(slug);
  return tags.find(
    (item) => item.slug === slug || normalizeTagSlug(item.slug) === normalized,
  );
}

function resolveTags(payload: TagsPayload): Tag[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && typeof payload === "object" && "data" in payload) {
    return Array.isArray(payload.data) ? payload.data : [];
  }

  return [];
}

function resolvePosts(payload: PostsPayload): Post[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && typeof payload === "object" && "data" in payload) {
    const nested = payload.data;

    if (Array.isArray(nested)) {
      return nested;
    }

    if (nested && typeof nested === "object" && "data" in nested) {
      return (nested.data as Post[]) || [];
    }
  }

  return (payload as PaginatedResponse<Post>)?.data || [];
}

async function fetchTags(): Promise<Tag[]> {
  try {
    const response = await fetch(`${apiBaseUrl}/api/v1/tags`, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return [];
    }

    const json = await response.json();
    return resolveTags(json);
  } catch {
    return [];
  }
}

async function fetchPostsByTag(
  tagSlug: string,
  locale = "vi",
): Promise<Post[]> {
  try {
    const response = await fetch(
      `${apiBaseUrl}/api/v1/posts/published?tagSlug=${encodeURIComponent(tagSlug)}&limit=20&sortBy=publishedAt&sortOrder=desc&locale=${locale}`,
      {
        next: { revalidate: 300 },
      },
    );

    if (!response.ok) {
      return [];
    }

    const json = await response.json();
    return resolvePosts(json);
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale?: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const resolvedLocale = locale
    ? normalizeLocale(locale)
    : await getRequestLocale();
  const tags = await fetchTags();
  const tag = findMatchingTag(tags, slug);

  if (!tag) {
    return {
      title: resolvedLocale === "en" ? "Tag Not Found" : "Không tìm thấy thẻ",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonicalSlug = normalizeTagSlug(tag.slug);

  return {
    title:
      resolvedLocale === "en"
        ? `#${tag.name} Articles`
        : `Bài viết gắn thẻ #${tag.name}`,
    description:
      resolvedLocale === "en"
        ? `Browse DevOps Daily articles tagged with ${tag.name}.`
        : `Khám phá các bài viết Daily DevOps được gắn thẻ ${tag.name}.`,
    alternates: {
      canonical:
        resolvedLocale === "vi"
          ? `/tag/${canonicalSlug}`
          : `/${resolvedLocale}/tag/${canonicalSlug}`,
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ slug: string; locale?: string }>;
}) {
  const { slug, locale } = await params;
  const resolvedLocale = locale
    ? normalizeLocale(locale)
    : await getRequestLocale();
  const tags = await fetchTags();
  const tag = findMatchingTag(tags, slug);

  if (!tag) {
    notFound();
  }

  const posts = await fetchPostsByTag(tag.slug, resolvedLocale);
  const relatedTags = tags
    .filter((item) => item.id !== tag.id && (item._count?.posts ?? 0) > 0)
    .sort((a, b) => (b._count?.posts ?? 0) - (a._count?.posts ?? 0))
    .slice(0, 20);

  const isEn = resolvedLocale === "en";
  const copy = isEn
    ? {
        breadcrumbHome: "Home",
        breadcrumbArticles: "Articles",
        label: "Tag",
        description: `Articles tagged with #${tag.name}.`,
        count: `${posts.length} ${posts.length === 1 ? "article" : "articles"}`,
        postsHeading: `Articles tagged #${tag.name}`,
        emptyTitle: "No articles for this tag yet",
        emptyBody:
          "When new posts are tagged with this topic, they will show up here.",
        browseCategories: "Browse all articles",
        backHome: "Back to home",
        otherTags: "Other tags",
        viewAllCategories: "Browse all categories",
      }
    : {
        breadcrumbHome: "Trang chủ",
        breadcrumbArticles: "Bài viết",
        label: "Thẻ",
        description: `Các bài viết được gắn thẻ #${tag.name}.`,
        count: `${posts.length} bài viết`,
        postsHeading: `Bài viết gắn thẻ #${tag.name}`,
        emptyTitle: "Chưa có bài viết cho thẻ này",
        emptyBody:
          "Khi có bài viết mới gắn thẻ này, chúng sẽ hiển thị tại đây.",
        browseCategories: "Xem tất cả bài viết",
        backHome: "Về trang chủ",
        otherTags: "Thẻ khác",
        viewAllCategories: "Xem tất cả chuyên mục",
      };

  return (
    <div className="flex w-full max-w-[1056px] flex-col gap-10 pb-8 md:gap-12">
      {/* ── Quiet Tag Header ── */}
      <header className="space-y-4 border-b border-border pb-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted"
        >
          <Link
            href={withLocale("/", resolvedLocale)}
            className="rounded transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {copy.breadcrumbHome}
          </Link>
          <ChevronRight
            className="size-3.5 text-text-faint"
            aria-hidden="true"
          />
          <Link
            href={withLocale("/category", resolvedLocale)}
            className="rounded transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {copy.breadcrumbArticles}
          </Link>
          <ChevronRight
            className="size-3.5 text-text-faint"
            aria-hidden="true"
          />
          <span className="font-medium text-text" aria-current="page">
            #{tag.name}
          </span>
        </nav>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            {copy.label}
          </p>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <h1 className="text-[clamp(1.875rem,4vw,2.5rem)] font-bold leading-[1.18] tracking-[-0.015em] text-text">
              #{tag.name}
            </h1>
            <span className="text-sm text-text-faint tabular-nums">
              {copy.count}
            </span>
          </div>
          <p className="max-w-[62ch] text-sm leading-relaxed text-text-muted sm:text-base">
            {copy.description}
          </p>
        </div>
      </header>

      {/* ── Editorial List + Static Related Tags Sidebar ── */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section aria-labelledby="tag-posts-heading" className="min-w-0">
          <h2 id="tag-posts-heading" className="sr-only">
            {copy.postsHeading}
          </h2>

          {posts.length === 0 ? (
            <div className="rounded-md border border-border bg-surface px-6 py-12 text-center">
              <h3 className="text-base font-semibold text-text">
                {copy.emptyTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
                {copy.emptyBody}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={withLocale("/category", resolvedLocale)}
                  className="inline-flex min-h-[40px] items-center rounded-sm bg-accent px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  {copy.browseCategories}
                </Link>
                <Link
                  href={withLocale("/", resolvedLocale)}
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
        </section>

        {/* ── Quiet Static Related Tags Sidebar ── */}
        <aside className="min-w-0 border-t border-border pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className="space-y-6 lg:sticky lg:top-24">
            {relatedTags.length > 0 ? (
              <section aria-labelledby="related-tags-heading">
                <h2
                  id="related-tags-heading"
                  className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint"
                >
                  {copy.otherTags}
                </h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {relatedTags.map((item) => {
                    const cleanSlug = normalizeTagSlug(item.slug);
                    return (
                      <Link
                        key={item.id}
                        href={withLocale(`/tag/${cleanSlug}`, resolvedLocale)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-sm border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-muted transition-colors duration-150 hover:border-border-strong hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                      >
                        <span className="text-text-faint" aria-hidden="true">
                          #
                        </span>
                        <span>{item.name}</span>
                        {typeof item._count?.posts === "number" &&
                        item._count.posts > 0 ? (
                          <span className="text-[11px] text-text-faint tabular-nums">
                            {item._count.posts}
                          </span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              </section>
            ) : null}

            <div className="border-t border-border pt-6">
              <Link
                href={withLocale("/category", resolvedLocale)}
                className="inline-flex min-h-[40px] items-center rounded text-sm font-medium text-accent transition-colors duration-150 hover:text-accent-hover hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {copy.viewAllCategories} →
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
