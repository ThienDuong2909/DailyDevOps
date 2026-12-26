"use client";

import { openCookieConsentPreferences } from "@/lib/consent";

export function ManageCookiePreferencesButton({
  label,
}: Readonly<{ label: string }>) {
  return (
    <button
      type="button"
      onClick={() => openCookieConsentPreferences()}
      className="inline-flex min-h-[40px] items-center rounded-sm border border-border-strong bg-surface px-4 text-sm font-medium text-text transition-colors duration-150 hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {label}
    </button>
  );
}
