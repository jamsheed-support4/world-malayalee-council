"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { isFallback, pickText } from "@/lib/localized";
import type { LocalizedText } from "@/lib/schemas/index.ts";
import { distinctOptions, FilterSelect } from "../shared/FilterSelect";
import { AnnouncementBadge, NewsPills } from "./parts";

export type NewsRow = {
  path: string;
  dateLabel: LocalizedText;
  region: LocalizedText;
  type: LocalizedText;
  forum: LocalizedText | null;
  title: LocalizedText;
  summary: LocalizedText;
  source: LocalizedText;
};

/** WMC news, newest first, with the region, forum and type filters that have a real choice. */
export function NewsList({ items }: { items: NewsRow[] }) {
  const t = useTranslations("NewsPage");
  const tc = useTranslations("Common");
  const tn = useTranslations("News");
  const locale = useLocale();
  const [region, setRegion] = useState("");
  const [forum, setForum] = useState("");
  const [type, setType] = useState("");

  const option = (text: LocalizedText) => ({
    value: text.en,
    label: pickText(text, locale),
    lang: isFallback(text, locale) ? "en" : undefined,
  });
  const regions = distinctOptions(items, (n) => option(n.region));
  const forums = distinctOptions(
    items.filter((n) => n.forum),
    (n) => option(n.forum!),
  );
  const types = distinctOptions(items, (n) => option(n.type));

  const shown = items.filter(
    (n) =>
      (!region || n.region.en === region) &&
      (!forum || n.forum?.en === forum) &&
      (!type || n.type.en === type),
  );

  return (
    <>
      <div className="mb-[18px] flex flex-wrap gap-2.5 border border-gold-border bg-white p-3">
        <FilterSelect
          label={t("region")}
          allLabel={tc("allRegions")}
          options={regions}
          value={region}
          onChange={setRegion}
        />
        <FilterSelect
          label={t("forum")}
          allLabel={t("allForums")}
          options={forums}
          value={forum}
          onChange={setForum}
        />
        <FilterSelect
          label={t("type")}
          allLabel={tc("allTypes")}
          options={types}
          value={type}
          onChange={setType}
        />
        <span role="status" className="self-center text-[13px] leading-none font-medium text-muted">
          {tc("countOfItems", { shown: shown.length, total: items.length })}
        </span>
      </div>
      {shown.length === 0 ? (
        <p className="m-0 border border-dashed border-rule bg-white p-[18px] text-[14.5px] leading-[1.55] text-muted">
          {tn("noNewsMatchesTheseFilters")}
        </p>
      ) : null}
      {shown.map((n) => (
        <article
          key={n.path}
          className="grid grid-cols-1 gap-1.5 border-t border-gold-border py-5 news:grid-cols-[130px_minmax(0,1fr)] news:gap-[22px]"
        >
          <div>
            <p className="m-0 mb-1.5 text-[13px] leading-[1.3] font-semibold text-ink">
              <LocalText text={n.dateLabel} />
            </p>
            <AnnouncementBadge size="sm" />
          </div>
          <div className="min-w-0">
            <NewsPills region={n.region} type={n.type} forum={n.forum} className="mb-1.5" />
            <Link
              href={n.path}
              className="tap block font-display text-2xl leading-[1.25] font-semibold text-forest no-underline hover:text-gold-text hover:underline"
            >
              <LocalText text={n.title} />
            </Link>
            <p className="mx-0 my-1.5 text-[15px] leading-[1.6] text-body">
              <LocalText text={n.summary} />
            </p>
            <p className="m-0 text-xs leading-[1.4] font-medium text-desc">
              {tc("source")} <LocalText text={n.source} />
            </p>
          </div>
        </article>
      ))}
    </>
  );
}
