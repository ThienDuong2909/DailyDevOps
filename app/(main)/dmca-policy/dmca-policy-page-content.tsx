import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { SiteLocale } from "@/lib/i18n/config";
import { withLocale } from "@/lib/i18n/config";

export type DmcaPolicyPageContentProps = {
  locale?: SiteLocale;
};

const englishCopy = {
  breadcrumbHome: "Home",
  eyebrow: "DMCA Policy",
  title: "Copyright complaints and takedown process",
  intro:
    "This policy explains how DevOps Daily handles copyright complaints, removal requests, counter notices, and repeat infringement across editorial and community content.",
  sections: [
    {
      title: "Reporting copyrighted material",
      body: "If you believe content on DevOps Daily infringes your copyright, send a notice through the contact page with your legal name, contact details, the original work, the infringing URL, and a good-faith statement confirming your claim.",
    },
    {
      title: "What happens after a notice",
      body: "We review properly submitted notices, investigate the affected material, and may temporarily remove or limit access while we verify the claim. We may contact both the reporting party and the content owner for clarification.",
    },
    {
      title: "Counter notices",
      body: "If your content was removed in error, you may submit a counter notice with enough information for us to evaluate ownership, authorization, or fair use. We will restore content when appropriate and legally permitted.",
    },
    {
      title: "Repeat infringement and editorial action",
      body: "DevOps Daily may suspend accounts, reject submissions, or remove published content from contributors who repeatedly violate intellectual property rules or ignore editorial takedown requests.",
    },
  ],
};

const vietnameseCopy = {
  breadcrumbHome: "Trang chủ",
  eyebrow: "Chính sách DMCA",
  title: "Quy trình tiếp nhận khiếu nại bản quyền và gỡ nội dung",
  intro:
    "Chính sách này mô tả cách Daily DevOps xử lý khiếu nại bản quyền, yêu cầu gỡ bỏ, phản hồi phản đối và các trường hợp tái phạm đối với nội dung biên tập cũng như nội dung cộng đồng.",
  sections: [
    {
      title: "Báo cáo nội dung vi phạm bản quyền",
      body: "Nếu bạn cho rằng nội dung trên Daily DevOps xâm phạm bản quyền của mình, hãy gửi thông báo qua trang liên hệ kèm tên pháp lý, thông tin liên hệ, tác phẩm gốc, URL vi phạm và tuyên bố thiện chí xác nhận khiếu nại.",
    },
    {
      title: "Điều gì xảy ra sau khi nhận thông báo",
      body: "Chúng mình xem xét các thông báo hợp lệ, điều tra nội dung bị ảnh hưởng và có thể tạm thời gỡ hoặc hạn chế truy cập trong khi xác minh. Chúng mình cũng có thể liên hệ cả bên báo cáo và chủ sở hữu nội dung để làm rõ.",
    },
    {
      title: "Thông báo phản đối",
      body: "Nếu nội dung của bạn bị gỡ nhầm, bạn có thể gửi phản hồi phản đối với đủ thông tin để chúng mình đánh giá quyền sở hữu, sự cho phép hoặc căn cứ sử dụng hợp lý. Nội dung sẽ được khôi phục khi phù hợp và được pháp luật cho phép.",
    },
    {
      title: "Tái phạm và hành động biên tập",
      body: "Daily DevOps có thể tạm ngưng tài khoản, từ chối bài gửi hoặc gỡ nội dung đã xuất bản đối với những cộng tác viên liên tục vi phạm quy định sở hữu trí tuệ hoặc phớt lờ yêu cầu gỡ bỏ từ biên tập.",
    },
  ],
};

export function DmcaPolicyPageContent({
  locale = "vi",
}: Readonly<DmcaPolicyPageContentProps>) {
  const copy = locale === "en" ? englishCopy : vietnameseCopy;

  return (
    <div className="flex w-full max-w-[720px] flex-col gap-10 pb-8">
      <header className="space-y-4 border-b border-border pb-8">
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

        <h1 className="text-[clamp(1.875rem,4vw,2.5rem)] font-bold leading-[1.18] tracking-[-0.015em] text-text">
          {copy.title}
        </h1>

        <p className="text-base leading-[1.7] text-text-muted">{copy.intro}</p>
      </header>

      <div className="divide-y divide-border">
        {copy.sections.map((section) => (
          <section
            key={section.title}
            className="space-y-2.5 py-7 first:pt-0 last:pb-0"
          >
            <h2 className="text-xl font-semibold tracking-tight text-text">
              {section.title}
            </h2>
            <p className="text-base leading-[1.75] text-text-muted">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
