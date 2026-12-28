import Link from "next/link";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { withLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import type { Post } from "@/types";

/** Dòng phụ của một bài: chuyên mục, ngày đăng, thời gian đọc. */
export function PostMeta({
  post,
  className,
}: Readonly<{ post: Post; className?: string }>) {
  const locale = useLocale();
  const dictionary = useDictionary();
  const publishedAt = post.publishedAt || post.createdAt;

  return (
    <p className={cn("text-sm text-text-muted tabular-nums", className)}>
      <Link
        href={withLocale(
          post.category?.slug ? `/category/${post.category.slug}` : "/category",
          locale,
        )}
        // Nằm trên lớp link phủ cả thẻ
        className="ui-link-quiet relative z-10 inline-block py-1 font-semibold text-accent"
      >
        {post.category?.name || "General"}
      </Link>
      {", "}
      <time dateTime={publishedAt || undefined}>
        {new Date(publishedAt).toLocaleDateString(
          locale === "en" ? "en-US" : "vi-VN",
          {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "Asia/Ho_Chi_Minh",
          },
        )}
      </time>
      {`, ${post.readingTime || 5} ${dictionary.blog.minRead}`}
    </p>
  );
}
