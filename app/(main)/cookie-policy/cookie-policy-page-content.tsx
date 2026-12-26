import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ManageCookiePreferencesButton } from "@/components/privacy/manage-cookie-preferences-button";
import type { SiteLocale } from "@/lib/i18n/config";
import { withLocale } from "@/lib/i18n/config";

export type CookiePolicyPageContentProps = {
  locale?: SiteLocale;
};

const englishCopy = {
  breadcrumbHome: "Home",
  eyebrow: "Cookie Policy",
  title: "The storage and preference controls used on this site",
  intro:
    "This page explains what cookies or local storage entries DevOps Daily uses, why they exist, and how consent is handled across the public experience.",
  managePreferences: "Manage cookie preferences",
  sections: [
    {
      title: "Essential cookies",
      body: "These support login sessions, security protections, and core interface preferences such as theme state. They are required for the site to function properly.",
    },
    {
      title: "Measurement preferences",
      body: "Where enabled, these help us understand traffic patterns, content performance, and product issues so we can improve the platform without over-collecting personal data.",
    },
    {
      title: "Your choices",
      body: "You can accept broader measurement cookies or continue with essential-only storage through the site banner. Browser-level controls can also clear or block stored data.",
    },
  ],
};

const vietnameseCopy = {
  breadcrumbHome: "Trang chủ",
  eyebrow: "Chính sách cookie",
  title: "Các cơ chế lưu trữ và quyền tùy chọn được dùng trên website này",
  intro:
    "Trang này giải thích Daily DevOps đang dùng những cookie hoặc local storage nào, vì sao chúng tồn tại và việc xin consent được xử lý ra sao trong trải nghiệm công khai của website.",
  managePreferences: "Mở lại tùy chọn cookie",
  sections: [
    {
      title: "Cookie thiết yếu",
      body: "Những mục này hỗ trợ phiên đăng nhập, bảo vệ bảo mật và các tùy chọn giao diện cốt lõi như trạng thái theme. Chúng là bắt buộc để website hoạt động đúng.",
    },
    {
      title: "Tùy chọn đo lường",
      body: "Khi được bật, chúng giúp chúng mình hiểu xu hướng truy cập, hiệu quả nội dung và lỗi sản phẩm để cải thiện nền tảng mà không thu thập dữ liệu cá nhân quá mức.",
    },
    {
      title: "Lựa chọn của bạn",
      body: "Bạn có thể chấp nhận thêm cookie đo lường hoặc tiếp tục chỉ dùng các mục thiết yếu qua banner của website. Các công cụ của trình duyệt cũng có thể xóa hoặc chặn dữ liệu đã lưu.",
    },
  ],
};

export function CookiePolicyPageContent({
  locale = "vi",
}: Readonly<CookiePolicyPageContentProps>) {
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
        {copy.sections.map((category, idx) => (
          <section
            key={category.title}
            className="space-y-2.5 py-7 first:pt-0 last:pb-0"
          >
            <h2 className="text-xl font-semibold tracking-tight text-text">
              {category.title}
            </h2>
            <p className="text-base leading-[1.75] text-text-muted">
              {category.body}
            </p>
            {idx === copy.sections.length - 1 ? (
              <div className="pt-3">
                <ManageCookiePreferencesButton label={copy.managePreferences} />
              </div>
            ) : null}
          </section>
        ))}
      </div>
    </div>
  );
}
