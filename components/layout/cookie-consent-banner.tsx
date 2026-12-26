"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useLocale } from "@/components/i18n/locale-provider";
import {
  CONSENT_REOPEN_EVENT_NAME,
  createConsentRecord,
  defaultConsentPreferences,
  readConsent,
  saveConsent,
  type ConsentPreferences,
} from "@/lib/consent";
import { withLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function CookieConsentBanner() {
  const locale = useLocale();
  const isVi = locale === "vi";
  const bannerRef = useRef<HTMLElement | null>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [wasReopened, setWasReopened] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [preferences, setPreferences] = useState<ConsentPreferences>(
    defaultConsentPreferences,
  );

  useEffect(() => {
    const currentConsent = readConsent();
    setIsVisible(!currentConsent);

    if (currentConsent?.preferences) {
      setPreferences(currentConsent.preferences);
    }
  }, []);

  useEffect(() => {
    const handleReopen = () => {
      const currentConsent = readConsent();
      if (currentConsent?.preferences) {
        setPreferences(currentConsent.preferences);
      }
      setWasReopened(Boolean(currentConsent));
      setIsCustomizing(true);
      setIsVisible(true);
    };

    window.addEventListener(CONSENT_REOPEN_EVENT_NAME, handleReopen);
    return () => {
      window.removeEventListener(CONSENT_REOPEN_EVENT_NAME, handleReopen);
    };
  }, []);

  const persistConsent = useCallback(
    async (
      status: "accepted" | "essential-only" | "customized",
      nextPreferences: ConsentPreferences,
    ) => {
      try {
        setIsSaving(true);
        await saveConsent(
          createConsentRecord(status, {
            analytics: nextPreferences.analytics,
            marketing: nextPreferences.marketing,
          }),
        );
        setPreferences(nextPreferences);
        setIsVisible(false);
        setWasReopened(false);
        setIsCustomizing(false);
      } finally {
        setIsSaving(false);
      }
    },
    [],
  );

  const handleDismiss = useCallback(() => {
    if (wasReopened) {
      setIsVisible(false);
      setWasReopened(false);
      setIsCustomizing(false);
      return;
    }

    void persistConsent("essential-only", {
      essential: true,
      analytics: false,
      marketing: false,
    });
  }, [persistConsent, wasReopened]);

  useEffect(() => {
    if (!isVisible) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      const focusInside = bannerRef.current?.contains(document.activeElement);
      if (isCustomizing) {
        event.preventDefault();
        setIsCustomizing(false);
      } else if (focusInside || wasReopened) {
        event.preventDefault();
        handleDismiss();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleDismiss, isCustomizing, isVisible, wasReopened]);

  if (!isVisible) {
    return null;
  }

  return (
    <aside
      ref={bannerRef}
      aria-label={isVi ? "Tùy chọn Cookie" : "Cookie Consent"}
      className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-[400px]"
    >
      <div className="rounded-md border border-border-strong bg-surface p-3.5 shadow-sm sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-text">
              {isVi ? "Tùy chọn Cookie" : "Cookie preferences"}
            </p>
            <p className="mt-1 text-xs leading-5 text-text-muted">
              {isVi ? (
                <>
                  Cookie thiết yếu duy trì đăng nhập và bảo mật; phân tích là
                  tùy chọn. Xem{" "}
                  <Link
                    href={withLocale("/cookie-policy", locale)}
                    className="rounded font-medium text-accent underline underline-offset-2 hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Chính sách Cookie
                  </Link>{" "}
                  và{" "}
                  <Link
                    href={withLocale("/privacy-policy", locale)}
                    className="rounded font-medium text-accent underline underline-offset-2 hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Bảo mật
                  </Link>
                  .
                </>
              ) : (
                <>
                  Essential cookies keep sign-in and security active; analytics
                  are optional. See{" "}
                  <Link
                    href={withLocale("/cookie-policy", locale)}
                    className="rounded font-medium text-accent underline underline-offset-2 hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Cookie Policy
                  </Link>{" "}
                  and{" "}
                  <Link
                    href={withLocale("/privacy-policy", locale)}
                    className="rounded font-medium text-accent underline underline-offset-2 hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Privacy
                  </Link>
                  .
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            className="-mr-1 -mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-sm text-text-muted transition-colors duration-150 hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label={isVi ? "Đóng" : "Dismiss"}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Action buttons */}
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            disabled={isSaving}
            aria-expanded={isCustomizing}
            aria-controls="cookie-customize-panel"
            onClick={() => setIsCustomizing((prev) => !prev)}
            className="inline-flex min-h-[38px] items-center rounded-sm px-2.5 text-xs font-medium text-text-muted transition-colors duration-150 hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60"
          >
            {isCustomizing
              ? isVi
                ? "Ẩn bớt"
                : "Hide"
              : isVi
                ? "Tùy chỉnh"
                : "Customize"}
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() =>
              void persistConsent("essential-only", {
                essential: true,
                analytics: false,
                marketing: false,
              })
            }
            className="inline-flex min-h-[38px] items-center rounded-sm border border-border-strong bg-surface px-3 text-xs font-medium text-text transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60"
          >
            {isVi ? "Chỉ thiết yếu" : "Essential only"}
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() =>
              void persistConsent("accepted", {
                essential: true,
                analytics: true,
                marketing: false,
              })
            }
            className="inline-flex min-h-[38px] items-center rounded-sm bg-accent px-3.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:opacity-60"
          >
            {isVi ? "Đồng ý tất cả" : "Accept all"}
          </button>
        </div>

        {/* Compact customization panel */}
        {isCustomizing ? (
          <div
            id="cookie-customize-panel"
            className="mt-3 space-y-2.5 border-t border-border pt-3 text-xs"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-text">
                  {isVi ? "Cookie thiết yếu" : "Essential cookies"}
                </p>
                <p className="text-[11px] text-text-muted">
                  {isVi
                    ? "Cần cho xác thực và lưu cấu hình"
                    : "Required for auth and preferences"}
                </p>
              </div>
              <span className="shrink-0 text-[11px] font-medium text-text-faint">
                {isVi ? "Luôn bật" : "Always active"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5">
              <div>
                <p className="font-medium text-text">
                  {isVi ? "Cookie phân tích" : "Analytics cookies"}
                </p>
                <p className="text-[11px] text-text-muted">
                  {isVi
                    ? "Đo lường ẩn danh hiệu suất đọc"
                    : "Anonymous readership telemetry"}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.analytics}
                onClick={() =>
                  setPreferences((curr) => ({
                    ...curr,
                    analytics: !curr.analytics,
                  }))
                }
                className={cn(
                  "relative inline-flex h-6 w-10 shrink-0 items-center rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                  preferences.analytics
                    ? "border-accent bg-accent"
                    : "border-border-strong bg-surface-muted",
                )}
                aria-label={
                  isVi ? "Bật tắt cookie phân tích" : "Toggle analytics cookies"
                }
              >
                <span
                  className={cn(
                    "inline-block size-4 rounded-full transition-transform duration-150",
                    preferences.analytics
                      ? "translate-x-5 bg-white"
                      : "translate-x-0.5 bg-text-muted",
                  )}
                />
              </button>
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => void persistConsent("customized", preferences)}
              className="mt-1 inline-flex min-h-[38px] w-full items-center justify-center rounded-sm bg-accent px-3 text-xs font-semibold text-white transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:opacity-60"
            >
              {isVi ? "Lưu cài đặt tùy chọn" : "Save preferences"}
            </button>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
