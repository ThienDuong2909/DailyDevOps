import type { Metadata } from "next";
import { BlogHomeEntry } from "@/components/blog/home/home-entry";
import {
  fetchCategories,
  fetchPublishedPosts,
  fetchPopularPosts,
} from "@/lib/api/server";
import { getRequestLocale } from "@/lib/i18n/server";
import { SITE_URL } from "@/lib/constants/site";
import { buildHomeMetadata } from "@/lib/seo/public-metadata";
import type { Category, Post } from "@/types";

export const metadata: Metadata = buildHomeMetadata("vi", SITE_URL);

export default async function MainHomePage({
  initialPosts,
  initialCategories,
  initialPopularPosts,
}: {
  initialPosts?: Post[];
  initialCategories?: Category[];
  initialPopularPosts?: Post[];
} = {}) {
  const locale = await getRequestLocale();
  const [posts, categories, popularPosts] = await Promise.all([
    initialPosts || fetchPublishedPosts(locale, 12),
    initialCategories || fetchCategories(),
    initialPopularPosts || fetchPopularPosts(locale, 5),
  ]);

  return (
    <BlogHomeEntry
      initialPosts={posts}
      initialCategories={categories}
      initialPopularPosts={popularPosts}
    />
  );
}
