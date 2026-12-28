import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FolderOpen, Search } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Divider } from "@/components/ui/divider";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getRequestLocale } from "@/lib/i18n/server";
import { buildNotFoundMetadata } from "@/lib/seo/public-metadata";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildNotFoundMetadata("vi");

export default async function NotFoundPage() {
  const locale = await getRequestLocale();
  const isVi = locale === "vi";

  return (
    <div className="brush flex min-h-screen w-full flex-col bg-bg text-text">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:inline-flex focus:min-h-[44px] focus:items-center focus:bg-action focus:px-4 focus:text-sm focus:font-semibold focus:text-white"
      >
        {isVi ? "Chuyển đến nội dung chính" : "Skip to main content"}
      </a>

      <header className="h-16 w-full bg-bg">
        <Container className="flex h-full items-center justify-between">
          <Link
            href="/"
            className="group inline-flex min-h-[44px] items-center gap-2.5 py-1 text-text"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.webp"
              alt=""
              width={32}
              height={32}
              decoding="async"
              className="size-8 shrink-0 object-contain"
            />
            <span className="ui-link-title py-1 text-base font-bold tracking-tight text-text">
              Daily <span className="text-accent">DevOps</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link href="/search" className="ui-tab min-h-[40px] gap-2">
              <Search
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{isVi ? "Tìm kiếm" : "Search"}</span>
            </Link>
            <ThemeToggle locale={locale} />
          </div>
        </Container>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 items-center py-16 focus:outline-none md:py-24"
      >
        <Container size="article">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            HTTP 404
          </p>

          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-text sm:text-4xl">
            {isVi ? "Không tìm thấy trang" : "Page not found"}
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-text-muted">
            {isVi
              ? "Đường dẫn bạn truy cập không tồn tại, đã được di chuyển hoặc bài viết không còn công khai. Hãy quay về trang chủ hoặc tìm theo từ khóa."
              : "The page you requested does not exist, was moved, or is no longer publicly available. Return to the homepage or search the archive."}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className={cn(buttonVariants({ variant: "default" }))}
            >
              <ArrowLeft
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{isVi ? "Về trang chủ" : "Back to home"}</span>
            </Link>

            <Link
              href="/search"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <Search
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{isVi ? "Tìm kiếm bài viết" : "Search articles"}</span>
            </Link>

            <Link
              href="/category"
              className={cn(buttonVariants({ variant: "ghost" }))}
            >
              <FolderOpen
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{isVi ? "Tất cả bài viết" : "Browse all articles"}</span>
            </Link>
          </div>

          <Divider className="my-10" />

          <p className="font-mono text-xs text-text-faint">
            {isVi
              ? "Mã trạng thái: 404 Not Found · dailydevops.blog"
              : "Status: 404 Not Found · dailydevops.blog"}
          </p>
        </Container>
      </main>

      <footer className="bg-bg py-6">
        <Container className="flex flex-col items-start justify-between gap-2 text-xs text-text-faint sm:flex-row sm:items-center">
          <span>© 2026 Daily DevOps</span>
          <div className="flex items-center gap-4">
            <Link
              href="/category"
              className="ui-link-quiet inline-flex min-h-[40px] items-center"
            >
              {isVi ? "Bài viết" : "Articles"}
            </Link>
            <Link
              href="/search"
              className="ui-link-quiet inline-flex min-h-[40px] items-center"
            >
              {isVi ? "Tìm kiếm" : "Search"}
            </Link>
            <Link
              href="/about"
              className="ui-link-quiet inline-flex min-h-[40px] items-center"
            >
              {isVi ? "Giới thiệu" : "About"}
            </Link>
          </div>
        </Container>
      </footer>
    </div>
  );
}
