"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { ArticleMeta } from "./article-parts";

export type ArticleCard = {
  slug: string;
  lang: "en" | "ml";
  kind: string;
  title: string;
  author: string;
  summary: string;
  minutes: number;
};

type Filter = "all" | "en" | "ml";

/** Language filter and the article cards; each card opens the article's own page. */
export function ArticleList({ articles }: { articles: ArticleCard[] }) {
  const t = useTranslations("ResourcesPage");
  const [filter, setFilter] = useState<Filter>("all");
  const languages = new Set(articles.map((a) => a.lang));
  const shown = articles.filter((a) => filter === "all" || a.lang === filter);
  const filters: [Filter, string][] = [
    ["all", t("all")],
    ["en", t("english")],
    ["ml", t("malayalam")],
  ];

  return (
    <>
      {/* Only worth showing when there is more than one language to choose from. */}
      {languages.size > 1 ? (
        <div
          role="group"
          aria-label={t("filterByLanguage")}
          className="mb-[18px] flex flex-wrap gap-1.5"
        >
          {filters.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={cx(
                "cursor-pointer rounded-full border border-forest px-3.5 py-2 text-[13px] max-nav:py-[14.5px] leading-none font-semibold",
                filter === key ? "bg-forest text-white" : "bg-white text-forest",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-[18px]">
        {shown.map((a) => (
          <Link
            key={a.slug}
            href={`/resources/articles/${a.slug}`}
            className="flex min-w-0 flex-col gap-2.5 overflow-hidden border border-t-3 border-gold-border border-t-kasavu bg-white px-[18px] pt-[18px] pb-4 text-left [overflow-wrap:anywhere] text-ink no-underline hover:border-rule hover:border-t-kasavu hover:text-ink hover:no-underline hover:shadow-card-hover"
          >
            <ArticleMeta kind={a.kind} lang={a.lang} />
            <strong
              lang={a.lang}
              className="block font-display text-[22px] leading-[1.25] font-semibold text-forest"
            >
              {a.title}
            </strong>
            <span lang={a.lang} className="block text-[13px] leading-[1.4] font-semibold text-body">
              {a.author}
            </span>
            <span lang={a.lang} className="block font-serif text-sm leading-[1.6] text-muted">
              {a.summary}
            </span>
            <span className="mt-auto flex w-full justify-between gap-2.5 border-t border-rule-soft pt-2.5 text-[12.5px] leading-[1.4] font-medium">
              <span className="font-semibold text-action">{t("read")}</span>
              <span className="text-read-time">{t("minRead", { count: a.minutes })}</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
