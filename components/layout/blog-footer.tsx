"use client";

import Link from "next/link";
import { Cloud, Globe, Heart, Mail, Rss } from "lucide-react";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { withLocale } from "@/lib/i18n/config";
import { useSiteSettings } from "@/hooks/use-site-settings";

export function BlogFooter() {
  const locale = useLocale();
  const dictionary = useDictionary();
  const { settings } = useSiteSettings();

  return (
    <footer className="theme-surface mt-10 w-full border-t">
      <div className="layout-container flex w-full justify-center">
        <div className="flex w-full max-w-[1280px] flex-col px-4 py-10 md:px-10">
          <div className="flex flex-col items-start justify-between gap-10 md:flex-row">
            <div className="flex max-w-xs flex-col gap-4">
              <div className="flex items-center gap-2 text-[color:var(--text-main-theme)]">
                <div className="flex size-6 items-center justify-center text-primary">
                  <Cloud className="size-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold">
                  {settings.general.siteName}
                </h3>
              </div>
              <p className="theme-muted text-sm">
                {settings.content.footerDescription}
              </p>
              <div className="mt-2 flex gap-4">
                <Link
                  href={withLocale("/about", locale)}
                  aria-label="About"
                  className="theme-muted transition-colors hover:text-primary"
                >
                  <Globe className="size-5" aria-hidden="true" />
                </Link>
                <Link
                  href={withLocale("/newsletter", locale)}
                  aria-label="Newsletter"
                  className="theme-muted transition-colors hover:text-primary"
                >
                  <Mail className="size-5" aria-hidden="true" />
                </Link>
                <Link
                  href="/rss.xml"
                  aria-label="RSS Feed"
                  className="theme-muted transition-colors hover:text-primary"
                >
                  <Rss className="size-5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 md:flex md:gap-20">
              <div className="flex flex-col gap-3">
                <h4 className="text-sm font-bold text-[color:var(--text-main-theme)]">
                  {dictionary.footer.content}
                </h4>
                {settings.content.footerContentLinks.map((item) => (
                  <Link
                    key={`${item.href}-${item.label}`}
                    href={withLocale(item.href, locale)}
                    className="theme-muted text-sm transition-colors hover:text-primary"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="flex flex-col gap-3">
                <h4 className="text-sm font-bold text-[color:var(--text-main-theme)]">
                  {dictionary.footer.company}
                </h4>
                {settings.content.footerCompanyLinks.map((item) => (
                  <Link
                    key={`${item.href}-${item.label}`}
                    href={withLocale(item.href, locale)}
                    className="theme-muted text-sm transition-colors hover:text-primary"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="theme-border my-8 h-px w-full bg-transparent" />

          <div className="theme-muted flex flex-col items-center justify-between gap-4 text-sm sm:flex-row">
            <p>© 2024 DevOps Daily. {dictionary.footer.allRightsReserved}</p>
            <p className="flex items-center gap-1">
              {dictionary.footer.madeForCommunity}
              <Heart className="size-4 text-red-500" aria-hidden="true" />
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
