"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api";
import { trackNewsletterSubscribe } from "@/lib/analytics";
import { withLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

type NewsletterSignupFormProps = {
  buttonLabel?: string;
  className?: string;
  formClassName?: string;
  helperText?: string;
  inputClassName?: string;
  buttonClassName?: string;
  stacked?: boolean;
  showLabels?: boolean;
  tone?: "gradient" | "surface";
};

type NewsletterStatus = "idle" | "success" | "error";

function getErrorMessage(error: unknown, fallbackMessage: string) {
  if (
    typeof error !== "object" ||
    error === null ||
    !("response" in error) ||
    typeof error.response !== "object" ||
    error.response === null ||
    !("data" in error.response) ||
    typeof error.response.data !== "object" ||
    error.response.data === null ||
    !("message" in error.response.data) ||
    typeof error.response.data.message !== "string"
  ) {
    return fallbackMessage;
  }

  const raw = error.response.data.message.trim();
  if (
    !raw ||
    raw.length > 240 ||
    /prisma|sql|stack|econnrefused|typeerror/i.test(raw)
  ) {
    return fallbackMessage;
  }

  return raw;
}

function getHelperColorClassName(
  status: NewsletterStatus,
  tone: NewsletterSignupFormProps["tone"],
) {
  if (status === "success") {
    return tone === "gradient" ? "text-emerald-100" : "text-success";
  }

  if (status === "error") {
    return tone === "gradient" ? "text-red-100" : "text-danger";
  }

  return tone === "gradient" ? "text-white/85" : "text-text-muted";
}

export function NewsletterSignupForm({
  buttonLabel,
  className = "",
  formClassName,
  helperText,
  inputClassName = "",
  buttonClassName = "",
  stacked = false,
  showLabels = false,
  tone = "surface",
}: Readonly<NewsletterSignupFormProps>) {
  const locale = useLocale();
  const dictionary = useDictionary();
  const nameId = useId();
  const emailId = useId();

  const initialHelperText =
    helperText ?? dictionary.newsletterForm.defaultHelper;
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<NewsletterStatus>("idle");
  const [message, setMessage] = useState(initialHelperText);
  const [confirmationUrl, setConfirmationUrl] = useState("");

  const labels =
    locale === "en"
      ? {
          name: "Name (optional)",
          email: "Email address",
        }
      : {
          name: "Tên (không bắt buộc)",
          email: "Địa chỉ email",
        };

  const resolvedFormClassName = useMemo(() => {
    if (formClassName) {
      return formClassName;
    }

    if (stacked) {
      return "flex flex-col gap-3";
    }

    return "flex flex-col gap-2.5 sm:flex-row";
  }, [formClassName, stacked]);

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim()) {
      setStatus("error");
      setMessage(dictionary.newsletterForm.missingEmail);
      return;
    }

    try {
      setIsSubmitting(true);
      setStatus("idle");
      setMessage(dictionary.newsletterForm.submittingMessage);

      const response = await apiClient.post<{
        message?: string;
        data?: {
          confirmationToken?: string | null;
        };
      }>("/api/v1/subscribers", {
        email: email.trim(),
        name: name.trim() || undefined,
      });

      const nextConfirmationUrl = response?.data?.confirmationToken
        ? withLocale(
            `/newsletter/confirm?token=${encodeURIComponent(response.data.confirmationToken)}`,
            locale,
          )
        : "";

      setStatus("success");
      setMessage(response?.message ?? dictionary.newsletterForm.successMessage);
      setConfirmationUrl(nextConfirmationUrl);
      trackNewsletterSubscribe("newsletter_form");
      setEmail("");
      setName("");
    } catch (error: unknown) {
      const fallbackMessage = dictionary.newsletterForm.errorMessage;
      const errorMessage = getErrorMessage(error, fallbackMessage);

      setStatus("error");
      setMessage(errorMessage);
      setConfirmationUrl("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const helperColorClassName = getHelperColorClassName(status, tone);
  const baseInputClass =
    "min-h-[40px] w-full min-w-0 rounded-sm border border-border-strong bg-bg px-3.5 py-2 text-sm text-text placeholder:text-text-faint transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25";

  return (
    <div className={className}>
      <form
        className={resolvedFormClassName}
        onSubmit={handleSubmit}
        noValidate
      >
        <div className={cn("min-w-0", !stacked && !formClassName && "flex-1")}>
          <label
            htmlFor={nameId}
            className={
              showLabels
                ? "mb-1.5 block text-xs font-medium text-text-muted"
                : "sr-only"
            }
          >
            {labels.name}
          </label>
          <input
            id={nameId}
            autoComplete="name"
            className={cn(baseInputClass, inputClassName)}
            onChange={(event) => setName(event.target.value)}
            placeholder={dictionary.newsletterForm.namePlaceholder}
            type="text"
            value={name}
          />
        </div>

        <div className={cn("min-w-0", !stacked && !formClassName && "flex-1")}>
          <label
            htmlFor={emailId}
            className={
              showLabels
                ? "mb-1.5 block text-xs font-medium text-text-muted"
                : "sr-only"
            }
          >
            {labels.email}
          </label>
          <input
            id={emailId}
            autoComplete="email"
            aria-invalid={
              status === "error" && !email.trim() ? true : undefined
            }
            className={cn(baseInputClass, inputClassName)}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={dictionary.newsletterForm.emailPlaceholder}
            required
            type="email"
            value={email}
          />
        </div>

        <Button
          className={cn(
            "min-h-[40px] shrink-0 rounded-sm px-5",
            stacked && "w-full",
            buttonClassName,
          )}
          disabled={isSubmitting}
          loading={isSubmitting}
          type="submit"
        >
          {isSubmitting
            ? dictionary.newsletterForm.submitting
            : (buttonLabel ?? dictionary.blog.subscribe)}
        </Button>
      </form>

      <p
        role={status === "error" ? "alert" : "status"}
        aria-live={status === "error" ? "assertive" : "polite"}
        className={cn(
          "mt-2.5 min-h-[1.25rem] text-xs leading-5",
          helperColorClassName,
        )}
      >
        {message}
      </p>

      {status === "success" && confirmationUrl ? (
        <div className="mt-3 rounded-sm border border-border bg-surface-muted px-3.5 py-3">
          <p className="text-xs leading-5 text-text-muted">
            {dictionary.newsletterForm.confirmNow}
          </p>
          <Link
            className="mt-1.5 inline-flex rounded text-xs font-semibold text-accent underline underline-offset-4 transition-colors duration-150 hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            href={confirmationUrl}
          >
            {dictionary.newsletterForm.openConfirmationLink}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
