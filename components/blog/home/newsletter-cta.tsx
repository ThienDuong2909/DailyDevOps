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
      className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:items-start"
    >
      <div className="max-w-xl space-y-2">
        <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
          {dictionary.blog.stayInLoopTitle}
        </h2>
        <p className="leading-relaxed text-text-muted">
          {dictionary.blog.stayInLoopBody}
        </p>
      </div>

      <div className="min-w-0">
        <NewsletterSignupForm
          buttonClassName="justify-self-start"
          buttonLabel={dictionary.blog.subscribe}
          formClassName="grid min-w-0 grid-cols-1 items-end gap-x-8 gap-y-6 pb-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
          helperText={dictionary.blog.weeklyNotes}
          showLabels
          tone="surface"
        />
        <p className="mt-2 text-sm text-text-muted">
          {dictionary.blog.fullArchivePrompt}{" "}
          <Link
            className="ui-link font-medium"
            href={withLocale("/newsletter", locale)}
          >
            {dictionary.blog.visitNewsletterPage}
          </Link>
        </p>
      </div>
    </section>
  );
}
