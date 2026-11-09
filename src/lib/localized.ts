import type { LocalizedText } from "@/lib/schemas/index.ts";

/** The text for a locale: Malayalam when the content has it, otherwise English. */
export function pickText(text: LocalizedText, locale: string): string {
  return locale === "ml" ? (text.ml ?? text.en) : text.en;
}

/** True when a Malayalam page has to show this text in English (mark it lang="en"). */
export function isFallback(text: LocalizedText, locale: string): boolean {
  return locale === "ml" && !text.ml;
}
