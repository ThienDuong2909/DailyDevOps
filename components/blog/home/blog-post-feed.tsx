import Link from "next/link";
import { PostTile } from "@/components/blog/home/post-tile";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { Skeleton } from "@/components/shared/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { withLocale } from "@/lib/i18n/config";
import type { Post } from "@/types";

interface BlogPostFeedProps {
  isLoading: boolean;
  posts: readonly Post[];
}

const HOME_POST_LIMIT = 9;
// Các bài sau số này chỉ hiện tiêu đề, không tải thêm ảnh
const TILE_LIMIT = 6;
const GRID_CLASS =
  "grid grid-cols-1 gap-x-8 gap-y-11 sm:grid-cols-2 lg:grid-cols-3";

export function BlogPostFeed({
  isLoading,
  posts,
}: Readonly<BlogPostFeedProps>) {
  const locale = useLocale();
  const dictionary = useDictionary();

  if (isLoading) {
    return (
      <div aria-busy="true" className={GRID_CLASS}>
        {Array.from({ length: TILE_LIMIT }, (_, index) => (
          <div key={index} className="space-y-2.5">
            <Skeleton className="aspect-[3/2] w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-3.5 w-32" />
          </div>
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="py-6">
        <h3 className="text-lg font-semibold text-text">
          {dictionary.blog.noTopicPostsTitle}
        </h3>
        <p className="mt-2 text-text-muted">
          {dictionary.blog.noTopicPostsBody}
        </p>
      </div>
    );
  }

  const olderPosts = posts.slice(TILE_LIMIT, HOME_POST_LIMIT);

  return (
    <>
      <div className={GRID_CLASS}>
        {posts.slice(0, TILE_LIMIT).map((post, index) => (
          <PostTile key={post.id} post={post} index={index} />
        ))}
      </div>

      {olderPosts.length > 0 ? (
        <ul className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {olderPosts.map((post) => (
            <li key={post.id}>
              <Link
                href={withLocale(`/${post.slug}`, locale)}
                className="group block py-2"
              >
                <span className="block text-sm font-semibold text-accent">
                  {post.category?.name || "General"}
                </span>
                <span className="ui-link-title font-semibold leading-relaxed text-text">
                  {post.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <Link
        href={withLocale("/category", locale)}
        className={buttonVariants({ variant: "outline" })}
      >
        {dictionary.blog.viewAllPosts}
      </Link>
    </>
  );
}
