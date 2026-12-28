"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { extractApiMessage, normalizeAuthMessage } from "@/lib/auth/messages";
import { apiClient } from "@/lib/api";

function ResetPasswordPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!token) {
      const nextMessage = "Missing reset token.";
      setMessage(nextMessage);
      toast.error(nextMessage);
      return;
    }

    if (password !== confirmPassword) {
      const nextMessage = "Passwords do not match.";
      setMessage(nextMessage);
      toast.error(nextMessage);
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await apiClient.post<{ message?: string }>(
        "/api/v1/auth/reset-password",
        {
          token,
          password,
        },
      );

      const nextMessage = response?.message || "Password reset successfully";
      setMessage(nextMessage);
      toast.success(nextMessage);
      window.setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch (error: any) {
      const nextMessage = normalizeAuthMessage(
        extractApiMessage(error, "Unable to reset your password right now."),
      );
      setMessage(nextMessage);
      toast.error(nextMessage);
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
              <ShieldCheck className="size-6 text-text" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-text sm:text-[1.75rem]">
              Choose a new password
            </h1>
            <p className="pt-2 text-base leading-relaxed text-text-muted">
              Create a new password for your DevOps Daily account.
            </p>
          </div>

          <div className="px-5 pb-8 sm:px-8">
            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="reset-password"
                  className="text-text text-sm font-medium leading-normal"
                >
                  New Password
                </label>
                <input
                  id="reset-password"
                  className="ui-field"
                  placeholder="Enter a new password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={6}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="reset-confirm"
                  className="text-text text-sm font-medium leading-normal"
                >
                  Confirm Password
                </label>
                <input
                  id="reset-confirm"
                  className="ui-field"
                  placeholder="Re-enter your new password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  minLength={6}
                />
              </div>

              {message ? (
                <div role="status" className="brush-note p-3 text-sm text-text">
                  {message}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="ui-btn ui-btn-primary w-full"
              >
                {isSubmitting ? "Resetting password..." : "Reset password"}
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

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="brush flex min-h-screen items-center justify-center bg-bg">
          <span className="ui-spinner size-8 text-accent" />
        </div>
      }
    >
      <ResetPasswordPageContent />
    </Suspense>
  );
}
