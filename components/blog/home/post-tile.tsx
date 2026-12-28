import Link from "next/link";
import { PostMeta } from "@/components/blog/home/post-meta";
import { useLocale } from "@/components/i18n/locale-provider";
import { photoShape } from "@/components/ui/brush/photo-shape";
import { withLocale } from "@/lib/i18n/config";
import { cn, getImageUrl } from "@/lib/utils";
import type { Post } from "@/types";

/** Một bài viết: ảnh nằm trong vệt bút, `index` chọn dáng vệt. */
export function PostTile({
  post,
  index,
}: Readonly<{ post: Post; index: number }>) {
  const locale = useLocale();
  const imageUrl = getImageUrl(post.featuredImage);

  return (
    <article className="group relative flex flex-col gap-2">
      {imageUrl ? (
        <div className={cn("-ml-2.5 mb-1", photoShape(index))}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={post.title}
            width={600}
            height={400}
            loading="lazy"
            decoding="async"
          />
        </div>
      ) : null}

      <h3 className="text-xl font-semibold leading-normal tracking-tight text-text">
        <Link
          href={withLocale(`/${post.slug}`, locale)}
          className="after:absolute after:inset-0"
        >
          <span className="ui-link-title">{post.title}</span>
        </Link>
      </h3>
      <PostMeta post={post} />
    </article>
  );
}
