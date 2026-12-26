import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { SiteLocale } from "@/lib/i18n/config";
import { withLocale } from "@/lib/i18n/config";

export type AboutPageContentProps = {
  locale?: SiteLocale;
};

const englishCopy = {
  breadcrumbHome: "Home",
  eyebrow: "About DevOps Daily",
  title: "A publication for teams running production systems with intent",
  intro:
    "DevOps Daily exists to turn infrastructure experience into readable, practical guidance. We cover the systems work behind reliable delivery: build pipelines, cluster operations, observability, automation, and the engineering habits that keep teams shipping.",
  readArticles: "Read articles",
  joinNewsletter: "Join newsletter",
  focusAreas: "Focus areas",
  editorialValue: "Editorial value",
  workWithUs: "Work with us",
  workTitle: "Have an idea, pitch, or partnership conversation?",
  workBody:
    "Use the contact page as the front door for guest posts, collaboration, and feedback from the DevOps community.",
  contactCta: "Contact DevOps Daily",
  editorialValues: [
    {
      title: "Operational clarity",
      description:
        "We prefer concrete examples, real tradeoffs, and writeups that help teams ship with less ambiguity.",
    },
    {
      title: "Hands-on systems thinking",
      description:
        "Every topic is grounded in the day-to-day work of pipelines, incidents, Kubernetes clusters, and platform engineering.",
    },
    {
      title: "Useful over performative",
      description:
        "The goal is not noise or trend-chasing. The goal is practical guidance that saves engineering time.",
    },
  ],
  coverageAreas: [
    "CI/CD pipelines and release automation",
    "Kubernetes operations and platform tooling",
    "Observability, alerting, and incident response",
    "Cloud infrastructure, IaC, and reliability patterns",
  ],
};

const vietnameseCopy = {
  breadcrumbHome: "Trang chủ",
  eyebrow: "Giới thiệu Daily DevOps",
  title:
    "Ấn phẩm dành cho các đội ngũ đang vận hành hệ thống production một cách có chủ đích",
  intro:
    "Daily DevOps ra đời để chuyển hóa kinh nghiệm hạ tầng thành các hướng dẫn dễ đọc và hữu ích ngay trong công việc thực tế. Chúng mình tập trung vào những thứ giúp hệ thống vận hành bền vững hơn: pipeline build, vận hành cluster, quan sát hệ thống, tự động hóa và các thói quen kỹ thuật giúp đội ngũ ship ổn định.",
  readArticles: "Đọc bài viết",
  joinNewsletter: "Nhận bản tin",
  focusAreas: "Phạm vi nội dung",
  editorialValue: "Giá trị biên tập",
  workWithUs: "Kết nối cùng chúng tôi",
  workTitle: "Bạn có ý tưởng bài viết, proposal hay cơ hội hợp tác?",
  workBody:
    "Trang liên hệ là nơi bắt đầu cho guest post, hợp tác nội dung và phản hồi từ cộng đồng DevOps.",
  contactCta: "Liên hệ Daily DevOps",
  editorialValues: [
    {
      title: "Sáng rõ trong vận hành",
      description:
        "Chúng mình ưu tiên ví dụ cụ thể, trade-off thật và các bài viết giúp team triển khai bớt mơ hồ hơn.",
    },
    {
      title: "Tư duy hệ thống thực chiến",
      description:
        "Mọi chủ đề đều bám vào công việc hằng ngày của pipeline, sự cố, Kubernetes cluster và platform engineering.",
    },
    {
      title: "Hữu ích hơn là phô diễn",
      description:
        "Mục tiêu không phải tạo tiếng ồn hay chạy theo xu hướng. Mục tiêu là chia sẻ thực dụng để tiết kiệm thời gian kỹ sư.",
    },
  ],
  coverageAreas: [
    "Pipeline CI/CD và tự động hóa phát hành",
    "Vận hành Kubernetes và công cụ platform",
    "Quan sát hệ thống, cảnh báo và xử lý sự cố",
    "Hạ tầng cloud, IaC và các mẫu độ tin cậy",
  ],
};

export function AboutPageContent({
  locale = "vi",
}: Readonly<AboutPageContentProps>) {
  const copy = locale === "en" ? englishCopy : vietnameseCopy;

  return (
    <div className="flex w-full max-w-[1056px] flex-col gap-12 pb-8">
      {/* ── Editorial Intro + Focus Areas ── */}
      <section className="grid gap-10 border-b border-border pb-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-12">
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

          <h1 className="max-w-[24ch] text-[clamp(1.875rem,4vw,2.625rem)] font-bold leading-[1.18] tracking-[-0.015em] text-text">
            {copy.title}
          </h1>

          <p className="max-w-[62ch] text-base leading-[1.7] text-text-muted">
            {copy.intro}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href={withLocale("/category", locale)}
              className="inline-flex min-h-[40px] items-center rounded-sm bg-accent px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              {copy.readArticles}
            </Link>
            <Link
              href={withLocale("/newsletter", locale)}
              className="inline-flex min-h-[40px] items-center rounded-sm border border-border-strong bg-surface px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {copy.joinNewsletter}
            </Link>
          </div>
        </div>

        <aside className="rounded-md border border-border bg-surface p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            {copy.focusAreas}
          </h2>
          <ul className="mt-4 divide-y divide-border text-sm leading-relaxed text-text">
            {copy.coverageAreas.map((item, idx) => (
              <li
                key={item}
                className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 font-mono text-xs text-text-faint tabular-nums"
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      {/* ── Editorial Values ── */}
      <section className="grid gap-8 md:grid-cols-3 md:gap-10">
        {copy.editorialValues.map((value) => (
          <article
            key={value.title}
            className="space-y-2.5 border-t border-border pt-6 md:border-t-0 md:pt-0"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
              {copy.editorialValue}
            </p>
            <h2 className="text-lg font-semibold tracking-tight text-text">
              {value.title}
            </h2>
            <p className="text-sm leading-relaxed text-text-muted">
              {value.description}
            </p>
          </article>
        ))}
      </section>

      {/* ── Quiet Contact Callout ── */}
      <section className="rounded-md border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
              {copy.workWithUs}
            </p>
            <h2 className="text-xl font-bold tracking-tight text-text">
              {copy.workTitle}
            </h2>
            <p className="max-w-[58ch] text-sm leading-relaxed text-text-muted">
              {copy.workBody}
            </p>
          </div>
          <Link
            href={withLocale("/contact", locale)}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-sm border border-border-strong bg-bg px-4 text-sm font-medium text-text transition-colors duration-150 hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {copy.contactCta}
          </Link>
        </div>
      </section>
    </div>
  );
}
