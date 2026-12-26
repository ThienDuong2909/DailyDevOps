import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { SiteLocale } from "@/lib/i18n/config";
import { withLocale } from "@/lib/i18n/config";

export type TermsOfServicePageContentProps = {
  locale?: SiteLocale;
};

const englishCopy = {
  breadcrumbHome: "Home",
  eyebrow: "Terms Of Service",
  title: "The operational rules for using DevOps Daily",
  intro:
    "These terms describe the basic responsibilities, restrictions, and service boundaries for readers, subscribers, and registered users interacting with the platform.",
  sections: [
    {
      title: "Acceptable use",
      body: "You agree to use DevOps Daily in a lawful way, avoid abusive automation, and not interfere with the security, availability, or integrity of the platform.",
    },
    {
      title: "Accounts and content",
      body: "You are responsible for credentials tied to your account and for the material you submit. Editorial or community content may be moderated, unpublished, or removed when it violates policy or creates operational risk.",
    },
    {
      title: "Intellectual property",
      body: "DevOps Daily content, branding, and site materials remain protected by applicable intellectual property laws unless otherwise stated. Community submissions grant us the right to display and manage that content on the service.",
    },
    {
      title: "Warranty and liability",
      body: "The service is provided on an as-is basis. We work to keep information useful and systems available, but we cannot guarantee uninterrupted service or error-free content for every use case.",
    },
  ],
};

const vietnameseCopy = {
  breadcrumbHome: "Trang chủ",
  eyebrow: "Điều khoản sử dụng",
  title: "Các nguyên tắc vận hành khi sử dụng Daily DevOps",
  intro:
    "Các điều khoản này mô tả trách nhiệm cơ bản, các giới hạn và phạm vi dịch vụ dành cho độc giả, subscriber và người dùng đã đăng ký khi tương tác với nền tảng.",
  sections: [
    {
      title: "Sử dụng hợp lệ",
      body: "Bạn đồng ý sử dụng Daily DevOps một cách hợp pháp, tránh các hình thức tự động hóa gây lạm dụng và không can thiệp vào tính bảo mật, khả dụng hay toàn vẹn của nền tảng.",
    },
    {
      title: "Tài khoản và nội dung",
      body: "Bạn chịu trách nhiệm với thông tin đăng nhập gắn với tài khoản của mình và với nội dung bạn gửi lên. Nội dung biên tập hoặc cộng đồng có thể bị kiểm duyệt, gỡ xuất bản hoặc xóa nếu vi phạm chính sách hoặc tạo rủi ro vận hành.",
    },
    {
      title: "Sở hữu trí tuệ",
      body: "Nội dung, thương hiệu và tài nguyên của Daily DevOps được bảo vệ theo quy định sở hữu trí tuệ hiện hành trừ khi có ghi chú khác. Các nội dung cộng đồng gửi lên cho phép chúng mình hiển thị và quản lý nội dung đó trên dịch vụ.",
    },
    {
      title: "Bảo đảm và trách nhiệm",
      body: "Dịch vụ được cung cấp theo hiện trạng. Chúng mình nỗ lực giữ cho thông tin hữu ích và hệ thống luôn sẵn sàng, nhưng không thể bảo đảm dịch vụ không gián đoạn hoặc hoàn toàn không có lỗi cho mọi trường hợp sử dụng.",
    },
  ],
};

export function TermsOfServicePageContent({
  locale = "vi",
}: Readonly<TermsOfServicePageContentProps>) {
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
