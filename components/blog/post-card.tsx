"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { withLocale } from "@/lib/i18n/config";
import { cn, getImageUrl } from "@/lib/utils";
import type { Post } from "@/types";

export interface PostCardProps {
  post: Post;
  imageClassName?: string;
  variant?: "card" | "row";
  highlightQuery?: string;
}

function normalizeForMatch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

function renderHighlightedText(text: string, query?: string): ReactNode {
  const trimmed = query?.trim();
  if (!trimmed || !text) {
    return text;
  }

  const tokens = Array.from(
    new Set(
      normalizeForMatch(trimmed)
        .split(/\s+/)
        .filter((token) => token.length >= 2),
    ),
  );

  if (tokens.length === 0) {
    return text;
  }

  // Map each character index of the original string to its normalized form
  // while tracking original string offsets so Vietnamese diacritics stay intact.
  const chars = Array.from(text);
  const normChars: string[] = [];
  const origIndices: number[] = [];

  let offset = 0;
  for (const ch of chars) {
    const norm = normalizeForMatch(ch);
    for (let i = 0; i < norm.length; i += 1) {
      normChars.push(norm[i]);
      origIndices.push(offset);
    }
    offset += ch.length;
  }
  const normalizedText = normChars.join("");

  const ranges: Array<[number, number]> = [];
  for (const token of tokens) {
    let startIdx = 0;
    while (startIdx < normalizedText.length) {
      const found = normalizedText.indexOf(token, startIdx);
      if (found === -1) break;
      const origStart = origIndices[found];
      const lastNormIdx = found + token.length - 1;
      const origEndCharStart = origIndices[lastNormIdx];
      // Find the full UTF-16 length of the ending character
      let origEnd = origEndCharStart + 1;
      while (
        origEnd < text.length &&
        origIndices.indexOf(origEnd) === -1 &&
        origEnd - origEndCharStart < 4
      ) {
        origEnd += 1;
      }
      ranges.push([origStart, Math.min(origEnd, text.length)]);
      startIdx = found + token.length;
    }
  }

  if (ranges.length === 0) {
    return text;
  }

  ranges.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [ranges[0]];
  for (let i = 1; i < ranges.length; i += 1) {
    const prev = merged[merged.length - 1];
    const curr = ranges[i];
    if (curr[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      merged.push(curr);
    }
  }

  const nodes: ReactNode[] = [];
  let cursor = 0;
  merged.forEach(([start, end], idx) => {
    if (start > cursor) {
      nodes.push(text.slice(cursor, start));
    }
    nodes.push(
      <mark
        key={`${start}-${end}-${idx}`}
        className="rounded-sm bg-accent-soft px-0.5 text-text"
      >
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
  });

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes;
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
  highlightQuery,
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
                {renderHighlightedText(post.title, highlightQuery)}
              </Link>
            </h3>

            {post.excerpt ? (
              <p className="line-clamp-2 max-w-[65ch] text-sm leading-relaxed text-text-muted">
                {renderHighlightedText(post.excerpt, highlightQuery)}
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
                "relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted sm:w-44 md:w-48",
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
                className="absolute inset-0 h-full w-full object-cover"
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
            "relative aspect-[16/9] w-full overflow-hidden border-b border-border bg-surface-muted",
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
            className="absolute inset-0 h-full w-full object-cover"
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
            {renderHighlightedText(post.title, highlightQuery)}
          </Link>
        </h3>

        {post.excerpt ? (
          <p className="line-clamp-2 text-sm leading-relaxed text-text-muted">
            {renderHighlightedText(post.excerpt, highlightQuery)}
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
