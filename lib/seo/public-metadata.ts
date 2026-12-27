import type { Metadata } from "next";
import type { SiteLocale } from "@/lib/i18n/config";
import { SITE_URL } from "@/lib/constants/site";

export const INDEXABLE_ROBOTS: Metadata["robots"] = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-video-preview": -1,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
};

export function buildRootMetadata(siteUrl = SITE_URL): Metadata {
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "DevOps Blog - Automate Everything, Deploy Anywhere",
      template: "%s | DevOps Blog",
    },
    description:
      "The leading platform for DevOps insights, cloud-native technologies, and automation best practices. Expert articles on Kubernetes, CI/CD, Docker, and Cloud Architecture.",
    keywords: [
      "DevOps",
      "Kubernetes",
      "Docker",
      "CI/CD",
      "Cloud",
      "Automation",
      "Infrastructure as Code",
      "Monitoring",
      "Container Orchestration",
    ],
    authors: [{ name: "DevOps Team" }],
    creator: "DevOps Blog Team",
    publisher: "DevOps Blog",
    twitter: {
      card: "summary_large_image",
      title: "DevOps Blog",
      description: "The leading platform for DevOps insights",
    },
    manifest: "/site.webmanifest",
    icons: {
      icon: [
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    },
  };
}

export function buildHomeMetadata(
  locale: SiteLocale = "vi",
  siteUrl = SITE_URL,
): Metadata {
  const isEnglish = locale === "en";
  const title = isEnglish
    ? "DevOps Blog - Automate Everything, Deploy Anywhere"
    : "Daily DevOps — Automate Everything, Deploy Anywhere";
  const description = isEnglish
    ? "The leading platform for DevOps insights, Kubernetes guides, CI/CD pipelines, and cloud automation practices."
    : "DevOps Blog — Nguồn tài liệu thực chiến dành cho kỹ sư DevOps, SRE và Platform Engineer. Chuyên sâu về Kubernetes, Docker, CI/CD, ArgoCD và Monitoring.";

  return {
    title,
    description,
    alternates: {
      canonical: siteUrl,
    },
    openGraph: {
      type: "website",
      locale: isEnglish ? "en_US" : "vi_VN",
      title,
      description,
      url: siteUrl,
      siteName: "DevOps Blog",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: INDEXABLE_ROBOTS,
  };
}

export function buildNotFoundMetadata(locale: SiteLocale = "vi"): Metadata {
  const isEnglish = locale === "en";
  return {
    title: isEnglish ? "Page Not Found" : "Không tìm thấy trang",
    description: isEnglish
      ? "The page you requested does not exist or is no longer publicly available."
      : "Đường dẫn bạn truy cập không tồn tại hoặc không còn công khai.",
    alternates: {
      canonical: null,
    },
    robots: {
      index: false,
      follow: false,
    },
  };
}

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
