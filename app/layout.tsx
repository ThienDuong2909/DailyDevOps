import type { Metadata } from "next";
import { Suspense } from "react";
import { SquareCheck, TriangleAlert } from "lucide-react";
import { Toaster } from "react-hot-toast";
import { AnalyticsProvider } from "@/components/analytics/analytics-provider";
import { SentryProvider } from "@/components/observability/sentry-provider";
import { SITE_URL } from "@/lib/constants/site";
import { getRequestLocale } from "@/lib/i18n/server";
import {
  buildRootMetadata,
  buildWebsiteJsonLd,
} from "@/lib/seo/public-metadata";
import "./globals.css";
import "@/components/ui/brush/brush.css";

const siteUrl = SITE_URL;

export const metadata: Metadata = buildRootMetadata(siteUrl);

/**
 * JSON-LD: WebSite schema — enables Google sitelinks searchbox
 */
const websiteJsonLd = buildWebsiteJsonLd(siteUrl);

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getRequestLocale();

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {/* Anti-FOUC: apply saved theme immediately before external stylesheets block; default to light */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
                            try {
                                if (localStorage.theme === 'dark') {
                                    document.documentElement.classList.add('dark');
                                } else {
                                    document.documentElement.classList.remove('dark');
                                }
                                if (localStorage.scene3d === 'off') {
                                    document.documentElement.classList.add('no-3d');
                                }
                            } catch (_) {}
                        `,
          }}
        />
        {/* JSON-LD: WebSite structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd),
          }}
        />
      </head>
      <body className="site-ambient-shell font-sans bg-bg text-text antialiased">
        <SentryProvider />
        <Suspense fallback={null}>
          <AnalyticsProvider />
        </Suspense>
        <div className="relative z-10 min-h-screen">{children}</div>
        <Toaster
          position="top-right"
          toastOptions={{
            className: "ui-toast",
            duration: 4000,
            style: {
              background: "var(--surface)",
              color: "var(--text)",
              border: "1px solid var(--border-strong)",
              borderBottom: "2px solid var(--accent)",
              borderRadius: "var(--radius)",
              boxShadow: "var(--shadow-panel)",
            },
            success: {
              style: { borderBottomColor: "var(--success)" },
              icon: (
                <SquareCheck
                  className="size-5 shrink-0 text-success"
                  aria-hidden="true"
                />
              ),
            },
            error: {
              style: { borderBottomColor: "var(--danger)" },
              icon: (
                <TriangleAlert
                  className="size-5 shrink-0 text-danger"
                  aria-hidden="true"
                />
              ),
            },
          }}
        />
      </body>
    </html>
  );
}
