"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronDown, ChevronRight, List, SearchX, Share2 } from "lucide-react";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { PostCard } from "@/components/blog/post-card";
import { PostDetailSkeleton } from "@/components/blog/detail/post-detail-skeleton";
import {
  BlogPostJsonLd,
  BreadcrumbJsonLd,
} from "@/components/blog/detail/post-json-ld";
import { NewsletterSection } from "@/components/blog/detail/newsletter-section";
import { PostComments } from "@/components/blog/detail/post-comments";
import { PostSidebar } from "@/components/blog/detail/post-sidebar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";
import { useAuthStore } from "@/hooks/use-auth";
import { useFetchPostData } from "@/hooks/use-fetch-post";
import { useCommentForm } from "@/hooks/use-comment-form";
import { usePostActions } from "@/hooks/use-post-actions";
import { apiClient } from "@/lib/api";
import {
  transformPostContent,
  normalizeContentHeadings,
} from "@/lib/content-transform";
import { withLocale } from "@/lib/i18n/config";
import { cn, getImageUrl, getInitials } from "@/lib/utils";
import type { Post, PostWithComments } from "@/types";

const NON_AUTHOR_SLUG_CHARACTERS_REGEX = /[^a-z0-9\s-]/g;
const AUTHOR_WHITESPACE_REGEX = /\s+/g;
const AUTHOR_REPEATED_HYPHENS_REGEX = /-+/g;

