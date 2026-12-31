import { AuthBootstrap } from "@/components/auth/auth-bootstrap";
import { LocaleProvider } from "@/components/i18n/locale-provider";
import { BlogFooter } from "@/components/layout/blog-footer";
import { BlogHeader } from "@/components/layout/blog-header";
import { ContactFab } from "@/components/layout/contact-fab";
import { CookieConsentBanner } from "@/components/layout/cookie-consent-banner";
import { getRequestLocale } from "@/lib/i18n/server";

export default async function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getRequestLocale();

  return (
    <LocaleProvider locale={locale}>
      <div className="brush relative flex min-h-screen w-full flex-col bg-bg text-text">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:inline-flex focus:min-h-[44px] focus:items-center focus:bg-action focus:px-4 focus:text-sm focus:font-semibold focus:text-white"
        >
          {locale === "vi"
            ? "Chuyển đến nội dung chính"
            : "Skip to main content"}
        </a>
        <AuthBootstrap />
        <BlogHeader />
        <main
          id="main-content"
          tabIndex={-1}
          className="relative z-10 flex w-full flex-1 flex-col items-center px-5 py-6 focus:outline-none md:px-8"
        >
          {children}
        </main>
        <ContactFab />
        <CookieConsentBanner />
        <div className="relative z-10">
          <BlogFooter />
        </div>
      </div>
    </LocaleProvider>
  );
}
