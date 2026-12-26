import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { NewsletterSignupForm } from "@/components/blog/newsletter-signup-form";
import type { SiteLocale } from "@/lib/i18n/config";
import { withLocale } from "@/lib/i18n/config";

export type NewsletterPageContentProps = {
  locale?: SiteLocale;
};

const englishCopy = {
  breadcrumbHome: "Home",
  eyebrow: "Newsletter",
  title: "Weekly notes for engineers shipping real infrastructure",
  intro:
    "DevOps Daily curates practical lessons on Kubernetes, CI/CD, observability, platform engineering, and production operations. Every issue is built to be skim-friendly and useful on the same day you read it.",
  pills: ["Weekly delivery", "Practical links", "Unsubscribe anytime"],
  joinTitle: "Join the list",
  joinBody:
    "Subscribe for new articles, curated tooling, and operator-grade workflows.",
  buttonLabel: "Join newsletter",
  helperText: "We only send useful updates and product-worthy writeups.",
  whatYouGet: "What you get",
  conciseTitle: "Concise operator updates",
  conciseBody:
    "Shipping notes on pipelines, reliability, incident learnings, deployment patterns, and tooling decisions worth copying.",
  readingModes: "Reading modes",
  rssTitle: "Email and RSS together",
  rssBody:
    "Prefer feed readers? Use the site RSS feed for every published post and keep the newsletter for weekly highlights.",
  rssCta: "Open RSS feed",
  subscriberControl: "Subscriber control",
  leaveTitle: "Leave anytime",
  leaveBody:
    "Every subscriber gets an unsubscribe token in the backend model, so the flow is already ready for a one-click opt-out experience.",
};

const vietnameseCopy = {
  breadcrumbHome: "Trang chủ",
  eyebrow: "Bản tin",
  title: "Ghi chú hàng tuần cho kỹ sư đang vận hành hạ tầng thực tế",
  intro:
    "Daily DevOps chọn lọc những bài học thực dụng về Kubernetes, CI/CD, observability, platform engineering và vận hành production. Mỗi số đều được viết ngắn gọn, dễ lướt và có thể áp dụng ngay trong ngày bạn đọc.",
  pills: ["Gửi hàng tuần", "Liên kết thực dụng", "Hủy đăng ký bất cứ lúc nào"],
  joinTitle: "Tham gia danh sách",
  joinBody:
    "Đăng ký để nhận bài mới, công cụ đáng chú ý và workflow dành cho người vận hành hệ thống.",
  buttonLabel: "Nhận bản tin",
  helperText:
    "Chúng mình chỉ gửi các cập nhật hữu ích và các bài viết đủ chất lượng để đọc thật.",
  whatYouGet: "Bạn nhận được gì",
  conciseTitle: "Cập nhật ngắn gọn cho operator",
  conciseBody:
    "Các ghi chú về pipeline, độ tin cậy, bài học từ sự cố, mẫu triển khai và những quyết định công cụ đáng để học theo.",
  readingModes: "Cách theo dõi",
  rssTitle: "Email và RSS cùng lúc",
  rssBody:
    "Nếu bạn thích feed reader, hãy dùng RSS của site để theo dõi mọi bài viết mới và giữ newsletter cho phần tổng hợp hàng tuần.",
  rssCta: "Mở RSS feed",
  subscriberControl: "Quyền chủ động của người đăng ký",
  leaveTitle: "Rời đi bất cứ lúc nào",
  leaveBody:
    "Mỗi subscriber đều có unsubscribe token trong backend, nên luồng hủy đăng ký một chạm đã sẵn sàng khi bạn cần.",
};

export function NewsletterPageContent({
  locale = "vi",
}: Readonly<NewsletterPageContentProps>) {
  const copy = locale === "en" ? englishCopy : vietnameseCopy;

  return (
    <div className="flex w-full max-w-[1056px] flex-col gap-12 pb-8">
      {/* ── Editorial Header + Quiet Signup Form ── */}
      <section className="grid gap-10 border-b border-border pb-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-12">
        <div className="space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-text-muted"
          >
            <Link
              href={withLocale("/", locale)}
              className="rounded transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {copy.breadcrumbHome}
            </Link>
            <ChevronRight
              className="size-3.5 text-text-faint"
              aria-hidden="true"
            />
            <span className="font-medium text-text" aria-current="page">
              {copy.eyebrow}
            </span>
          </nav>

          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            {copy.eyebrow}
          </p>

          <h1 className="max-w-[22ch] text-[clamp(1.875rem,4vw,2.625rem)] font-bold leading-[1.18] tracking-[-0.015em] text-text">
            {copy.title}
          </h1>

          <p className="max-w-[60ch] text-base leading-[1.7] text-text-muted">
            {copy.intro}
          </p>

          <ul className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-sm text-text-faint">
            {copy.pills.map((pill, idx) => (
              <li key={pill} className="inline-flex items-center gap-3">
                {idx > 0 ? <span aria-hidden="true">·</span> : null}
                <span>{pill}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-md border border-border bg-surface p-6">
          <h2 className="text-lg font-semibold tracking-tight text-text">
            {copy.joinTitle}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
            {copy.joinBody}
          </p>
          <NewsletterSignupForm
            buttonLabel={copy.buttonLabel}
            className="mt-5"
            helperText={copy.helperText}
            showLabels
            stacked
            tone="surface"
          />
        </div>
      </section>

      {/* ── Three Quiet Pillars ── */}
      <section className="grid gap-8 md:grid-cols-3 md:gap-10">
        <article className="space-y-2.5 border-t border-border pt-6 md:border-t-0 md:pt-0">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            {copy.whatYouGet}
          </p>
          <h2 className="text-lg font-semibold tracking-tight text-text">
            {copy.conciseTitle}
          </h2>
          <p className="text-sm leading-relaxed text-text-muted">
            {copy.conciseBody}
          </p>
        </article>

        <article className="space-y-2.5 border-t border-border pt-6 md:border-t-0 md:pt-0">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            {copy.readingModes}
          </p>
          <h2 className="text-lg font-semibold tracking-tight text-text">
            {copy.rssTitle}
          </h2>
          <p className="text-sm leading-relaxed text-text-muted">
            {copy.rssBody}
          </p>
          <Link
            className="inline-flex min-h-[36px] items-center rounded text-sm font-medium text-accent underline underline-offset-4 transition-colors duration-150 hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            href={withLocale("/rss.xml", locale)}
          >
            {copy.rssCta} →
          </Link>
        </article>

        <article className="space-y-2.5 border-t border-border pt-6 md:border-t-0 md:pt-0">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            {copy.subscriberControl}
          </p>
          <h2 className="text-lg font-semibold tracking-tight text-text">
            {copy.leaveTitle}
          </h2>
          <p className="text-sm leading-relaxed text-text-muted">
            {copy.leaveBody}
          </p>
        </article>
      </section>
    </div>
  );
}
