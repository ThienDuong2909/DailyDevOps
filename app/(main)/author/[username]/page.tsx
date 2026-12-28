import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/blog/post-card";
import { normalizeLocale } from "@/lib/i18n/config";
import { getRequestLocale } from "@/lib/i18n/server";
import { getImageUrl } from "@/lib/utils";
import type { Post } from "@/types";

const apiBaseUrl =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001";

interface PublicAuthor {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  bio?: string;
  role: string;
  createdAt: string;
  posts: Post[];
}

async function fetchAuthor(username: string): Promise<PublicAuthor | null> {
  try {
    const response = await fetch(
      `${apiBaseUrl}/api/v1/users/public/${encodeURIComponent(username)}`,
      {
        next: { revalidate: 300 },
      },
    );

    if (!response.ok) {
      return null;
    }

    const json = await response.json();
    return json.data || null;
  } catch {
    return null;
  }
}

function sortPostsNewestFirst(posts: Post[]) {
  return [...posts].sort(
    (left, right) =>
      new Date(right.publishedAt || right.createdAt).getTime() -
      new Date(left.publishedAt || left.createdAt).getTime(),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string; locale?: string }>;
}): Promise<Metadata> {
  const { username, locale } = await params;
  const resolvedLocale = locale
    ? normalizeLocale(locale)
    : await getRequestLocale();
  const author = await fetchAuthor(username);

  if (!author) {
    return {
      title:
        resolvedLocale === "en" ? "Author Not Found" : "Không tìm thấy tác giả",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const authorName = `${author.firstName} ${author.lastName}`;

  return {
    title:
      resolvedLocale === "en"
        ? `${authorName} Author Profile`
        : `Trang tác giả ${authorName}`,
    description:
      author.bio ||
      (resolvedLocale === "en"
        ? `Read published DevOps Daily articles written by ${authorName}.`
        : `Khám phá các bài viết Daily DevOps được viết bởi ${authorName}.`),
    alternates: {
      canonical:
        resolvedLocale === "vi"
          ? `/author/${username}`
          : `/${resolvedLocale}/author/${username}`,
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ username: string; locale?: string }>;
}) {
  const { username, locale } = await params;
  const resolvedLocale = locale
    ? normalizeLocale(locale)
    : await getRequestLocale();
  const author = await fetchAuthor(username);

  if (!author) {
    notFound();
  }

  const authorName = `${author.firstName} ${author.lastName}`;

  const posts = sortPostsNewestFirst(author.posts);
  const copy =
    resolvedLocale === "en"
      ? {
          label: "Author",
          description:
            author.bio ||
            `${authorName} contributes published articles to DevOps Daily.`,
          count: `${posts.length} published articles`,
          emptyTitle: "This author has no public articles yet",
          emptyBody: "When new posts are published, they will appear here.",
        }
      : {
          label: "Tác giả",
          description:
            author.bio ||
            `${authorName} đang đóng góp các bài viết cho DevOps Daily.`,
          count: `${posts.length} bài viết đã xuất bản`,
          emptyTitle: "Tác giả này chưa có bài viết công khai",
          emptyBody:
            "Khi bài viết mới được publish, chúng sẽ hiển thị tại đây.",
        };

  return (
    <div className="flex w-full max-w-[1056px] flex-col gap-10 pb-8">
      <section className="brush-rule pb-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center">
          <div className="brush-blob flex size-24 shrink-0 items-center justify-center font-mono text-xl font-semibold text-text">
            {author.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={getImageUrl(author.avatar)}
                alt={authorName}
                width={80}
                height={80}
                className="h-full w-full object-cover"
              />
            ) : (
              `${author.firstName?.[0] || ""}${author.lastName?.[0] || ""}`
            )}
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
              {copy.label}
            </p>
            <h1 className="mt-2 text-[clamp(1.875rem,4vw,2.5rem)] font-bold leading-[1.18] tracking-[-0.015em] text-text">
              {authorName}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
              {copy.description}
            </p>
          </div>
          <div className="text-sm text-text-faint tabular-nums">
            {copy.count}
          </div>
        </div>
      </section>

      {posts.length === 0 ? (
        <div className="ui-panel px-6 py-12 text-center">
          <h2 className="text-base font-semibold text-text">
            {copy.emptyTitle}
          </h2>
          <p className="mt-2 text-sm text-text-muted">{copy.emptyBody}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
