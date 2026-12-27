import type { Metadata } from "next";
import { Suspense } from "react";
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
            duration: 4000,
            style: {
              background: "#1e293b",
              color: "#fff",
              border: "1px solid #283039",
            },
            success: {
              iconTheme: {
                primary: "#22c55e",
                secondary: "#fff",
              },
            },
            error: {
              iconTheme: {
                primary: "#ef4444",
                secondary: "#fff",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
