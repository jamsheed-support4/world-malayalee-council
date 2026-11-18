"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { cx } from "@/lib/cx";
import { localePath } from "@/lib/seo/metadata";
import { MlWord } from "@/components/ui/MlWord";

const LABEL_KEY: Record<Locale, "english" | "malayalam"> = { en: "english", ml: "malayalam" };

const STYLES = {
  // Utility bar: small square pills, the active one pale gold.
  bar: {
    group: "flex items-center gap-0.5 rounded-md border border-pale-gold/28 p-px",
    item: "tap rounded px-[9px] py-1 text-xs leading-none font-semibold",
    /** Font size of the items in px (text-xs), for the Malayalam label image. */
    size: 12,
    on: "bg-pale-gold text-utility",
    off: "text-mint hover:bg-pale-gold/14",
  },
  // Footer: round pill, the active one gold.
  footer: {
    group: "flex gap-0.5 rounded-full border border-foot-text/28 p-[3px]",
    item: "tap rounded-full px-4 py-2 text-[13px] leading-none font-semibold",
    size: 13,
    on: "bg-foot-gold text-foot-ink",
    off: "text-foot-text hover:bg-pale-gold/14",
  },
} as const;

/**
 * English / മലയാളം switch. Links to the same page in the other language (/x and /ml/x).
 * A plain link with the path built here: next-intl's Link with a `locale` writes "/en/x",
 * which only middleware can serve, and a static export has none. A full page load also
 * sets the right <html lang>.
 */
export function LanguageSwitch({ variant }: { variant: keyof typeof STYLES }) {
  const t = useTranslations("Shell");
  const locale = useLocale();
  const pathname = usePathname();
  const s = STYLES[variant];

  return (
    <div role="group" aria-label={t("language")} className={s.group}>
      {routing.locales.map((l) => {
        const active = l === locale;
        return (
          <a
            key={l}
            href={localePath(l, pathname)}
            lang={l}
            hrefLang={l}
            aria-current={active ? "true" : undefined}
            className={cx(
              s.item,
              active ? s.on : s.off,
              l === "ml" && "mlw-host font-ml font-bold",
            )}
          >
            {l === "ml" ? (
              <MlWord text={t(LABEL_KEY[l])} size={s.size} lineHeight={1} />
            ) : (
              t(LABEL_KEY[l])
            )}
          </a>
        );
      })}
    </div>
  );
}
