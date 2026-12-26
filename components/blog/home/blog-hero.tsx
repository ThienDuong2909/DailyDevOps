import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { Skeleton } from "@/components/shared/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { withLocale } from "@/lib/i18n/config";
import { cn, getImageUrl } from "@/lib/utils";
import type { Post } from "@/types";

interface BlogHeroProps {
  post: Post | null;
  isLoading?: boolean;
}

export function BlogHero({ post, isLoading }: BlogHeroProps) {
  const locale = useLocale();
  const dictionary = useDictionary();

  if (isLoading) {
    return (
      <section className="w-full py-2 md:py-4" aria-busy="true">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-10">
          <div className="flex flex-col gap-4">
            <Skeleton className="h-4 w-44 rounded" />
            <div className="space-y-2.5">
              <Skeleton className="h-9 w-full rounded" />
              <Skeleton className="h-9 w-3/4 rounded" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-full max-w-xl rounded" />
              <Skeleton className="h-4 w-5/6 max-w-xl rounded" />
            </div>
            <Skeleton className="h-4 w-40 rounded" />
            <div className="flex items-center gap-3 pt-1">
              <Skeleton className="h-10 w-32 rounded" />
              <Skeleton className="h-10 w-36 rounded" />
            </div>
          </div>
          <Skeleton className="aspect-[16/9] w-full rounded-md" />
        </div>
      </section>
    );
  }

  if (!post) {
    return null;
  }

  const articleHref = withLocale(`/${post.slug}`, locale);
  const categoryName = post.category?.name || "General";
  const categoryHref = post.category?.slug
    ? withLocale(`/category/${post.category.slug}`, locale)
    : withLocale("/category", locale);
  const coverUrl = getImageUrl(post.featuredImage);
  const formattedDate = new Date(
    post.publishedAt || post.createdAt,
  ).toLocaleDateString(locale === "en" ? "en-US" : "vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  });

  return (
    <section
      aria-label={dictionary.blog.featuredArticle}
      className="w-full py-2 md:py-4"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-10">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em]">
            <Link
              href={categoryHref}
              className="rounded text-accent transition-colors duration-150 hover:text-accent-hover hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              {categoryName}
            </Link>
            <span className="text-text-faint" aria-hidden="true">
              ·
            </span>
            <span className="text-text-faint">
              {dictionary.blog.featuredArticle}
            </span>
          </div>

          <h1 className="text-[clamp(1.875rem,4vw,2.625rem)] font-bold leading-[1.15] tracking-tight text-text">
            <Link
              href={articleHref}
              className="rounded transition-colors duration-150 hover:text-accent hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              {post.title}
            </Link>
          </h1>

          <p className="max-w-[60ch] text-base leading-relaxed text-text-muted">
            {post.excerpt || dictionary.blog.defaultExcerpt}
          </p>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-text-muted tabular-nums">
            <time dateTime={post.publishedAt || post.createdAt || undefined}>
              {formattedDate}
            </time>
            <span className="text-text-faint" aria-hidden="true">
              ·
            </span>
            <span>
              {post.readingTime || 5} {dictionary.blog.minRead}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={articleHref}
              className={cn(buttonVariants({ variant: "default" }))}
            >
              <span>{dictionary.blog.readArticle}</span>
              <ArrowRight
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>
            <Link
              href={withLocale("/category", locale)}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              {dictionary.common.browseArticles}
            </Link>
          </div>
        </div>

        {coverUrl ? (
          <div className="overflow-hidden rounded-md border border-border bg-surface-muted">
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
          </div>
        ) : null}
      </div>
    </section>
  );
}
