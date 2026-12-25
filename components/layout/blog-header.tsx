"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Check, Globe, Menu, Search, X } from "lucide-react";
import toast from "react-hot-toast";

import { HeaderAuthButton } from "@/components/auth/header-auth-button";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { CommandPaletteModal } from "@/components/search/command-palette-modal";
import { Container } from "@/components/ui/container";
import { Divider } from "@/components/ui/divider";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useSiteSettings } from "@/hooks/use-site-settings";
import type { SiteLocale } from "@/lib/i18n/config";
import { stripLocaleFromPath, withLocale } from "@/lib/i18n/config";
import { loadSearchIndex } from "@/lib/search/search-engine";
import { cn } from "@/lib/utils";

type HeaderDictionary = ReturnType<typeof useDictionary>;

function isNavItemActive(currentPath: string, itemHref: string): boolean {
  const normalizedCurrent = stripLocaleFromPath(currentPath || "/");
  const normalizedHref = stripLocaleFromPath(itemHref || "/");

  if (normalizedHref === "/") {
    return normalizedCurrent === "/";
  }

  return (
    normalizedCurrent === normalizedHref ||
    normalizedCurrent.startsWith(`${normalizedHref}/`)
  );
}

function LocaleSwitch({
  locale,
  switchLocale,
  isSwitchingLocale = false,
  mobile = false,
}: Readonly<{
  locale: SiteLocale;
  switchLocale: (nextLocale: SiteLocale) => void;
  isSwitchingLocale?: boolean;
  mobile?: boolean;
}>) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const locales: { code: SiteLocale; shortCode: string; label: string }[] = [
    { code: "vi", shortCode: "VI", label: "Tiếng Việt" },
    { code: "en", shortCode: "EN", label: "English" },
  ];

  const currentLocale = locales.find((l) => l.code === locale) || locales[0];

  if (mobile) {
    return (
      <div
        role="group"
        aria-label="Language"
        className="grid grid-cols-2 gap-1 rounded border border-border bg-surface-muted p-1"
      >
        {locales.map((l) => {
          const active = locale === l.code;
          return (
            <button
              key={l.code}
              type="button"
              disabled={isSwitchingLocale}
              aria-pressed={active}
              aria-busy={isSwitchingLocale || undefined}
              onClick={() => switchLocale(l.code)}
              className={cn(
                "min-h-[40px] rounded px-3 py-2 text-sm transition-colors duration-150 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                active
                  ? "border border-border-strong bg-surface font-semibold text-text"
                  : "text-text-muted hover:text-text",
              )}
              aria-label={`Switch to ${l.label}`}
            >
              {l.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={dropdownRef} className="relative hidden sm:block">
      <button
        ref={triggerRef}
        type="button"
        disabled={isSwitchingLocale}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-busy={isSwitchingLocale || undefined}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 min-w-[56px] shrink-0 items-center justify-center gap-1.5 rounded border border-border bg-surface px-2.5 text-xs font-semibold text-text-muted transition-colors duration-150 hover:border-border-strong hover:bg-surface-muted hover:text-text disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        aria-label="Switch language"
        title={`Language: ${currentLocale.label}`}
      >
        <Globe
          className="size-4 shrink-0"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span className="font-mono tracking-wide">
          {currentLocale.shortCode}
        </span>
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-12 z-50 w-40 overflow-hidden rounded-md border border-border bg-surface p-1 shadow-sm"
        >
          {locales.map((item) => {
            const active = item.code === locale;
            return (
              <button
                key={item.code}
                role="menuitemradio"
                aria-checked={active}
                type="button"
                disabled={isSwitchingLocale}
                aria-busy={isSwitchingLocale || undefined}
                onClick={() => {
                  setOpen(false);
                  if (!active) {
                    switchLocale(item.code);
                  }
                }}
                className={cn(
                  "flex min-h-[38px] w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-left text-sm transition-colors duration-150 disabled:cursor-wait disabled:opacity-60 focus-visible:bg-surface-muted focus-visible:outline-none",
                  active
                    ? "bg-surface-muted font-semibold text-text"
                    : "text-text-muted hover:bg-surface-muted hover:text-text",
                )}
              >
                <span>{item.label}</span>
                {active ? (
                  <Check
                    className="size-3.5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                ) : (
                  <span className="font-mono text-[11px] text-text-faint">
                    {item.shortCode}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function MobileHeaderMenu({
  mobileMenuOpen,
  onClose,
  onOpenSearch,
  dictionary,
  locale,
  pathname,
  switchLocale,
  isSwitchingLocale,
  navigation,
}: Readonly<{
  mobileMenuOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
  dictionary: HeaderDictionary;
  locale: SiteLocale;
  pathname: string;
  switchLocale: (nextLocale: SiteLocale) => void;
  isSwitchingLocale: boolean;
  navigation: Array<{ href: string; label: string }>;
}>) {
  if (!mobileMenuOpen) {
    return null;
  }

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-x-0 bottom-0 top-16 z-30 bg-black/25 dark:bg-black/50 lg:hidden"
      />
      <div
        id="mobile-nav-menu"
        className="absolute left-0 right-0 top-full z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-surface shadow-sm lg:hidden"
      >
        <Container className="flex flex-col gap-4 py-4">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex min-h-[44px] w-full items-center gap-2.5 rounded border border-border-strong bg-surface-muted px-3 text-left text-sm text-text-muted transition-colors duration-150 hover:border-text-faint hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Search
              className="size-4 shrink-0 text-text-muted"
              aria-hidden="true"
            />
            <span className="flex-1 truncate">
              {dictionary.blog.searchPlaceholder || "Tìm kiếm bài viết..."}
            </span>
            <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] text-text-faint">
              Ctrl K
            </kbd>
          </button>

          <nav
            aria-label={
              locale === "vi" ? "Điều hướng di động" : "Mobile navigation"
            }
            className="flex flex-col gap-1"
          >
            {navigation.map((item) => {
              const active = isNavItemActive(pathname, item.href);
              return (
                <Link
                  key={`mobile-${item.href}-${item.label}`}
                  href={withLocale(item.href, locale)}
                  aria-current={active ? "page" : undefined}
                  onClick={onClose}
                  className={cn(
                    "flex min-h-[44px] items-center rounded px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    active
                      ? "border-l-2 border-accent bg-surface-muted font-semibold text-text"
                      : "font-medium text-text-muted hover:bg-surface-muted hover:text-text",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={withLocale("/category", locale)}
              aria-current={
                isNavItemActive(pathname, "/category") ? "page" : undefined
              }
              onClick={onClose}
              className={cn(
                "flex min-h-[44px] items-center rounded px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                isNavItemActive(pathname, "/category")
                  ? "border-l-2 border-accent bg-surface-muted font-semibold text-text"
                  : "font-medium text-text-muted hover:bg-surface-muted hover:text-text",
              )}
            >
              {dictionary.common.allArticles}
            </Link>
          </nav>

          <Divider />

          <div className="flex flex-col gap-3">
            <LocaleSwitch
              locale={locale}
              switchLocale={switchLocale}
              isSwitchingLocale={isSwitchingLocale}
              mobile
            />
            <div className="sm:hidden">
              <HeaderAuthButton fullWidth onNavigate={onClose} />
            </div>
          </div>
        </Container>
      </div>
    </>
  );
}

export function BlogHeader() {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const locale = useLocale();
  const dictionary = useDictionary();
  const { settings } = useSiteSettings();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isSwitchingLocale, setIsSwitchingLocale] = useState(false);

  const mobileMenuButtonRef = useRef<HTMLButtonElement | null>(null);
  const searchTriggerRef = useRef<HTMLButtonElement | null>(null);

  const closeMobileMenu = useCallback((returnFocus = false) => {
    setMobileMenuOpen(false);
    if (returnFocus) {
      mobileMenuButtonRef.current?.focus();
    }
  }, []);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMobileMenuOpen(false);
        setIsPaletteOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close mobile menu on Escape and return focus to toggle button
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMobileMenu(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen, closeMobileMenu]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const switchLocale = async (nextLocale: SiteLocale) => {
    if (nextLocale === locale || isSwitchingLocale) return;

    setIsSwitchingLocale(true);
    try {
      const response = await fetch("/api/set-locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: nextLocale }),
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Failed to set locale: ${response.status}`);
      }

      document.documentElement.lang = nextLocale;
      setMobileMenuOpen(false);
      router.refresh();
    } catch {
      toast.error(
        locale === "vi"
          ? "Không thể chuyển ngôn ngữ lúc này. Vui lòng thử lại."
          : "Could not switch language right now. Please try again.",
      );
    } finally {
      setIsSwitchingLocale(false);
    }
  };

  const handleOpenPalette = () => {
    setMobileMenuOpen(false);
    setIsPaletteOpen(true);
  };

  const searchAriaLabel =
    locale === "vi" ? "Tìm kiếm (Ctrl + K)" : "Search (Ctrl + K)";

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-border bg-bg">
      <Container className="flex h-full items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-6 lg:gap-8">
          <Link
            href={withLocale("/", locale)}
            className="inline-flex min-w-0 shrink-0 items-center gap-2.5 rounded py-1 text-text transition-colors duration-150 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.webp"
              alt=""
              width={32}
              height={32}
              decoding="async"
              className="size-8 shrink-0 object-contain"
            />
            <span className="truncate text-base font-bold tracking-tight text-text sm:text-[1.0625rem]">
              Daily <span className="text-accent">DevOps</span>
            </span>
          </Link>

          <nav
            aria-label={
              locale === "vi" ? "Điều hướng chính" : "Main navigation"
            }
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {settings.content.headerNavigation.map((item) => {
              const active = isNavItemActive(pathname, item.href);
              return (
                <Link
                  key={`${item.href}-${item.label}`}
                  href={withLocale(item.href, locale)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex h-10 items-center whitespace-nowrap rounded px-2 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg xl:px-2.5",
                    active
                      ? "font-semibold text-text after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:bg-accent xl:after:inset-x-2.5"
                      : "font-medium text-text-muted hover:text-text",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          {/* Search Trigger: compact 40x40 icon on <640px, input-like trigger on >=640px */}
          <button
            ref={searchTriggerRef}
            type="button"
            onClick={handleOpenPalette}
            onMouseEnter={() => loadSearchIndex(locale)}
            aria-haspopup="dialog"
            aria-label={searchAriaLabel}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded border border-border bg-surface text-left text-text-muted transition-colors duration-150 hover:border-border-strong hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:w-44 sm:justify-start sm:px-3 lg:w-40 xl:w-52"
          >
            <Search
              className="size-[18px] shrink-0 sm:size-4"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="hidden flex-1 truncate text-xs font-normal sm:inline">
              {locale === "vi" ? "Tìm kiếm..." : "Search..."}
            </span>
            <kbd className="hidden items-center rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-text-faint sm:inline-flex">
              ⌘K
            </kbd>
          </button>

          <LocaleSwitch
            locale={locale}
            switchLocale={switchLocale}
            isSwitchingLocale={isSwitchingLocale}
          />
          <ThemeToggle />

          <div className="hidden sm:block">
            <HeaderAuthButton />
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            ref={mobileMenuButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen((value) => !value)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={
              mobileMenuOpen
                ? dictionary.header.closeMenu
                : dictionary.header.openMenu
            }
            className="inline-flex size-10 shrink-0 items-center justify-center rounded border border-border bg-surface text-text transition-colors duration-150 hover:border-border-strong hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="size-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      <MobileHeaderMenu
        mobileMenuOpen={mobileMenuOpen}
        onClose={() => closeMobileMenu(false)}
        onOpenSearch={handleOpenPalette}
        dictionary={dictionary}
        locale={locale}
        pathname={pathname}
        switchLocale={switchLocale}
        isSwitchingLocale={isSwitchingLocale}
        navigation={settings.content.headerNavigation}
      />

      {/* Global Command Palette Modal */}
      <CommandPaletteModal
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        locale={locale}
        returnFocusRef={searchTriggerRef}
      />
    </header>
  );
}
