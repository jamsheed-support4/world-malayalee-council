import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { pageMetadata } from "./metadata";

/** The page's locale from its params; unknown locales are a 404. */
export async function pageLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return locale;
}

/**
 * Metadata for a page whose title and description are the messages
 * `Metadata.<key>Title` and `Metadata.<key>Description`.
 */
export async function messageMetadata(
  params: Promise<{ locale: string }>,
  path: string,
  key: string,
  /** Merged over the result, e.g. `{ robots: NOINDEX }`. */
  extra: Metadata = {},
): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    ...pageMetadata({
      locale,
      path,
      title: t(`${key}Title`),
      description: t(`${key}Description`),
      siteName: t("siteName"),
    }),
    ...extra,
  };
}

/** For pages that must stay out of search engines (search, 404, maintenance). */
export const NOINDEX: Metadata["robots"] = { index: false, follow: true };
