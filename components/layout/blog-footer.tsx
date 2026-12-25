"use client";

import Link from "next/link";
import { Globe, Mail, Rss } from "lucide-react";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { Container } from "@/components/ui/container";
import { Divider } from "@/components/ui/divider";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { withLocale } from "@/lib/i18n/config";

// Fixed constant avoids timezone/year-boundary SSR-to-client hydration drift
const COPYRIGHT_YEAR = 2026;

export function BlogFooter() {
  const locale = useLocale();
  const dictionary = useDictionary();
  const { settings } = useSiteSettings();

  return (
    <footer className="mt-16 w-full border-t border-border bg-bg">
      <Container className="py-12 md:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          {/* Site identity & utility links */}
          <div className="flex max-w-sm flex-col gap-4">
            <Link
              href={withLocale("/", locale)}
              className="inline-flex w-fit items-center gap-2.5 rounded text-text transition-colors duration-150 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.webp"
                alt=""
                width={24}
                height={24}
                decoding="async"
                className="size-6 shrink-0 object-contain"
              />
              <span className="text-base font-bold tracking-tight text-text">
                Daily <span className="text-accent">DevOps</span>
              </span>
            </Link>

            <p className="text-sm leading-relaxed text-text-muted">
              {settings.content.footerDescription}
            </p>

            <div className="flex items-center gap-2 pt-1">
              <Link
                href={withLocale("/about", locale)}
                aria-label={dictionary.common.about}
                title={dictionary.common.about}
                className="inline-flex size-10 items-center justify-center rounded border border-border bg-surface text-text-muted transition-colors duration-150 hover:border-border-strong hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <Globe
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
              <Link
                href={withLocale("/newsletter", locale)}
                aria-label={dictionary.common.newsletter}
                title={dictionary.common.newsletter}
                className="inline-flex size-10 items-center justify-center rounded border border-border bg-surface text-text-muted transition-colors duration-150 hover:border-border-strong hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <Mail
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/rss.xml"
                aria-label="RSS Feed"
                title="RSS Feed"
                className="inline-flex size-10 items-center justify-center rounded border border-border bg-surface text-text-muted transition-colors duration-150 hover:border-border-strong hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <Rss className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Content links */}
          <nav
            aria-label={dictionary.footer.content}
            className="flex flex-col gap-3"
          >
            <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
              {dictionary.footer.content}
            </h2>
            <ul className="flex flex-col gap-2">
              {settings.content.footerContentLinks.map((item) => (
                <li key={`${item.href}-${item.label}`}>
                  <Link
                    href={withLocale(item.href, locale)}
                    className="inline-flex min-h-[32px] items-center rounded text-sm text-text-muted transition-colors duration-150 hover:text-text hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Info & legal links */}
          <nav
            aria-label={dictionary.footer.company}
            className="flex flex-col gap-3"
          >
            <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
              {dictionary.footer.company}
            </h2>
            <ul className="flex flex-col gap-2">
              {settings.content.footerCompanyLinks.map((item) => (
                <li key={`${item.href}-${item.label}`}>
                  <Link
                    href={withLocale(item.href, locale)}
                    className="inline-flex min-h-[32px] items-center rounded text-sm text-text-muted transition-colors duration-150 hover:text-text hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <Divider className="my-8" />

        <div className="flex flex-col items-start justify-between gap-3 text-sm text-text-muted sm:flex-row sm:items-center">
          <p>
            © {COPYRIGHT_YEAR} Daily DevOps.{" "}
            {dictionary.footer.allRightsReserved}
          </p>
          <p className="text-text-faint">
            {dictionary.footer.madeForCommunity}
          </p>
        </div>
      </Container>
    </footer>
  );
}
