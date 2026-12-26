import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants/site";
import { ROBOTS_DISALLOWED_PATHS } from "@/lib/seo/public-metadata";

const siteUrl = SITE_URL;

export default function robots(): MetadataRoute.Robots {
  const disallowedPaths = [...ROBOTS_DISALLOWED_PATHS];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowedPaths,
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: disallowedPaths,
      },
    ],
    sitemap: `${siteUrl}/sitemap_index.xml`,
  };
}
