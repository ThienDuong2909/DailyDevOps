"use client";

import { openCookieConsentPreferences } from "@/lib/consent";

export function ManageCookiePreferencesButton({
  label,
}: Readonly<{ label: string }>) {
  return (
    <button
      type="button"
      onClick={() => openCookieConsentPreferences()}
      className="ui-btn ui-btn-secondary"
    >
      {label}
    </button>
  );
}
