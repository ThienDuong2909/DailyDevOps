"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Terminal } from "lucide-react";
import toast from "react-hot-toast";
import { ResendVerificationForm } from "@/components/auth/resend-verification-form";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuthStore } from "@/hooks/use-auth";
import { extractApiMessage, normalizeAuthMessage } from "@/lib/auth/messages";
import { resolvePostLoginRoute } from "@/lib/auth/redirects";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const {
    initializeAuth,
    login,
    verifyMfaLogin,
    isAuthenticated,
    isInitialized,
    isLoading,
    error,
    clearError,
    user,
  } = useAuthStore();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [mfaStep, setMfaStep] = useState<{
    challengeToken: string;
    challengeExpiresAt?: number;
    email: string;
  } | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const shouldShowResendVerification =
    typeof error === "string" &&
    error.toLowerCase().includes("verify your email");
  let submitButtonLabel = "Sign In";
  if (isLoading) {
    submitButtonLabel = "Signing in...";
  } else if (mfaStep) {
    submitButtonLabel = "Verify Code";
  }

  useEffect(() => {
    void initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (!isInitialized || !isAuthenticated) {
      return;
    }

    router.replace(resolvePostLoginRoute(user?.role));
  }, [isAuthenticated, isInitialized, router, user?.role]);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    clearError();

    try {
      if (mfaStep) {
        await verifyMfaLogin({
          challengeToken: mfaStep.challengeToken,
          token: mfaCode,
        });
        toast.success("Two-step verification complete!");
        const nextRoute = resolvePostLoginRoute(
          useAuthStore.getState().user?.role,
        );
        router.push(nextRoute);
        return;
      }

      const result = await login(formData);

      if (result?.mfaRequired && result.challengeToken) {
        setMfaStep({
          challengeToken: result.challengeToken,
          challengeExpiresAt: result.challengeExpiresAt,
          email: formData.email,
        });
        setMfaCode("");
        toast.success(
          "Enter the authentication code from your authenticator app",
        );
        return;
      }

      toast.success("Login successful!");
      const nextRoute = resolvePostLoginRoute(
        useAuthStore.getState().user?.role,
      );
      router.push(nextRoute);
    } catch (err) {
      const nextMessage = normalizeAuthMessage(
        extractApiMessage(err, error || "Unable to sign in right now."),
      );
      toast.error(nextMessage);
    }
  };

  if (!isInitialized && isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <span className="ui-spinner size-8 text-accent" />
      </div>
    );
  }

  return (
    <div className="brush flex min-h-screen flex-col bg-bg text-text">
      {/* Main Layout Container */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        {/* Login Card */}
        <div className="ui-panel w-full max-w-[480px]">
          {/* Header Section */}
          <div className="flex flex-col items-center px-5 pb-6 pt-8 text-center sm:px-8">
            <div className="brush-blob mb-4 flex size-16 items-center justify-center">
              <Terminal className="size-6 text-text" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-text sm:text-[1.75rem]">
              Sign in to DevOps Blog
            </h1>
            <p className="pt-2 text-base leading-relaxed text-text-muted">
              Continue to your workspace. We will route you to the right area
              based on your role.
            </p>
          </div>

          {/* Form Section */}
          <div className="px-5 pb-8 sm:px-8">
            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              {/* Error Message */}
              {error && (
                <div
                  id="login-error"
                  role="alert"
                  className="brush-note flex items-start gap-2 p-3 text-sm text-danger"
                >
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </div>
              )}

              {!mfaStep ? (
                <>
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="login-email"
                      className="text-text text-sm font-medium leading-normal"
                    >
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? "login-error" : undefined}
                      className="ui-field"
                      placeholder="you@devopsblog.com"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <label
                        htmlFor="login-password"
                        className="text-text text-sm font-medium leading-normal"
                      >
                        Password
                      </label>
                    </div>
                    <div className="relative">
                      <input
                        id="login-password"
                        aria-invalid={error ? true : undefined}
                        aria-describedby={error ? "login-error" : undefined}
                        className="ui-field pr-12"
                        placeholder="Enter your password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        required
                      />
                      <button
                        type="button"
                        className="ui-icon-btn absolute inset-y-0 right-0.5 my-auto"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={
                          showPassword ? "Hide characters" : "Show characters"
                        }
                        title={
                          showPassword ? "Hide characters" : "Show characters"
                        }
                        aria-pressed={showPassword}
                        aria-controls="login-password"
                      >
                        {showPassword ? (
                          <EyeOff className="size-5" aria-hidden="true" />
                        ) : (
                          <Eye className="size-5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <div className="flex justify-end">
                      <Link
                        className="ui-link inline-flex min-h-[40px] items-center text-sm font-medium"
                        href="/forgot-password"
                      >
                        Forgot password?
                      </Link>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-text">
                      Two-step verification
                    </p>
                    <p className="mt-1 text-sm text-text-muted">
                      Enter the 6-digit code from your authenticator app for{" "}
                      <span className="font-semibold text-text">
                        {mfaStep.email}
                      </span>
                      .
                    </p>
                  </div>
                  <input
                    aria-label="Authentication Code"
                    className="ui-field tracking-[0.35em]"
                    placeholder="123456"
                    inputMode="numeric"
                    maxLength={6}
                    value={mfaCode}
                    onChange={(event) =>
                      setMfaCode(
                        event.target.value.replaceAll(/\D/g, "").slice(0, 6),
                      )
                    }
                    required
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setMfaStep(null);
                      setMfaCode("");
                      clearError();
                    }}
                    className={cn(
                      buttonVariants({ variant: "link", size: "sm" }),
                      "h-auto px-0 py-0",
                    )}
                  >
                    Use a different account
                  </button>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={isLoading}
                  loading={isLoading}
                  className="w-full text-base"
                >
                  <span className="truncate">{submitButtonLabel}</span>
                </Button>
              </div>
            </form>

            {/* Footer/Copyright */}
            <div className="mt-8 text-center">
              <p className="mb-2 text-sm text-text-muted">
                Need an account?{" "}
                <Link className="ui-link font-semibold" href="/register">
                  Register here
                </Link>
              </p>
              <p className="text-xs text-text-muted">
                © 2026 DevOps Blog. All rights reserved.
              </p>
            </div>

            {shouldShowResendVerification ? (
              <div className="mt-6">
                <ResendVerificationForm defaultEmail={formData.email} />
              </div>
            ) : null}
          </div>
        </div>

        {/* Additional Links */}
        <div className="mt-6 text-center">
          <Link
            className="ui-link-quiet inline-flex min-h-[44px] items-center gap-1.5 text-sm"
            href="/"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Return to Blog</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
