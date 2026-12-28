"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/browser";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Auto-recover from deployment chunk skew (ChunkLoadError)
    const isChunkError =
      error.name === "ChunkLoadError" ||
      error.message?.includes("Loading chunk") ||
      error.message?.includes("Failed to fetch dynamically imported module");

    if (isChunkError && typeof window !== "undefined") {
      const lastReload = sessionStorage.getItem("chunk_reload_ts");
      const now = Date.now();
      // Reload once if within 15 seconds
      if (!lastReload || now - Number(lastReload) > 15000) {
        sessionStorage.setItem("chunk_reload_ts", String(now));
        window.location.reload();
        return;
      }
    }

    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      Sentry.captureException(error);
    } else {
      console.error(error);
    }
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-bg text-text">
        <div className="flex min-h-screen items-center justify-center p-6">
          <div className="ui-panel w-full max-w-xl p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
              Application Error
            </p>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Something went wrong while rendering this page
            </h1>
            <p className="mt-4 text-sm leading-7 text-text-muted">
              The error has been captured for investigation when Sentry is
              enabled. You can retry the action or return to the homepage.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.location.reload();
                  } else {
                    reset();
                  }
                }}
                className="ui-btn ui-btn-primary"
                type="button"
              >
                Try again
              </button>
              <Link href="/" className="ui-btn ui-btn-secondary">
                Back home
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
