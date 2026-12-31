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
    <footer className="mt-16 w-full bg-bg">
      <Container className="py-12 md:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          {/* Site identity & utility links */}
          <div className="flex max-w-sm flex-col gap-4">
            <Link
              href={withLocale("/", locale)}
              className="group inline-flex min-h-[40px] w-fit items-center gap-2.5 text-text"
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
              <span className="ui-link-title py-1 text-base font-bold tracking-tight text-text">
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
                className="ui-icon-btn ui-icon-btn-bordered"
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
                className="ui-icon-btn ui-icon-btn-bordered"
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
                className="ui-icon-btn ui-icon-btn-bordered"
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
                    className="ui-link-quiet inline-flex min-h-[40px] items-center text-sm text-text-muted"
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
                    className="ui-link-quiet inline-flex min-h-[40px] items-center text-sm text-text-muted"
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
          {/* Chừa chỗ cho nút liên hệ nổi ở góc phải */}
          <p className="text-text-faint sm:pr-20 xl:pr-0">
            {dictionary.footer.madeForCommunity}
          </p>
        </div>
      </Container>
    </footer>
  );
}
