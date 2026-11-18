"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, useState } from "react";
import { fieldClass } from "@/components/forms/parts";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { isFallback, pickText } from "@/lib/localized";
import type { FaqGroup, LocalizedText } from "@/lib/schemas/index.ts";

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="pointer-events-none absolute top-1/2 left-[13px] size-[17px] -translate-y-1/2 text-desc"
    >
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The FAQ (reference/WMC Contact.dc.html `#ct-faq`): a search box, topic pills and the
 * questions in their groups. Every answer opens while a search is typed.
 */
export function FaqSearch({ groups }: { groups: FaqGroup[] }) {
  const t = useTranslations("ContactPage");
  const tc = useTranslations("Common");
  const locale = useLocale();
  const id = useId();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");

  const text = (v: LocalizedText) => pickText(v, locale);
  const lang = (v: LocalizedText) => (isFallback(v, locale) ? "en" : undefined);
  const q = query.trim().toLowerCase();
  const shown = groups
    .filter((g) => !topic || g.slug === topic)
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (i) =>
          !q ||
          [i.question, i.answer, g.title]
            .flatMap((v) => [v.en, v.ml ?? ""])
            .join(" ")
            .toLowerCase()
            .includes(q),
      ),
    }))
    .filter((g) => g.items.length > 0);
  const count = shown.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <div className="mb-2.5 flex flex-wrap items-center gap-2.5">
        <label className="relative flex-[1_1_320px]">
          <span className="sr-only">{t("faqSearchLabel")}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("faqSearchPlaceholder")}
            aria-describedby={`${id}-count`}
            className={cx(fieldClass(false, "contact"), "pl-10")}
          />
          <SearchIcon />
        </label>
        <span
          id={`${id}-count`}
          role="status"
          className="text-[13px] leading-none font-medium text-muted"
        >
          {t("faqCount", { count })}
        </span>
      </div>

      <div role="group" aria-label={t("faqTopics")} className="mb-6 flex flex-wrap gap-1.5">
        {[{ slug: "", title: null as LocalizedText | null }, ...groups].map((g) => {
          const on = topic === g.slug;
          return (
            <button
              key={g.slug || "all"}
              type="button"
              aria-pressed={on}
              onClick={() => setTopic(g.slug)}
              lang={g.title ? lang(g.title) : undefined}
              className={cx(
                "cursor-pointer rounded-full border px-[13px] py-2 text-[13px] max-nav:py-[14.5px] leading-none font-semibold",
                on
                  ? "border-forest bg-forest text-white"
                  : "border-chip-line-soft bg-white text-forest hover:border-kasavu",
              )}
            >
              {g.title ? text(g.title) : t("allTopics")}
            </button>
          );
        })}
      </div>

      {count === 0 ? (
        <p className="m-0 mb-[18px] border border-dashed border-rule bg-white p-[18px] text-[14.5px] leading-[1.55] text-muted">
          {t.rich("faqNoMatch", { q: query, link: (c) => <Link href="/contact">{c}</Link> })}
        </p>
      ) : null}

      {shown.map((g) => (
        <section key={g.slug} className="mb-[26px]">
          <h2
            lang={lang(g.title)}
            className="m-0 mb-1.5 font-display text-[28px] leading-[1.1] font-semibold text-forest"
          >
            {text(g.title)}
          </h2>
          {g.items.map((item) => (
            // Remount when a search starts or ends, so every answer opens or closes with it.
            <details
              key={`${item.question.en}-${q ? "open" : "closed"}`}
              open={q ? true : undefined}
              className="group border-t border-gold-border bg-white"
            >
              <summary
                lang={lang(item.question)}
                className="flex cursor-pointer list-none items-center justify-between gap-4 px-[18px] py-4 text-[16.5px] leading-[1.4] font-semibold text-forest [&::-webkit-details-marker]:hidden"
              >
                {text(item.question)}
                <span
                  aria-hidden="true"
                  className="flex-none text-2xl leading-none font-normal text-gold-text transition-transform duration-150 group-open:rotate-45 motion-reduce:transition-none"
                >
                  +
                </span>
              </summary>
              <div className="px-[18px] pb-4">
                <p
                  lang={lang(item.answer)}
                  className="m-0 mb-1.5 font-serif text-[15.5px] leading-[1.65] text-body"
                >
                  {text(item.answer)}
                </p>
                {item.source ? (
                  <p className="m-0 text-xs leading-[1.4] font-medium text-desc">
                    {tc("source")} <span lang={lang(item.source)}>{text(item.source)}</span>
                  </p>
                ) : null}
              </div>
            </details>
          ))}
        </section>
      ))}

      <p className="m-0 text-[14.5px] leading-[1.55] text-body">
        {t.rich("faqNotFound", { link: (c) => <Link href="/contact">{c}</Link> })}
      </p>
    </>
  );
}
