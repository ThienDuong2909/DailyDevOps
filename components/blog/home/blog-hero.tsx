import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { Skeleton } from "@/components/shared/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { cn, getImageUrl } from "@/lib/utils";
import { withLocale } from "@/lib/i18n/config";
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
      <section className="@container w-full">
        <div className="relative flex flex-col-reverse gap-6 overflow-hidden rounded-3xl border border-gray-200/80 bg-surface-light/80 p-6 shadow-sm backdrop-blur-md dark:border-gray-800/80 dark:bg-surface-dark/80 md:grid md:grid-cols-[1.1fr_0.9fr] md:p-8 lg:p-10">
          <div className="flex flex-col justify-center gap-5">
            <Skeleton className="h-7 w-40 rounded-full" />
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-5 w-full max-w-2xl" />
              <Skeleton className="h-5 w-2/3 max-w-2xl" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="flex items-center gap-4 pt-2">
              <Skeleton className="h-12 w-36 rounded-xl" />
              <Skeleton className="h-12 w-44 rounded-xl" />
            </div>
          </div>
          <Skeleton className="aspect-video w-full md:aspect-auto md:h-full rounded-2xl" />
        </div>
      </section>
    );
  }

  if (!post) {
    return null;
  }

  return (
    <section className="@container w-full">
      <div className="relative flex flex-col-reverse gap-6 overflow-hidden rounded-3xl border border-gray-200/80 bg-surface-light/80 p-6 shadow-sm backdrop-blur-md dark:border-gray-800/80 dark:bg-surface-dark/80 md:grid md:grid-cols-[1.1fr_0.9fr] md:p-8 lg:p-10">
        <div
          className="pointer-events-none absolute -right-20 -top-20 size-60 rounded-full opacity-30 blur-3xl"
          style={{ background: "var(--primary-glow-theme)" }}
        />
        <div className="relative z-10 flex flex-col justify-center gap-5">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-500">
            <Sparkles className="size-4" />
            {dictionary.blog.featuredArticle}
          </div>
          <div className="space-y-3">
            <h1 className="text-3xl font-black leading-tight tracking-[-0.04em] text-text-main dark:text-white md:text-4xl lg:text-5xl">
              {post.title}
            </h1>
            <p className="max-w-2xl text-base leading-7 text-text-sub dark:text-gray-400 md:text-lg">
              {post.excerpt || dictionary.blog.defaultExcerpt}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-text-sub dark:text-gray-400">
            <span>
              {new Date(post.publishedAt || post.createdAt).toLocaleDateString(
                locale === "en" ? "en-US" : "vi-VN",
                {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  timeZone: "Asia/Ho_Chi_Minh",
                },
              )}
            </span>
            <span className="size-1 rounded-full bg-current opacity-40" />
            <span>
              {post.readingTime || 5} {dictionary.blog.minRead}
            </span>
            <span className="size-1 rounded-full bg-current opacity-40" />
            <span>{post.category?.name || "General"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href={withLocale(`/${post.slug}`, locale)}
              className={cn(
                buttonVariants({ size: "lg" }),
                "gap-2 rounded-xl px-6",
              )}
            >
              {dictionary.blog.readArticle}
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href={withLocale("/category", locale)}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "rounded-xl border-[var(--border-soft-theme)] px-5",
              )}
            >
              {dictionary.common.browseArticles}
            </Link>
          </div>
        </div>
        <div className="relative z-10 h-full overflow-hidden rounded-2xl border border-gray-100/80 shadow-lg dark:border-gray-800/80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getImageUrl(post.featuredImage)}
            alt={post.title}
            width={1200}
            height={675}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="aspect-video w-full md:aspect-auto md:h-full object-cover transition-transform duration-700 hover:scale-105"
          />
        </div>
      </div>
    </section>
  );
}
