"use client";

import { useState, useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { useLocale } from "@/components/i18n/locale-provider";

import type { SiteLocale } from "@/lib/i18n/config";

export function ThemeToggle({
  locale: localeProp,
}: Readonly<{ locale?: SiteLocale }> = {}) {
  const contextLocale = useLocale();
  const locale = localeProp ?? contextLocale;
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);

  useEffect(() => {
    let savedTheme: string | null = null;
    try {
      savedTheme = localStorage.getItem("theme");
    } catch {
      // Ignore storage access errors
    }

    const isDark =
      savedTheme === "dark" ||
      (savedTheme !== "light" &&
        document.documentElement.classList.contains("dark"));

    document.documentElement.classList.toggle("dark", isDark);
    setTheme(isDark ? "dark" : "light");
  }, []);

  const nextTheme = theme === "dark" ? "light" : "dark";

  const toggleTheme = () => {
    const newTheme = nextTheme;
    setTheme(newTheme);
    try {
      localStorage.setItem("theme", newTheme);
    } catch {
      // Ignore storage quota/private mode errors
    }

    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  // Reserve the exact button size before hydration to avoid CLS and mismatch
  if (!theme) {
    return <div className="size-11 shrink-0 md:size-10" aria-hidden="true" />;
  }

  const label =
    locale === "vi"
      ? nextTheme === "light"
        ? "Chuyển sang giao diện sáng"
        : "Chuyển sang giao diện tối"
      : nextTheme === "light"
        ? "Switch to Light Mode"
        : "Switch to Dark Mode";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="ui-icon-btn"
      aria-label={label}
      title={label}
    >
      {nextTheme === "light" ? (
        <Sun className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Moon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
      )}
    </button>
  );
}
