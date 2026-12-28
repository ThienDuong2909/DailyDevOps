import Link from "next/link";
import { PipelineScene } from "@/components/blog/home/pipeline-scene";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { buttonVariants } from "@/components/ui/button";
import { withLocale } from "@/lib/i18n/config";
import type { Category, Post } from "@/types";

interface BlogHeroProps {
  post: Post | null;
  categories: readonly Category[];
}

export function BlogHero({ post, categories }: Readonly<BlogHeroProps>) {
  const locale = useLocale();
  const dictionary = useDictionary();
  const copy = dictionary.home;

  return (
    <section className="grid grid-cols-1 gap-x-10 gap-y-8 pt-4 md:pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center">
      <div className="flex min-w-0 flex-col gap-6 [html.no-3d_&]:lg:col-span-2">
        <h1 className="text-balance text-[clamp(2.375rem,5vw,3.5rem)] font-bold leading-[1.12] tracking-tight text-text">
          {copy.heroTitle} <span className="brush-mark">{copy.heroAccent}</span>
        </h1>

        <p className="max-w-[52ch] text-base leading-relaxed text-text-muted md:text-lg md:leading-relaxed">
          {copy.heroBody}
        </p>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-1">
          <Link
            href={
              post
                ? withLocale(`/${post.slug}`, locale)
                : withLocale("/category", locale)
            }
            className={buttonVariants({ variant: "default" })}
          >
            {copy.readLatest}
          </Link>
          <Link
            href={withLocale("/category", locale)}
            className={buttonVariants({ variant: "outline" })}
          >
            {dictionary.common.browseArticles}
          </Link>
        </div>
      </div>

      <PipelineScene categories={categories} />
    </section>
  );
}
