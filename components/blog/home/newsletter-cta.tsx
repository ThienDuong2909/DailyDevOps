import Link from "next/link";
import { NewsletterSignupForm } from "@/components/blog/newsletter-signup-form";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { withLocale } from "@/lib/i18n/config";
import { authStore } from "@/stores/auth-store";

export function NewsletterCta() {
  const locale = useLocale();
  const dictionary = useDictionary();
  const isAuthenticated = authStore((s) => s.isAuthenticated);

  if (isAuthenticated) {
    return null;
  }

  return (
    <section
      aria-label={dictionary.blog.newsletterCtaTitle}
      className="w-full rounded-md border border-border bg-surface p-6 sm:p-8"
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(440px,540px)] lg:items-center lg:gap-10">
        <div className="max-w-xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            {dictionary.blog.newsletterCtaTitle}
          </p>
          <h2 className="text-xl font-bold tracking-tight text-text sm:text-2xl">
            {dictionary.blog.stayInLoopTitle}
          </h2>
          <p className="text-sm leading-relaxed text-text-muted">
            {dictionary.blog.stayInLoopBody}
          </p>
        </div>

        <div className="min-w-0">
          <NewsletterSignupForm
            buttonClassName="h-10 min-h-[40px] rounded px-5 sm:col-span-2 xl:col-span-1"
            buttonLabel={dictionary.blog.subscribe}
            formClassName="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
            helperText={dictionary.blog.weeklyNotes}
            inputClassName="h-10 min-h-[40px] w-full rounded border border-border-strong bg-bg px-3.5 py-2 text-sm text-text placeholder:text-text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
            tone="surface"
          />
          <p className="mt-3 text-xs text-text-muted">
            {dictionary.blog.fullArchivePrompt}{" "}
            <Link
              className="rounded font-medium text-accent underline underline-offset-4 transition-colors duration-150 hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              href={withLocale("/newsletter", locale)}
            >
              {dictionary.blog.visitNewsletterPage}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
