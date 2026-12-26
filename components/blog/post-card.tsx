"use client";

import Link from "next/link";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { withLocale } from "@/lib/i18n/config";
import { cn, getImageUrl } from "@/lib/utils";
import type { Post } from "@/types";

export interface PostCardProps {
  post: Post;
  imageClassName?: string;
  variant?: "card" | "row";
}

function formatPublishedLabel(post: Post, locale: string) {
  const candidate = post.publishedAt || post.createdAt || post.updatedAt;

  if (!candidate) {
    return locale === "en" ? "Recently" : "Gần đây";
  }

  const parsed = new Date(candidate);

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

export function PostCard({
  post,
  imageClassName,
  variant = "card",
}: PostCardProps) {
  const locale = useLocale();
  const dictionary = useDictionary();
  const categoryName = post.category?.name || "General";
  const categoryHref = post.category?.slug
    ? withLocale(`/category/${post.category.slug}`, locale)
    : withLocale("/category", locale);
  const articleHref = withLocale(`/${post.slug}`, locale);
  const publishedLabel = formatPublishedLabel(post, locale);
  const readingTime = post.readingTime || 5;
  const imageUrl = getImageUrl(post.featuredImage);

  if (variant === "row") {
    return (
      <article className="group py-6 first:pt-2">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div>
              <Link
                href={categoryHref}
                className="inline-block rounded text-xs font-semibold uppercase tracking-[0.06em] text-accent transition-colors duration-150 hover:text-accent-hover hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                {categoryName}
              </Link>
            </div>

            <h3 className="text-lg font-semibold leading-snug tracking-tight text-text sm:text-[1.1875rem]">
              <Link
                href={articleHref}
                className="rounded transition-colors duration-150 hover:text-accent hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                {post.title}
              </Link>
            </h3>

            {post.excerpt ? (
              <p className="line-clamp-2 max-w-[65ch] text-sm leading-relaxed text-text-muted">
                {post.excerpt}
              </p>
            ) : null}

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-faint tabular-nums">
              <time dateTime={post.publishedAt || post.createdAt || undefined}>
                {publishedLabel}
              </time>
              <span aria-hidden="true">·</span>
              <span>
                {readingTime} {dictionary.blog.minRead}
              </span>
            </div>
          </div>

          {imageUrl ? (
            <div
              className={cn(
                "aspect-[16/9] w-full shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted sm:w-44 md:w-48",
                imageClassName,
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={post.title}
                width={320}
                height={180}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          ) : null}
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-md border border-border bg-surface transition-colors duration-150 hover:border-border-strong">
      {imageUrl ? (
        <div
          className={cn(
            "aspect-[16/9] w-full overflow-hidden border-b border-border bg-surface-muted",
            imageClassName,
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={post.title}
            width={640}
            height={360}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        <div>
          <Link
            href={categoryHref}
            className="inline-block rounded text-xs font-semibold uppercase tracking-[0.06em] text-accent transition-colors duration-150 hover:text-accent-hover hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            {categoryName}
          </Link>
        </div>

        <h3 className="line-clamp-2 text-base font-semibold leading-snug tracking-tight text-text">
          <Link
            href={articleHref}
            className="rounded transition-colors duration-150 hover:text-accent hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            {post.title}
          </Link>
        </h3>

        {post.excerpt ? (
          <p className="line-clamp-2 text-sm leading-relaxed text-text-muted">
            {post.excerpt}
          </p>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-2 text-xs text-text-faint tabular-nums">
          <time dateTime={post.publishedAt || post.createdAt || undefined}>
            {publishedLabel}
          </time>
          <span aria-hidden="true">·</span>
          <span>
            {readingTime} {dictionary.blog.minRead}
          </span>
        </div>
      </div>
    </article>
  );
}
