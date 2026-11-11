"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { isFallback, pickText } from "@/lib/localized";
import type { LocalizedText } from "@/lib/schemas/index.ts";
import { distinctOptions, FilterSelect } from "../shared/FilterSelect";
import { TokenText } from "../shared/Text";

export type ProjectCard = {
  id: string;
  href: string;
  name: LocalizedText;
  status: LocalizedText;
  statusKey: "planned" | "ongoing" | "completed" | "other";
  summary: LocalizedText;
  source: LocalizedText;
  themes: LocalizedText[];
  region: LocalizedText;
};

/** The statuses the reference offers as filters, in its order. */
const FILTER_STATUSES = ["planned", "ongoing", "completed"] as const;

const STATUS_STYLE: Record<ProjectCard["statusKey"], string> = {
  other: "bg-status-proposed-bg text-status-proposed",
  ongoing: "bg-status-active-bg text-moss",
  completed: "bg-status-active-bg text-moss",
  planned: "bg-status-inactive-bg text-muted",
};

const PILL =
  "inline-flex flex-none items-center rounded-full px-2 py-1 text-[10.5px] leading-none font-bold whitespace-nowrap";

/** Project cards with the region and status filters (index and theme pages). */
export function ProjectList({ projects }: { projects: ProjectCard[] }) {
  const t = useTranslations("ImpactPage");
  const tc = useTranslations("Common");
  const te = useTranslations("EventsPage");
  const locale = useLocale();
  const [region, setRegion] = useState("");
  const [status, setStatus] = useState("");

  const option = (text: LocalizedText) => ({
    value: text.en,
    label: pickText(text, locale),
    lang: isFallback(text, locale) ? "en" : undefined,
  });
  const regions = distinctOptions(projects, (p) => option(p.region));
  const statuses = FILTER_STATUSES.flatMap((key) => {
    const first = projects.find((p) => p.statusKey === key);
    return first ? [{ ...option(first.status), value: key }] : [];
  });

  const shown = projects.filter(
    (p) => (!region || p.region.en === region) && (!status || p.statusKey === status),
  );

  return (
    <>
      <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
        <FilterSelect
          label={te("region")}
          allLabel={tc("allRegions")}
          options={regions}
          value={region}
          onChange={setRegion}
        />
        <FilterSelect
          label={tc("status")}
          allLabel={tc("allStatuses")}
          options={statuses}
          value={status}
          onChange={setStatus}
        />
        <span role="status" className="text-[13px] leading-[1.3] font-medium text-muted">
          {t("listCount", { shown: shown.length, total: projects.length })}
        </span>
      </div>
      {shown.length === 0 ? (
        <p className="m-0 mb-4 border border-dashed border-rule bg-white p-4 text-[14.5px] leading-[1.55] text-muted">
          {t("noMatch")}{" "}
          <button
            type="button"
            onClick={() => {
              setRegion("");
              setStatus("");
            }}
            className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-action underline"
          >
            {t("clearFilters")}
          </button>
        </p>
      ) : null}
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-3 p-0">
        {shown.map((p) => (
          <li key={p.id}>
            <Link
              href={p.href}
              className="flex h-full flex-col border border-gold-border bg-white p-[18px] no-underline hover:bg-cream hover:no-underline"
            >
              <span className="mb-2 flex flex-wrap gap-1.5">
                <span className={cx(PILL, "bg-status-forming-bg text-status-forming")}>
                  {t("wmcRecords")}
                </span>
                <span className={cx(PILL, STATUS_STYLE[p.statusKey])}>
                  <LocalText text={p.status} />
                </span>
              </span>
              <strong className="font-display text-[21px] leading-[1.2] font-semibold text-forest">
                <LocalText text={p.name} />
              </strong>
              <span className="mt-1 block font-serif text-sm leading-normal text-body">
                <TokenText text={p.summary} />
              </span>
              <span className="mt-1 block text-[11.5px] leading-[1.4] font-medium text-gold-muted">
                {tc("source")} <LocalText text={p.source} />
              </span>
              <span className="mt-1.5 mb-2.5 block text-[13.5px] leading-normal text-muted">
                {p.themes.map((theme, i) => (
                  <span key={theme.en}>
                    {i > 0 ? " · " : null}
                    <LocalText text={theme} />
                  </span>
                ))}
              </span>
              <span className="mt-auto text-[12.5px] leading-[1.4] font-medium text-meta">
                {t("region", { region: pickText(p.region, locale) })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
