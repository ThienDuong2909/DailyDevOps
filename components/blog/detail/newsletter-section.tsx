"use client";

import Link from "next/link";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { buttonVariants } from "@/components/ui/button";
import { withLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/**
 * Quiet editorial newsletter CTA section displayed at the bottom of articles.
 */
export function NewsletterSection() {
  const locale = useLocale();
  const dictionary = useDictionary();
  const isVi = locale === "vi";

  return (
    <section
      aria-label={dictionary.blog.newsletterCtaTitle}
      className="mt-12 rounded-md border border-border bg-surface p-6 sm:p-8"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
        {isVi ? "Tiếp tục cập nhật" : "Continue learning"}
      </p>
      <h2 className="mt-2 text-xl font-bold tracking-tight text-text sm:text-2xl">
        {isVi
          ? "Nhận ghi chú kỹ thuật mới qua email"
          : "Get the next production-ready note in your inbox"}
      </h2>
      <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-text-muted">
        {isVi
          ? "Đăng ký nhận bản tin hằng tuần về Kubernetes, CI/CD, observability và vận hành hệ thống thực tế, ngắn gọn và không spam."
          : "Subscribe to Daily DevOps for practical writeups on Kubernetes, CI/CD, observability, and operating real systems without noise."}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Link
          href={withLocale("/newsletter", locale)}
          className={cn(buttonVariants({ variant: "default" }))}
        >
          {isVi ? "Đăng ký bản tin" : "Join the newsletter"}
        </Link>
        <Link
          href={withLocale("/category", locale)}
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          {dictionary.common.browseArticles}
        </Link>
      </div>
    </section>
  );
}
