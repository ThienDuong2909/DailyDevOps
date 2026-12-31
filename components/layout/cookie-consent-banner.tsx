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
      data-consent-banner
      aria-label={isVi ? "Tùy chọn Cookie" : "Cookie Consent"}
      className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-[400px]"
    >
      <div className="ui-popover p-3.5 sm:p-4">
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
                    className="ui-link font-medium"
                  >
                    Chính sách Cookie
                  </Link>{" "}
                  và{" "}
                  <Link
                    href={withLocale("/privacy-policy", locale)}
                    className="ui-link font-medium"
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
                    className="ui-link font-medium"
                  >
                    Cookie Policy
                  </Link>{" "}
                  and{" "}
                  <Link
                    href={withLocale("/privacy-policy", locale)}
                    className="ui-link font-medium"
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
            className="ui-icon-btn -mr-2 -mt-2"
            aria-label={isVi ? "Đóng" : "Dismiss"}
            title={isVi ? "Đóng" : "Dismiss"}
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
            className="ui-btn ui-btn-ghost ui-btn-sm"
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
            className="ui-btn ui-btn-secondary ui-btn-sm"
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
            className="ui-btn ui-btn-primary ui-btn-sm"
          >
            {isVi ? "Đồng ý tất cả" : "Accept all"}
          </button>
        </div>

        {/* Compact customization panel */}
        {isCustomizing ? (
          <div
            id="cookie-customize-panel"
            className="brush-rule-top mt-3 space-y-2.5 pt-3 text-xs"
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

            <div className="flex items-center justify-between gap-3 pt-2.5">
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
                className="ui-switch"
                aria-label={
                  isVi ? "Bật tắt cookie phân tích" : "Toggle analytics cookies"
                }
              />
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => void persistConsent("customized", preferences)}
              className="ui-btn ui-btn-primary ui-btn-sm mt-1 w-full"
            >
              {isVi ? "Lưu cài đặt tùy chọn" : "Save preferences"}
            </button>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
