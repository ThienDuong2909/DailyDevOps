import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PostCard } from "@/components/blog/post-card";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { SectionHeading } from "@/components/shared/section-heading";
import { Skeleton } from "@/components/shared/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { withLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import type { Post } from "@/types";

interface BlogPostFeedProps {
  isFallback?: boolean;
  isLoading: boolean;
  posts: readonly Post[];
}

const HOME_POST_LIMIT = 9;

export function BlogPostFeed({
  isLoading,
  posts,
}: Readonly<BlogPostFeedProps>) {
  const locale = useLocale();
  const dictionary = useDictionary();
  const visiblePosts = posts.slice(0, HOME_POST_LIMIT);
  const hasMorePosts = posts.length > HOME_POST_LIMIT;

  if (isLoading) {
    return (
      <section className="space-y-4" aria-busy="true">
        <SectionHeading title={dictionary.blog.recentPosts} />
        <div className="divide-y divide-border border-t border-border">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
            >
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-3.5 w-24 rounded" />
                <Skeleton className="h-5 w-full rounded" />
                <Skeleton className="h-5 w-3/4 rounded" />
                <Skeleton className="h-4 w-5/6 rounded" />
                <Skeleton className="h-3.5 w-32 rounded" />
              </div>
              <Skeleton className="aspect-[16/9] w-full shrink-0 rounded-md sm:w-44 md:w-48" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <SectionHeading
        title={dictionary.blog.recentPosts}
        action={
          <Link
            href={withLocale("/category", locale)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded text-sm font-medium text-accent transition-colors duration-150 hover:text-accent-hover hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <span>{dictionary.blog.viewAll}</span>
            <ArrowRight
              className="size-4"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        }
      />

      {posts.length === 0 ? (
        <div className="rounded-md border border-border bg-surface p-8 text-center">
          <h3 className="text-base font-semibold text-text">
            {dictionary.blog.noTopicPostsTitle}
          </h3>
          <p className="mt-2 text-sm text-text-muted">
            {dictionary.blog.noTopicPostsBody}
          </p>
        </div>
      ) : (
        <>
          <div className="divide-y divide-border border-t border-border">
            {visiblePosts.map((post) => (
              <PostCard key={post.id} post={post} variant="row" />
            ))}
          </div>

          {hasMorePosts ? (
            <div className="border-t border-border pt-6">
              <Link
                href={withLocale("/category", locale)}
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                <span>{dictionary.blog.viewAllPosts}</span>
                <ArrowRight
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
