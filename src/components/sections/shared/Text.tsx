import { useLocale, useTranslations } from "next-intl";
import { Fragment, type ReactNode } from "react";
import { LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { isFallback, pickText } from "@/lib/localized";
import type { LocalizedText } from "@/lib/schemas/index.ts";

/**
 * Content text with tokens filled in: `{needData}` becomes <NeedData />, other `{name}`
 * tokens take their value from `values` (figures from stats.json).
 */
export function TokenText({
  text,
  values = {},
  className,
}: {
  text: LocalizedText;
  values?: Record<string, string | null>;
  className?: string;
}) {
  const locale = useLocale();
  const parts = pickText(text, locale).split(/(\{[a-zA-Z]+\})/);
  return (
    <span lang={isFallback(text, locale) ? "en" : undefined} className={className}>
      {parts.map((part, i) => {
        const token = /^\{([a-zA-Z]+)\}$/.exec(part)?.[1];
        if (!token) return <Fragment key={i}>{part}</Fragment>;
        const value = token === "needData" ? null : values[token];
        if (value === undefined) throw new Error(`No value for {${token}} in "${text.en}"`);
        return value === null ? <NeedData key={i} /> : <Fragment key={i}>{value}</Fragment>;
      })}
    </span>
  );
}

/** A name or names: never translated, so English text on Malayalam pages. */
export function PersonName({ children, className }: { children: ReactNode; className?: string }) {
  const locale = useLocale();
  return (
    <span lang={locale === "ml" ? "en" : undefined} className={className}>
      {children}
    </span>
  );
}

type SourceProps = {
  /** Source text, as content or a message. */
  children: ReactNode;
  href?: string;
  /** Text after the link (for example "; Article VIII §XI"). */
  after?: ReactNode;
  className?: string;
  /** "span" inside another paragraph. */
  as?: "p" | "span";
  /** "xs": 12px, for card footers. */
  size?: "sm" | "xs";
  /** "gold" under the Who we are card. */
  tone?: "muted" | "gold";
};

/** "Source: …" under a card or figure, with the source optionally linked. */
export function SourceLine({
  children,
  href,
  after,
  className,
  as: Tag = "p",
  size = "sm",
  tone = "muted",
}: SourceProps) {
  const t = useTranslations("Common");
  return (
    <Tag
      className={cx(
        "m-0 font-medium",
        size === "xs" ? "text-xs leading-[1.4]" : "text-[12.5px] leading-normal",
        tone === "gold" ? "text-gold-muted" : "text-desc",
        className,
      )}
    >
      {t("source")} {href ? <Link href={href}>{children}</Link> : children}
      {after}
    </Tag>
  );
}

/** Localised content text or null (rendered as <NeedData />). */
export function TextOrNeed({ text }: { text: LocalizedText | null }) {
  return text ? <LocalText text={text} /> : <NeedData />;
}

/**
 * Small uppercase label. Unlike <Eyebrow />, it sets no size, weight, tracking or colour,
 * so each page passes the reference's values without conflicting classes.
 */
export function Kicker({ className, children }: { className: string; children: ReactNode }) {
  return <p className={cx("m-0 leading-none uppercase", className)}>{children}</p>;
}
