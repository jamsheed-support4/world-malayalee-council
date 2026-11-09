import type { Metadata } from "next";
import { routing, type Locale } from "@/i18n/routing";

export const SITE_URL = "https://worldmalayaleecouncil.org";

const OG_LOCALE: Record<Locale, string> = { en: "en_GB", ml: "ml_IN" };

/** Path of a page in a locale: English has no prefix, Malayalam starts with /ml. */
export function localePath(locale: Locale, path: string): string {
  const clean = path === "/" ? "" : path;
  return locale === routing.defaultLocale ? clean || "/" : `/${locale}${clean}`;
}

type PageMetadataInput = {
  locale: Locale;
  /** English path of the page, for example "/" or "/about/our-story". */
  path: string;
  title: string;
  description: string;
  siteName: string;
};

/** Title, description, canonical, hreflang and Open Graph for one page. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  siteName,
}: PageMetadataInput): Metadata {
  const canonical = localePath(locale, path);
  const languages = Object.fromEntries(routing.locales.map((l) => [l, localePath(l, path)]));

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical,
      languages: { ...languages, "x-default": localePath(routing.defaultLocale, path) },
    },
    openGraph: {
      type: "website",
      url: canonical,
      siteName,
      title,
      description,
      locale: OG_LOCALE[locale],
    },
  };
}
