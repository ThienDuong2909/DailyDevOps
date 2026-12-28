import Link from "next/link";
import { PostMeta } from "@/components/blog/home/post-meta";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { Skeleton } from "@/components/shared/skeleton";
import { withLocale } from "@/lib/i18n/config";
import { getImageUrl } from "@/lib/utils";
import type { Post } from "@/types";

interface FeaturedPostProps {
  post: Post | null;
  isLoading?: boolean;
}

export function FeaturedPost({ post, isLoading }: Readonly<FeaturedPostProps>) {
  const locale = useLocale();
  const dictionary = useDictionary();

  if (isLoading) {
    return (
      <div aria-busy="true" className="grid items-center gap-9 md:grid-cols-2">
        <Skeleton className="aspect-[3/2] w-full" />
        <div className="space-y-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
    );
  }

  if (!post) {
    return null;
  }

  const coverUrl = getImageUrl(post.featuredImage);

  return (
    <article
      aria-label={dictionary.blog.featuredArticle}
      className="group relative grid items-center gap-x-9 gap-y-4 md:grid-cols-2"
    >
      {coverUrl ? (
        <div className="brush-photo brush-photo-0 md:-ml-7">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverUrl}
            alt={post.title}
            width={1200}
            height={800}
            loading="lazy"
            decoding="async"
          />
        </div>
      ) : null}

      <div className="flex min-w-0 flex-col gap-3">
        <PostMeta post={post} className="md:text-[0.9375rem]" />

        <h3 className="text-[1.75rem] font-bold leading-tight tracking-tight text-text lg:text-4xl lg:leading-tight">
          <Link
            href={withLocale(`/${post.slug}`, locale)}
            className="after:absolute after:inset-0"
          >
            <span className="ui-link-title">{post.title}</span>
          </Link>
        </h3>

        <p className="line-clamp-3 max-w-[60ch] text-base leading-relaxed text-text-muted md:text-[1.0625rem]">
          {post.excerpt || dictionary.blog.defaultExcerpt}
        </p>
      </div>
    </article>
  );
}
