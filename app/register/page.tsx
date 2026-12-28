"use client";

import Link from "next/link";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import toast from "react-hot-toast";
import { ResendVerificationForm } from "@/components/auth/resend-verification-form";
import { Button } from "@/components/ui/button";
import { extractApiMessage, normalizeAuthMessage } from "@/lib/auth/messages";
import { apiClient } from "@/lib/api";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
  });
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
      }>("/api/v1/auth/register", formData);

      setMessage(
        response?.message ||
          "Account created. Check your inbox to verify your email.",
      );
      setVerificationUrl(
        response?.data?.verificationToken
          ? `/verify-email?token=${encodeURIComponent(response.data.verificationToken)}`
          : "",
      );
      toast.success("Account created successfully.");
      setFormData({
        email: "",
        password: "",
        firstName: "",
        lastName: "",
      });
    } catch (error: any) {
      const nextMessage = normalizeAuthMessage(
        extractApiMessage(error, "Unable to create your account right now."),
      );
      setMessage(nextMessage);
      setVerificationUrl("");
      toast.error(nextMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="brush flex min-h-screen flex-col bg-bg text-text">
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="ui-panel w-full max-w-[520px]">
          <div className="flex flex-col items-center px-5 pb-6 pt-8 text-center sm:px-8">
            <div className="brush-blob mb-4 flex size-16 items-center justify-center">
              <UserPlus className="size-6 text-text" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-text sm:text-[1.75rem]">
              Create your DevOps Daily account
            </h1>
            <p className="pt-2 text-base leading-relaxed text-text-muted">
              Register as an author account, then verify your email before
              signing in.
            </p>
          </div>

          <div className="px-5 pb-8 sm:px-8">
            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              <div className="grid gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="register-first-name"
                    className="text-sm font-medium leading-normal text-text"
                  >
                    First Name
                  </label>
                  <input
                    id="register-first-name"
                    className="ui-field"
                    required
                    value={formData.firstName}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        firstName: event.target.value,
                      })
                    }
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="register-last-name"
                    className="text-sm font-medium leading-normal text-text"
                  >
                    Last Name
                  </label>
                  <input
                    id="register-last-name"
                    className="ui-field"
                    required
                    value={formData.lastName}
                    onChange={(event) =>
                      setFormData({ ...formData, lastName: event.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="register-email"
                  className="text-sm font-medium leading-normal text-text"
                >
                  Email Address
                </label>
                <input
                  id="register-email"
                  className="ui-field"
                  required
                  type="email"
                  value={formData.email}
                  onChange={(event) =>
                    setFormData({ ...formData, email: event.target.value })
                  }
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="register-password"
                  className="text-sm font-medium leading-normal text-text"
                >
                  Password
                </label>
                <input
                  id="register-password"
                  className="ui-field"
                  minLength={6}
                  required
                  type="password"
                  value={formData.password}
                  onChange={(event) =>
                    setFormData({ ...formData, password: event.target.value })
                  }
                />
              </div>

              {message ? (
                <div role="status" className="brush-note p-3 text-sm text-text">
                  {message}
                  {verificationUrl ? (
                    <div className="mt-2">
                      <Link
                        className="ui-link font-semibold"
                        href={verificationUrl}
                      >
                        Open verification link
                      </Link>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <Button
                className="w-full text-base"
                disabled={isSubmitting}
                loading={isSubmitting}
                type="submit"
              >
                {isSubmitting ? "Creating account..." : "Create account"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Link
                className="ui-link inline-flex min-h-[44px] items-center text-sm"
                href="/login"
              >
                Already have an account? Sign in
              </Link>
            </div>

            <div className="mt-6">
              <ResendVerificationForm defaultEmail={formData.email} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
