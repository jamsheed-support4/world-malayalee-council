import { useLocale } from "next-intl";
import { isFallback, pickText } from "@/lib/localized";
import type { LocalizedText } from "@/lib/schemas/index.ts";

/** Content text in the page language. English shown on a Malayalam page is marked lang="en". */
export function LocalText({ text, className }: { text: LocalizedText; className?: string }) {
  const locale = useLocale();
  const value = pickText(text, locale);
  if (isFallback(text, locale) || className)
    return (
      <span lang={isFallback(text, locale) ? "en" : undefined} className={className}>
        {value}
      </span>
    );
  return <>{value}</>;
}
