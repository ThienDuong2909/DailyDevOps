"use client";

import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { apiClient } from "@/lib/api";

type ResendVerificationFormProps = {
  defaultEmail?: string;
};

export function ResendVerificationForm({
  defaultEmail = "",
}: ResendVerificationFormProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [verificationUrl, setVerificationUrl] = useState("");

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      const response = await apiClient.post<{
        message?: string;
        data?: {
          verificationToken?: string | null;
        };
      }>("/api/v1/auth/resend-verification", { email });

      setMessage(
        response?.message ||
          "If that account exists, a verification email has been sent.",
      );
      setVerificationUrl(
        response?.data?.verificationToken
          ? `/verify-email?token=${encodeURIComponent(response.data.verificationToken)}`
          : "",
      );
      toast.success("Verification email flow processed.");
    } catch (error: any) {
      const nextMessage =
        error?.response?.data?.message ||
        "Unable to resend verification right now.";
      setMessage(nextMessage);
      setVerificationUrl("");
      toast.error(nextMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="brush-rule-top pt-6">
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <label
          htmlFor="resend-verification-email"
          className="text-sm font-medium text-text"
        >
          Resend verification email
        </label>
        <input
          id="resend-verification-email"
          className="ui-field"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@devopsblog.com"
          required
          type="email"
          value={email}
        />
        <button
          className="ui-btn ui-btn-primary"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Sending..." : "Resend verification"}
        </button>
      </form>

      {message ? (
        <div className="mt-3 text-sm text-text-muted">
          <p>{message}</p>
          {verificationUrl ? (
            <Link
              className="ui-link mt-2 inline-flex font-semibold"
              href={verificationUrl}
            >
              Open verification link
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
