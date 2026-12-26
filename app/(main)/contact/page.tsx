import type { Metadata } from "next";
import { getRequestLocale } from "@/lib/i18n/server";
import { buildContactMetadata } from "@/lib/seo/public-metadata";
import { ContactPageContent } from "./contact-page-content";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return buildContactMetadata(locale);
}

export default function ContactPage() {
  return <ContactPageContent />;
}
