import type { Locale } from "@/i18n/routing";
import { localePath, SITE_URL } from "./metadata";

type ArticleInput = {
  kind: "Article" | "NewsArticle";
  locale: Locale;
  /** English path of the page. */
  path: string;
  headline: string;
  description: string;
  /** ISO date as the data stores it ("2026-08-24", "2025-12"). */
  datePublished: string;
  /** Language of the text itself (an English article stays "en" on a Malayalam page). */
  inLanguage: string;
  /** Author as displayed; WMC itself when the piece is its own. */
  author: string | null;
  siteName: string;
};

/** schema.org Article / NewsArticle data for a page, as a JSON string for a script tag. */
export function articleJsonLd({
  kind,
  locale,
  path,
  headline,
  description,
  datePublished,
  inLanguage,
  author,
  siteName,
}: ArticleInput): string {
  const url = `${SITE_URL}${localePath(locale, path)}`;
  const publisher = {
    "@type": "Organization",
    name: siteName,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logos/wmc-logo-520.webp` },
  };
  const data = {
    "@context": "https://schema.org",
    "@type": kind,
    headline: headline.length > 110 ? `${headline.slice(0, 109)}…` : headline,
    description,
    datePublished,
    inLanguage,
    url,
    mainEntityOfPage: url,
    image: `${SITE_URL}/images/og/share-1200x630.jpg`,
    author: author ? { "@type": "Person", name: author } : publisher,
    publisher,
  };
  // "<" is escaped so the text can never close the script tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Renders structured data in a page. */
export function JsonLd({ json }: { json: string }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/** schema.org FAQPage data: each question with its answer as shown on the page. */
export function faqJsonLd(items: Array<{ question: string; answer: string }>): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.question,
      acceptedAnswer: { "@type": "Answer", text: i.answer },
    })),
  }).replace(/</g, "\u003c");
}
