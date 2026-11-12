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

/** The Council as a schema.org Organization: the publisher of articles and the home page's entity. */
function organization(siteName: string) {
  return {
    "@type": "Organization",
    name: siteName,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logos/wmc-logo-520.webp` },
  };
}

/** "3 July 1995" -> "1995-07-03"; null when the text is not a full date. */
function isoDate(text: string | null): string | null {
  if (!text) return null;
  const d = new Date(`${text} UTC`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}

type OrganizationInput = {
  siteName: string;
  /** Founding date as the site shows it ("3 July 1995"), or null when unknown. */
  founded: string | null;
  /** The public helpdesk address. */
  email: string;
  /** Official social profile links; unknown ones are null and left out. */
  social: Array<string | null>;
};

/**
 * schema.org Organization data for the home page, from the same data the page shows.
 * Unknown values are left out rather than guessed.
 */
export function organizationJsonLd({
  siteName,
  founded,
  email,
  social,
}: OrganizationInput): string {
  const foundingDate = isoDate(founded);
  const sameAs = social.filter((s): s is string => Boolean(s));
  const data = {
    "@context": "https://schema.org",
    ...organization(siteName),
    image: `${SITE_URL}/images/og/share-1200x630.jpg`,
    email,
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", email },
    ...(foundingDate ? { foundingDate } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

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
  const publisher = organization(siteName);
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
  }).replace(/</g, "\\u003c");
}
