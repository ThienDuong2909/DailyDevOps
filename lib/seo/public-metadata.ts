import type { Metadata } from "next";
import type { SiteLocale } from "@/lib/i18n/config";
import { SITE_URL } from "@/lib/constants/site";

export function normalizeTagSlug(slug: string): string {
  return slug.replace(/^\/+/, "");
}

export function humanizeTagSlug(slug: string): string {
  const cleaned = normalizeTagSlug(slug).trim();
  if (!cleaned) return "";
  return cleaned
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function buildContactMetadata(
  locale: SiteLocale = "vi",
  siteUrl = SITE_URL,
): Metadata {
  const isEnglish = locale === "en";
  const title = isEnglish ? "Contact Daily DevOps" : "Liên hệ Daily DevOps";
  const socialTitle = `${title} | DevOps Blog`;
  const description = isEnglish
    ? "Reach Daily DevOps for editorial ideas, partnership requests, newsletter support, and technical collaboration conversations."
    : "Liên hệ Daily DevOps để trao đổi ý tưởng bài viết, nhu cầu hợp tác, hỗ trợ newsletter và các cuộc trao đổi kỹ thuật liên quan.";
  const canonicalUrl = `${siteUrl}/contact`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: isEnglish ? "en_US" : "vi_VN",
      title: socialTitle,
      description,
      url: canonicalUrl,
      siteName: "Daily DevOps",
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export function buildTagMetadata({
  tag,
  locale = "vi",
  siteUrl = SITE_URL,
}: {
  tag: { name: string; slug: string } | null;
  locale?: SiteLocale;
  siteUrl?: string;
}): Metadata {
  const isEnglish = locale === "en";

  if (!tag) {
    return {
      title: isEnglish ? "Tag Not Found" : "Không tìm thấy thẻ",
      description: isEnglish
        ? "The requested tag could not be found."
        : "Không tìm thấy thẻ bạn yêu cầu.",
      alternates: {
        canonical: null,
      },
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonicalSlug = normalizeTagSlug(tag.slug);
  const displayName = tag.name.trim() || humanizeTagSlug(canonicalSlug);
  const title = isEnglish
    ? `#${displayName} Articles`
    : `Bài viết gắn thẻ #${displayName}`;
  const socialTitle = `${title} | DevOps Blog`;
  const description = isEnglish
    ? `Browse Daily DevOps articles tagged with ${displayName}.`
    : `Khám phá các bài viết Daily DevOps được gắn thẻ ${displayName}.`;
  const canonicalUrl = `${siteUrl}/tag/${canonicalSlug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: isEnglish ? "en_US" : "vi_VN",
      title: socialTitle,
      description,
      url: canonicalUrl,
      siteName: "Daily DevOps",
    },
    twitter: {
      card: "summary",
      title: socialTitle,
      description,
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export function buildWebsiteJsonLd(siteUrl = SITE_URL) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "DevOps Blog",
    url: siteUrl,
    description:
      "Expert articles on Kubernetes, CI/CD, Cloud Architecture and DevOps best practices.",
    publisher: {
      "@type": "Organization",
      name: "DevOps Blog",
      url: siteUrl,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export const ROBOTS_DISALLOWED_PATHS = [
  "/admin",
  "/admin/",
  "/api",
  "/api/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/account",
  "/account/",
  "/search",
  "/*?search=",
  "/tag",
  "/tag/",
  "/about",
  "/contact",
  "/newsletter",
  "/privacy-policy",
  "/terms-of-service",
  "/cookie-policy",
  "/dmca-policy",
] as const;
