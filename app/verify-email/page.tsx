"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { extractApiMessage, normalizeAuthMessage } from "@/lib/auth/messages";
import { apiClient } from "@/lib/api";

function VerifyEmailPageContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    let isMounted = true;

    const verify = async () => {
      if (!token) {
        if (!isMounted) return;
        setStatus("error");
        setMessage("Missing verification token.");
        return;
      }

      try {
        const response = await apiClient.post<{ message?: string }>(
          "/api/v1/auth/verify-email",
          { token },
        );

        if (!isMounted) return;
        setStatus("success");
        setMessage(response?.message || "Email verified successfully");
      } catch (error: any) {
        if (!isMounted) return;
        setStatus("error");
        setMessage(
          normalizeAuthMessage(
            extractApiMessage(error, "Unable to verify this email right now."),
          ),
        );
      }
    };

    void verify();

    return () => {
      isMounted = false;
    };
  }, [token]);

  return (
    <div className="brush flex w-full max-w-[920px] flex-col gap-8 px-5 py-8 md:px-8">
      <section className="ui-panel p-6 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
          Email verification
        </p>
        <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-text sm:text-3xl">
          {status === "success"
            ? "Your email is verified"
            : status === "error"
              ? "This verification link could not be completed"
              : "We are verifying your email"}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-text-muted">
          {message}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link className="ui-btn ui-btn-primary" href="/login">
            Go to sign in
          </Link>
          <Link className="ui-btn ui-btn-secondary" href="/register">
            Back to register
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="brush flex min-h-screen items-center justify-center bg-bg">
          <span className="ui-spinner size-8 text-accent" />
        </div>
      }
    >
      <VerifyEmailPageContent />
    </Suspense>
  );
}