function ReadingProgressBar() {
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = Math.min(
        100,
        max > 0 ? (window.scrollY / max) * 100 : 0,
      );
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress / 100})`;
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] bg-transparent"
    >
      <div
        ref={progressRef}
        className="h-full origin-left scale-x-0 bg-accent transition-transform duration-150 ease-out"
      />
    </div>
  );
}

function buildAuthorUsername(firstName: string, lastName: string) {
  let slug = `${firstName || ""} ${lastName || ""}`
    .trim()
    .toLowerCase()
    .replaceAll(NON_AUTHOR_SLUG_CHARACTERS_REGEX, "")
    .replaceAll(AUTHOR_WHITESPACE_REGEX, "-")
    .replaceAll(AUTHOR_REPEATED_HYPHENS_REGEX, "-");

  while (slug.startsWith("-")) {
    slug = slug.slice(1);
  }

  while (slug.endsWith("-")) {
    slug = slug.slice(0, -1);
  }

  return slug;
}

function formatArticleDate(value: string | Date | undefined, locale: string) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString(locale === "en" ? "en-US" : "vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

function normalizeTagSlug(slug: string): string {
  return slug.replace(/^\/+/, "").trim();
}

export default function BlogDetailClient({
  slugOverride,
  initialPost,
  initialRelatedPosts,
  initialPopularPosts,
}: {
  slugOverride?: string;
  initialPost?: PostWithComments | null;
  initialRelatedPosts?: Post[];
  initialPopularPosts?: Post[];
} = {}) {
  const params = useParams<{ slug?: string; segments?: string[] }>();
  const routeSlug =
    params?.slug ||
    (Array.isArray(params?.segments) ? (params.segments.at(-1) ?? "") : "");
  const slug = slugOverride || routeSlug;
  const locale = useLocale();
  const isVi = locale === "vi";
  const dictionary = useDictionary();
  const { user, isAuthenticated, isInitialized } = useAuthStore();
  const {
    post,
    setPost,
    relatedPosts,
    popularPosts,
    loading,
    errorMessage,
    translationNotice,
  } = useFetchPostData(slug, {
    post: initialPost ?? undefined,
    relatedPosts: initialRelatedPosts,
    popularPosts: initialPopularPosts,
  });
  const contentRef = useRef<HTMLDivElement>(null);
  const mobileTocDetailsRef = useRef<HTMLDetailsElement>(null);
  const siteUrl = "https://dailydevops.blog";
  const localizedPostPath = withLocale(`/${slug}`, locale);
  const postUrl = `${siteUrl}${localizedPostPath}`;

  const { form, setForm, submitting, handleCommentSubmit } = useCommentForm(
    post,
    setPost,
    isAuthenticated,
  );
  const { handleContentClick, handleShare } = usePostActions(
    postUrl,
    post?.title,
    post?.excerpt,
  );

  const scrollToHeading = useCallback(
    (headingId: string, options?: { updateHash?: boolean }) => {
      const heading = globalThis.document.getElementById(headingId);
      if (!heading) return;

      if (options?.updateHash !== false) {
        const targetUrl = `${globalThis.window.location.pathname}#${headingId}`;
        globalThis.window.history.replaceState(
          globalThis.window.history.state ?? {},
          "",
          targetUrl,
        );
      }

      const prefersReducedMotion =
        typeof globalThis.matchMedia === "function" &&
        globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;

      heading.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    },
    [],
  );

  useEffect(() => {
    if (post?.slug) {
      apiClient.post(`/api/v1/posts/${post.slug}/view`).catch(() => {});
    }
  }, [post?.slug]);

  const primaryContent = post?.contentHtml || post?.content || "";

  const transformedContent = useMemo(
    () => transformPostContent(primaryContent),
    [primaryContent],
  );

  const normalizedContent = useMemo(
    () => normalizeContentHeadings(transformedContent),
    [transformedContent],
  );
  const formattedContent = normalizedContent.html;
  const derivedTocItems = normalizedContent.toc;

  useEffect(() => {
    const contentNode = contentRef.current;

    if (!contentNode) {
      return;
    }

    const onContentClick = (event: MouseEvent) => {
      handleContentClick(event);
    };

    contentNode.addEventListener("click", onContentClick);

    return () => {
      contentNode.removeEventListener("click", onContentClick);
    };
  }, [formattedContent, handleContentClick]);

  if (loading) return <PostDetailSkeleton />;

  if (!post) {
    return (
      <div className="flex min-h-[60vh] w-full max-w-[720px] items-center justify-center py-12">
        <div className="text-center">
          <SearchX
            className="mx-auto mb-4 size-10 text-text-faint"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h1 className="mb-3 text-2xl font-bold tracking-tight text-text sm:text-3xl">
            {translationNotice
              ? dictionary.common.translationMissing
              : errorMessage || dictionary.common.articleNotFound}
          </h1>
          <p className="mb-6 text-sm leading-relaxed text-text-muted">
            {dictionary.blog.missingPostBody}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {translationNotice ? (
              <Link
                href={withLocale(
                  `/${translationNotice.sourceSlug}`,
                  translationNotice.sourceLocale,
                )}
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                {dictionary.common.switchToVietnamese}
              </Link>
            ) : null}
            <Link
              href={withLocale("/category", locale)}
              className={cn(buttonVariants({ variant: "default" }))}
            >
              {dictionary.common.browseArticles}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const authorName =
    `${post.author.firstName || ""} ${post.author.lastName || ""}`.trim() ||
    "Daily DevOps";
  const authorAvatarUrl = getImageUrl(post.author.avatar);
  const coverUrl = getImageUrl(post.featuredImage);
  const publishedDate = formatArticleDate(
    post.publishedAt || post.createdAt,
    locale,
  );
  const visibleRelated = relatedPosts
    .filter((item) => item.slug !== post.slug)
    .slice(0, 3);

  return (
    <div className="w-full max-w-[1056px] py-2 md:py-4">
      {/* JSON-LD Structured Data */}
      <BlogPostJsonLd post={post} postUrl={postUrl} />
      <BreadcrumbJsonLd post={post} siteUrl={siteUrl} locale={locale} />

      <ReadingProgressBar />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-text-muted"
      >
        <Link
          href={withLocale("/", locale)}
          className="shrink-0 rounded transition-colors duration-150 hover:text-text hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {dictionary.common.home}
        </Link>
        <ChevronRight
          className="size-3.5 shrink-0 text-text-faint"
          aria-hidden="true"
        />
        {post.category ? (
          <>
            <Link
              href={withLocale(`/category/${post.category.slug}`, locale)}
              className="shrink-0 rounded transition-colors duration-150 hover:text-text hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {post.category.name}
            </Link>
            <ChevronRight
              className="size-3.5 shrink-0 text-text-faint"
              aria-hidden="true"
            />
          </>
        ) : null}
        <span aria-current="page" className="min-w-0 truncate text-text">
          {post.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,720px)_280px] lg:justify-between">
        <article className="min-w-0">
          {/* Article Header */}
          <header className="mb-8">
            {post.category ? (
              <div className="mb-3">
                <Link
                  href={withLocale(`/category/${post.category.slug}`, locale)}
                  className="inline-block rounded text-xs font-semibold uppercase tracking-[0.06em] text-accent transition-colors duration-150 hover:text-accent-hover hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  {post.category.name}
                </Link>
              </div>
            ) : null}

            <h1 className="break-words text-[clamp(1.875rem,4.5vw,2.625rem)] font-bold leading-[1.2] tracking-tight text-text">
              {post.title}
            </h1>

            {post.excerpt ? (
              <p className="mt-4 text-base leading-relaxed text-text-muted sm:text-lg">
                {post.excerpt}
              </p>
            ) : null}

            {/* Meta bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
              <div className="flex min-w-0 items-center gap-3">
                {authorAvatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={authorAvatarUrl}
                    alt={authorName}
                    width={36}
                    height={36}
                    decoding="async"
                    className="size-9 shrink-0 rounded-full border border-border object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface-muted font-mono text-xs font-semibold text-text-muted"
                  >
                    {getInitials(authorName)}
                  </span>
                )}

                <div className="min-w-0">
                  <Link
                    href={withLocale(
                      `/author/${buildAuthorUsername(post.author.firstName, post.author.lastName)}`,
                      locale,
                    )}
                    className="block truncate rounded text-sm font-semibold text-text transition-colors duration-150 hover:text-accent hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {authorName}
                  </Link>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-text-muted tabular-nums">
                    {publishedDate ? (
                      <time
                        dateTime={
                          post.publishedAt || post.createdAt || undefined
                        }
                      >
                        {publishedDate}
                      </time>
                    ) : null}
                    <span aria-hidden="true" className="text-text-faint">
                      ·
                    </span>
                    <span>
                      {post.readingTime || 5} {dictionary.blog.minRead}
                    </span>
                    <span aria-hidden="true" className="text-text-faint">
                      ·
                    </span>
                    <span>
                      {post.viewCount || 0} {isVi ? "lượt xem" : "views"}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-[40px] px-3.5"
                onClick={() => {
                  handleShare(
                    typeof navigator.share === "function" ? "native" : "copy",
                  );
                }}
                aria-label={dictionary.blog.copyArticleLink}
              >
                <Share2
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{isVi ? "Chia sẻ" : "Share"}</span>
              </Button>
            </div>
          </header>

          {/* Cover image (LCP) */}
          {coverUrl ? (
            <figure className="mb-10 overflow-hidden rounded-md border border-border bg-surface-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverUrl}
                alt={post.title}
                width={1200}
                height={675}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="aspect-[16/9] w-full object-cover"
              />
            </figure>
          ) : null}

          {/* Mobile & Tablet collapsible TOC (placed before content per DESIGN.md §5) */}
          {derivedTocItems.length > 0 ? (
            <details
              ref={mobileTocDetailsRef}
              className="group mb-8 rounded-md border border-border bg-surface lg:hidden"
            >
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-semibold text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset">
                <span className="inline-flex items-center gap-2">
                  <List
                    className="size-4 text-text-muted"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{dictionary.blog.onThisPage}</span>
                  <span className="font-mono text-xs font-normal text-text-faint tabular-nums">
                    ({derivedTocItems.length})
                  </span>
                </span>
                <ChevronDown
                  className="size-4 text-text-muted transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <nav
                aria-label={dictionary.blog.onThisPage}
                className="border-t border-border px-3 py-2"
              >
                <ul className="space-y-0.5">
                  {derivedTocItems.map((item) => (
                    <li key={`mobile-toc-${item.id}`}>
                      <button
                        type="button"
                        data-toc-id={item.id}
                        onClick={() => {
                          if (mobileTocDetailsRef.current) {
                            mobileTocDetailsRef.current.open = false;
                          }
                          scrollToHeading(item.id);
                        }}
                        className={cn(
                          "flex min-h-[38px] w-full items-center rounded px-2.5 py-1.5 text-left text-sm text-text-muted transition-colors duration-150 hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                          item.level === 3 && "pl-6 text-[13px]",
                        )}
                      >
                        {item.text}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </details>
          ) : null}

          {/* Article Body */}
          <div
            ref={contentRef}
            className="article-copy min-w-0 max-w-none"
            dangerouslySetInnerHTML={{ __html: formattedContent }}
          />

          {/* End-of-article Tags & Share */}
          {post.tags && post.tags.length > 0 ? (
            <footer className="mt-10 border-t border-border pt-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
                  {isVi ? "Thẻ:" : "Tags:"}
                </span>
                {post.tags.map((tag) => {
                  const cleanSlug = normalizeTagSlug(tag.slug || "");
                  return (
                    <Link
                      key={tag.id}
                      href={withLocale(
                        cleanSlug
                          ? `/tag/${cleanSlug}`
                          : `/search?tag=${encodeURIComponent(tag.name)}`,
                        locale,
                      )}
                      className="inline-flex min-h-[36px] items-center rounded border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-muted transition-colors duration-150 hover:border-border-strong hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      #{tag.name}
                    </Link>
                  );
                })}
              </div>
            </footer>
          ) : null}

          {/* Related Articles (SSR-backed editorial list) */}
          {visibleRelated.length > 0 ? (
            <section
              aria-label={dictionary.blog.continueReading}
              className="mt-12 border-t border-border pt-10"
            >
              <h2 className="mb-4 text-xl font-bold tracking-tight text-text sm:text-2xl">
                {dictionary.blog.continueReading}
              </h2>
              <div className="divide-y divide-border border-t border-border">
                {visibleRelated.map((item) => (
                  <PostCard key={item.id} post={item} variant="row" />
                ))}
              </div>
            </section>
          ) : null}

          <NewsletterSection />

          <PostComments
            post={post}
            isAuthenticated={isInitialized && isAuthenticated}
            user={user}
            form={form}
            setForm={setForm}
            submitting={submitting}
            handleCommentSubmit={handleCommentSubmit}
            handleShare={handleShare}
          />
        </article>

        <PostSidebar
          contentRef={contentRef}
          derivedTocItems={derivedTocItems}
          scrollToHeading={scrollToHeading}
          popularPosts={popularPosts}
        />
      </div>

      <style jsx global>{`
        .article-copy {
          color: var(--text);
          font-size: 1.0625rem;
          line-height: 1.75;
          max-width: 100%;
          overflow-wrap: break-word;
        }
        .article-copy > * {
          max-width: 100%;
        }
        .article-copy h2 {
          position: relative;
          margin-top: 2.5rem;
          margin-bottom: 0.875rem;
          font-size: 1.5rem;
          font-weight: 700;
          line-height: 1.3;
          letter-spacing: -0.01em;
          color: var(--text);
          scroll-margin-top: calc(var(--header-height, 64px) + 24px);
          overflow-wrap: break-word;
        }
        .article-copy h3 {
          position: relative;
          margin-top: 2rem;
          margin-bottom: 0.75rem;
          font-size: 1.25rem;
          font-weight: 650;
          line-height: 1.35;
          color: var(--text);
          scroll-margin-top: calc(var(--header-height, 64px) + 24px);
          overflow-wrap: break-word;
        }
        .article-copy h4 {
          position: relative;
          margin-top: 1.5rem;
          margin-bottom: 0.5rem;
          font-size: 1.0625rem;
          font-weight: 650;
          line-height: 1.4;
          color: var(--text);
          scroll-margin-top: calc(var(--header-height, 64px) + 24px);
        }
        .article-copy .heading-anchor-link {
          margin-left: 0.45rem;
          color: var(--text-faint);
          opacity: 0;
          text-decoration: none;
          font-weight: 500;
          transition:
            opacity 0.15s ease,
            color 0.15s ease;
        }
        .article-copy h2:hover .heading-anchor-link,
        .article-copy h3:hover .heading-anchor-link,
        .article-copy .heading-anchor-link:focus-visible {
          opacity: 1;
          color: var(--accent);
        }
        .article-copy .heading-anchor-link:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
          border-radius: 3px;
        }
        .article-copy p {
          margin-bottom: 1.25rem;
          color: var(--text);
        }
        .article-copy ul,
        .article-copy ol {
          margin: 1rem 0 1.35rem;
          padding-left: 1.5rem;
        }
        .article-copy ul {
          list-style-type: disc;
        }
        .article-copy ol {
          list-style-type: decimal;
        }
        .article-copy li {
          margin-bottom: 0.5rem;
          color: var(--text);
        }
        .article-copy li > p {
          margin-bottom: 0.5rem;
        }
        .article-copy strong {
          font-weight: 600;
          color: var(--text);
        }
        .article-copy em {
          font-style: italic;
        }
        .article-copy hr {
          border: 0;
          border-top: 1px solid var(--border);
          margin: 2rem 0;
        }
        .article-copy a {
          color: var(--accent);
          text-decoration: underline;
          text-underline-offset: 0.22em;
          text-decoration-color: color-mix(
            in srgb,
            var(--accent) 45%,
            transparent
          );
          transition:
            color 0.15s ease,
            text-decoration-color 0.15s ease;
        }
        .article-copy a:hover {
          color: var(--accent-hover);
          text-decoration-color: currentColor;
        }
        .article-copy a:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
          border-radius: 3px;
        }
        .article-copy blockquote {
          margin: 1.5rem 0;
          border-left: 3px solid var(--accent);
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
          background: var(--surface-muted);
          padding: 0.9rem 1.15rem;
          color: var(--text-muted);
        }
        .article-copy blockquote p:last-child {
          margin-bottom: 0;
        }
        .article-copy code {
          background: var(--code-bg);
          color: var(--text);
          border: 1px solid var(--border);
          border-radius: 4px;
          padding: 0.12em 0.36em;
          font-family: var(--font-mono);
          font-size: 0.875em;
          font-weight: 400;
        }
        .article-copy pre {
          margin: 0;
          max-width: 100%;
          overflow-x: auto;
          border: 0;
          border-radius: 0;
          background: transparent;
          color: inherit;
        }
        .article-copy pre code {
          display: block;
          background: transparent;
          border: 0;
          border-radius: 0;
          color: inherit;
          padding: 1rem 1.15rem;
          white-space: pre;
          font-size: 0.875rem;
          line-height: 1.65;
          font-weight: 400;
        }
        .article-copy .macos-mockup {
          margin: 1.75rem 0;
          overflow: hidden;
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          background: var(--code-bg);
          color: var(--text);
          font-family: var(--font-mono);
          overflow-wrap: normal;
          word-break: normal;
        }
        .article-copy .macos-titlebar {
          display: flex;
          min-height: 2.35rem;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          border-bottom: 1px solid var(--border);
          background: var(--surface);
          padding: 0.35rem 0.65rem 0.35rem 1rem;
        }
        .article-copy .macos-window-dots {
          display: none;
        }
        .article-copy .macos-language {
          max-width: 12rem;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: var(--text-faint);
          font-family: var(--font-mono);
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .article-copy .copy-code-btn {
          display: inline-flex;
          min-height: 30px;
          align-items: center;
          border: 1px solid var(--border-strong);
          border-radius: var(--radius-sm);
          background: var(--surface);
          color: var(--text-muted);
          cursor: pointer;
          font-family: var(--font-sans);
          font-size: 0.75rem;
          font-weight: 500;
          line-height: 1;
          padding: 0 0.65rem;
          transition:
            background-color 0.15s ease,
            border-color 0.15s ease,
            color 0.15s ease;
        }
        .article-copy .copy-code-btn:hover {
          background: var(--surface-muted);
          color: var(--text);
        }
        .article-copy .copy-code-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
          color: var(--text);
        }
        .article-copy .code-wrapper-scroll {
          overflow-x: auto;
          background: var(--code-bg);
          color: var(--text);
          -webkit-overflow-scrolling: touch;
        }
        .article-copy .macos-code-content {
          color: var(--text);
        }
        .article-copy img,
        .article-copy video,
        .article-copy canvas,
        .article-copy svg,
        .article-copy iframe {
          display: block;
          max-width: 100%;
          height: auto;
        }
        .article-copy img {
          border-radius: var(--radius-md);
          border: 1px solid var(--border);
          margin: 1.75rem auto;
        }
        .article-copy figcaption {
          margin-top: -1.1rem;
          margin-bottom: 1.75rem;
          text-align: center;
          font-size: 0.875rem;
          color: var(--text-muted);
        }
        .article-copy img[data-align="left"] {
          margin-left: 0;
          margin-right: auto;
        }
        .article-copy img[data-align="right"] {
          margin-left: auto;
          margin-right: 0;
        }
        .article-copy img[data-align="center"] {
          margin-left: auto;
          margin-right: auto;
        }
        .article-copy .tableWrapper {
          overflow-x: auto;
          margin: 1.75rem 0;
          -webkit-overflow-scrolling: touch;
        }
        .article-copy table {
          display: block;
          width: 100%;
          margin: 1.75rem 0;
          border-collapse: collapse;
          overflow-x: auto;
          font-size: 0.9375rem;
          line-height: 1.55;
          table-layout: auto;
          -webkit-overflow-scrolling: touch;
        }
        .article-copy .tableWrapper table {
          margin: 0;
        }
        .article-copy thead {
          border-bottom: 1px solid var(--border-strong);
        }
        .article-copy th,
        .article-copy td {
          border-bottom: 1px solid var(--border);
          padding: 0.75rem 0.9rem;
          text-align: left;
          vertical-align: top;
        }
        .article-copy th {
          background: var(--surface-muted);
          color: var(--text);
          font-weight: 600;
          font-size: 0.8125rem;
          white-space: nowrap;
        }
        .article-copy td {
          color: var(--text);
        }
        .article-copy td p:last-child,
        .article-copy th p:last-child {
          margin-bottom: 0;
        }
        @media (max-width: 640px) {
          .article-copy {
            font-size: 1rem;
            line-height: 1.75;
          }
          .article-copy h2 {
            font-size: 1.375rem;
            line-height: 1.3;
          }
          .article-copy h3 {
            font-size: 1.125rem;
            line-height: 1.35;
          }
          .article-copy pre code {
            padding: 0.875rem 1rem;
            font-size: 0.8125rem;
          }
          .article-copy table {
            font-size: 0.875rem;
          }
          .article-copy th,
          .article-copy td {
            padding: 0.625rem 0.75rem;
          }
        }
      `}</style>
    </div>
  );
}
