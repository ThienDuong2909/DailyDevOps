"use client";

import Link from "next/link";
import { useState } from "react";
import { KeyRound } from "lucide-react";
import toast from "react-hot-toast";
import { extractApiMessage, normalizeAuthMessage } from "@/lib/auth/messages";
import { apiClient } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [resetUrl, setResetUrl] = useState("");

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      const response = await apiClient.post<{
        message?: string;
        data?: {
          resetToken?: string | null;
        };
      }>("/api/v1/auth/forgot-password", {
        email,
      });

      const nextMessage =
        response?.message ||
        "If that email exists, a reset link has been sent.";
      const nextResetUrl = response?.data?.resetToken
        ? `/reset-password?token=${encodeURIComponent(response.data.resetToken)}`
        : "";

      setMessage(nextMessage);
      setResetUrl(nextResetUrl);
      toast.success("Password reset instructions processed.");
    } catch (error: any) {
      const errorMessage = normalizeAuthMessage(
        extractApiMessage(
          error,
          "Unable to process your password reset right now.",
        ),
      );
      setMessage(errorMessage);
      setResetUrl("");
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="brush flex min-h-screen flex-col bg-bg text-text">
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="ui-panel w-full max-w-[480px]">
          <div className="flex flex-col items-center px-5 pb-6 pt-8 text-center sm:px-8">
            <div className="brush-blob mb-4 flex size-16 items-center justify-center">
              <KeyRound className="size-6 text-text" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-text sm:text-[1.75rem]">
              Reset your password
            </h1>
            <p className="pt-2 text-base leading-relaxed text-text-muted">
              Enter your account email and we will send you a reset link.
            </p>
          </div>

          <div className="px-5 pb-8 sm:px-8">
            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="forgot-email"
                  className="text-text text-sm font-medium leading-normal"
                >
                  Email Address
                </label>
                <input
                  id="forgot-email"
                  className="ui-field"
                  placeholder="you@devopsblog.com"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              {message ? (
                <div role="status" className="brush-note p-3 text-sm text-text">
                  {message}
                  {resetUrl ? (
                    <div className="mt-2">
                      <Link className="ui-link font-semibold" href={resetUrl}>
                        Open reset link
                      </Link>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="ui-btn ui-btn-primary w-full"
              >
                {isSubmitting ? "Sending reset link..." : "Send reset link"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link
                className="ui-link inline-flex min-h-[44px] items-center text-sm"
                href="/login"
              >
                Back to sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
