"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiClient } from "@/lib/api";
import { useLocale } from "@/components/i18n/locale-provider";
import { withLocale } from "@/lib/i18n/config";

function NewsletterConfirmPageContent() {
  const searchParams = useSearchParams();
  const locale = useLocale();
  const token = searchParams.get("token")?.trim() || "";
  const copy =
    locale === "en"
      ? {
          loadingMessage: "Confirming your newsletter subscription...",
          missingToken: "Missing confirmation token.",
          successFallback: "Subscription confirmed successfully.",
          errorFallback: "Unable to confirm this subscription.",
          eyebrow: "Newsletter confirmation",
          successTitle: "Your subscription is confirmed",
          errorTitle: "This confirmation link could not be completed",
          loadingTitle: "Confirming your subscription",
          backToNewsletter: "Back to newsletter",
          goHome: "Go to homepage",
        }
      : {
          loadingMessage: "Đang xác nhận đăng ký bản tin...",
          missingToken: "Thiếu mã xác nhận.",
          successFallback: "Đã xác nhận đăng ký thành công.",
          errorFallback: "Không thể xác nhận đăng ký này.",
          eyebrow: "Xác nhận bản tin",
          successTitle: "Đăng ký của bạn đã được xác nhận",
          errorTitle: "Không thể hoàn tất liên kết xác nhận này",
          loadingTitle: "Đang xác nhận đăng ký của bạn",
          backToNewsletter: "Quay lại bản tin",
          goHome: "Về trang chủ",
        };

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const [message, setMessage] = useState(copy.loadingMessage);

  useEffect(() => {
    let isMounted = true;

    const confirmSubscription = async () => {
      if (!token) {
        if (!isMounted) return;
        setStatus("error");
        setMessage(copy.missingToken);
        return;
      }

      try {
        const response = await apiClient.post<{ message?: string }>(
          "/api/v1/subscribers/confirm",
          { token },
        );

        if (!isMounted) return;
        setStatus("success");
        setMessage(response?.message || copy.successFallback);
      } catch (error: unknown) {
        if (!isMounted) return;
        const fallbackMessage = copy.errorFallback;
        const errorMessage =
          typeof error === "object" &&
          error !== null &&
          "response" in error &&
          typeof error.response === "object" &&
          error.response !== null &&
          "data" in error.response &&
          typeof error.response.data === "object" &&
          error.response.data !== null &&
          "message" in error.response.data &&
          typeof error.response.data.message === "string"
            ? error.response.data.message
            : fallbackMessage;

        setStatus("error");
        setMessage(errorMessage);
      }
    };

    void confirmSubscription();

    return () => {
      isMounted = false;
    };
  }, [copy.errorFallback, copy.missingToken, copy.successFallback, token]);

  return (
    <div className="flex w-full max-w-[720px] flex-col gap-6 pb-8">
      <section className="rounded-md border border-border bg-surface p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
          {copy.eyebrow}
        </p>
        <h1 className="mt-2 text-[clamp(1.75rem,3.8vw,2.25rem)] font-bold leading-[1.2] tracking-[-0.015em] text-text">
          {status === "success"
            ? copy.successTitle
            : status === "error"
              ? copy.errorTitle
              : copy.loadingTitle}
        </h1>
        <p
          role={status === "error" ? "alert" : "status"}
          aria-live={status === "error" ? "assertive" : "polite"}
          className={
            status === "error"
              ? "mt-3 text-sm leading-relaxed text-danger"
              : status === "success"
                ? "mt-3 text-sm leading-relaxed text-success"
                : "mt-3 text-sm leading-relaxed text-text-muted"
          }
        >
          {message}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={withLocale("/newsletter", locale)}
            className="inline-flex min-h-[40px] items-center rounded-sm bg-accent px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            {copy.backToNewsletter}
          </Link>
          <Link
            href={withLocale("/", locale)}
            className="inline-flex min-h-[40px] items-center rounded-sm border border-border-strong bg-surface px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {copy.goHome}
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function NewsletterConfirmPage() {
  return (
    <Suspense
      fallback={
        <div className="flex w-full max-w-[720px] flex-col gap-6 pb-8">
          <section className="rounded-md border border-border bg-surface p-6 sm:p-8">
            <div className="h-24 animate-pulse rounded-sm bg-surface-muted" />
          </section>
        </div>
      }
    >
      <NewsletterConfirmPageContent />
    </Suspense>
  );
}
