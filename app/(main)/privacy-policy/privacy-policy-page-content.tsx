import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { DataRightsPanel } from "@/components/privacy/data-rights-panel";
import type { SiteLocale } from "@/lib/i18n/config";
import { withLocale } from "@/lib/i18n/config";

export type PrivacyPolicyPageContentProps = {
  locale?: SiteLocale;
};

const englishCopy = {
  breadcrumbHome: "Home",
  eyebrow: "Privacy Policy",
  title: "How DevOps Daily handles personal data",
  intro:
    "This policy explains what information we collect, why we process it, and the controls available to readers, subscribers, and account holders using DevOps Daily.",
  sections: [
    {
      title: "Information we collect",
      body: "We collect the information you submit directly, including account details, newsletter subscriptions, comments, and contact requests. We also store essential technical data needed for security, authentication, and performance monitoring.",
    },
    {
      title: "How we use it",
      body: "We use your information to operate the site, manage accounts, send requested emails, secure the platform, moderate community features, and improve editorial and product quality.",
    },
    {
      title: "Sharing and processors",
      body: "We only share information with service providers necessary to run DevOps Daily, such as hosting, email delivery, database infrastructure, and observability tooling. We do not sell personal information.",
    },
    {
      title: "Retention and deletion",
      body: "We retain account, editorial, and subscriber records for as long as needed to provide the service, meet legal obligations, and preserve security logs. You can request data review or deletion through the contact page.",
    },
  ],
};

const vietnameseCopy = {
  breadcrumbHome: "Trang chủ",
  eyebrow: "Chính sách quyền riêng tư",
  title: "Daily DevOps xử lý dữ liệu cá nhân như thế nào",
  intro:
    "Chính sách này giải thích chúng mình thu thập loại dữ liệu nào, vì sao cần xử lý và những quyền kiểm soát dành cho độc giả, subscriber và người dùng có tài khoản trên Daily DevOps.",
  sections: [
    {
      title: "Thông tin chúng mình thu thập",
      body: "Chúng mình thu thập thông tin bạn chủ động cung cấp, bao gồm dữ liệu tài khoản, đăng ký bản tin, bình luận và yêu cầu liên hệ. Ngoài ra hệ thống cũng lưu một số dữ liệu kỹ thuật cần thiết cho bảo mật, xác thực và giám sát hiệu năng.",
    },
    {
      title: "Chúng mình sử dụng dữ liệu ra sao",
      body: "Dữ liệu được dùng để vận hành website, quản lý tài khoản, gửi email bạn yêu cầu, bảo vệ nền tảng, kiểm duyệt tính năng cộng đồng và cải thiện chất lượng sản phẩm cũng như nội dung.",
    },
    {
      title: "Chia sẻ dữ liệu và bên xử lý",
      body: "Chúng mình chỉ chia sẻ thông tin với các nhà cung cấp dịch vụ cần thiết để vận hành Daily DevOps như hosting, email delivery, database infrastructure và công cụ observability. Chúng mình không bán dữ liệu cá nhân.",
    },
    {
      title: "Lưu trữ và xóa dữ liệu",
      body: "Chúng mình lưu dữ liệu tài khoản, biên tập và subscriber trong thời gian cần thiết để cung cấp dịch vụ, đáp ứng nghĩa vụ pháp lý và bảo toàn log bảo mật. Bạn có thể yêu cầu xem lại hoặc xóa dữ liệu qua trang liên hệ.",
    },
  ],
};

export function PrivacyPolicyPageContent({
  locale = "vi",
}: Readonly<PrivacyPolicyPageContentProps>) {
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

      <DataRightsPanel />
    </div>
  );
}
