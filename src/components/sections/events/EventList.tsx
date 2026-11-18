"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { tileDay, tileMonth } from "@/lib/dates";
import { isFallback, pickText } from "@/lib/localized";
import type { DatePrecision, LocalizedText } from "@/lib/schemas/index.ts";
import { distinctOptions, FilterSelect } from "../shared/FilterSelect";
import { PrecisionValue } from "../shared/Precision";

export type EventRow = {
  slug: string;
  title: LocalizedText;
  start: string | null;
  region: LocalizedText;
  type: LocalizedText;
  venue: LocalizedText | null;
  host: LocalizedText | null;
  precision: DatePrecision;
};

const PILL =
  "inline-flex flex-none items-center rounded-full px-2 py-1 text-[11px] leading-none whitespace-nowrap";

/** The Upcoming or Past list with its region, type and year filters. */
export function EventList({ events, past }: { events: EventRow[]; past: boolean }) {
  const t = useTranslations("EventsPage");
  const te = useTranslations("Events");
  const tc = useTranslations("Common");
  const locale = useLocale();
  const [region, setRegion] = useState("");
  const [type, setType] = useState("");
  const [year, setYear] = useState("");

  const option = (text: LocalizedText) => ({
    value: text.en,
    label: pickText(text, locale),
    lang: isFallback(text, locale) ? "en" : undefined,
  });
  const regions = distinctOptions(events, (e) => option(e.region));
  const types = distinctOptions(events, (e) => option(e.type));
  const years = distinctOptions(
    events.filter((e) => e.start),
    (e) => ({ value: e.start!.slice(0, 4), label: e.start!.slice(0, 4) }),
  ).sort((a, b) => b.value.localeCompare(a.value));

  const shown = events.filter(
    (e) =>
      (!region || e.region.en === region) &&
      (!type || e.type.en === type) &&
      (!year || e.start?.startsWith(year)),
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
          label={tc("type")}
          allLabel={tc("allTypes")}
          options={types}
          value={type}
          onChange={setType}
        />
        <FilterSelect
          label={tc("year")}
          allLabel={te("allYears")}
          options={years}
          value={year}
          onChange={setYear}
        />
        <span role="status" className="self-center text-[13px] leading-none font-medium text-muted">
          {t("count", { shown: shown.length, total: events.length })}
        </span>
      </div>
      {shown.length === 0 ? (
        <p className="m-0 border border-dashed border-rule bg-white p-[18px] text-[14.5px] leading-[1.55] text-muted">
          {past ? te("noPastEventsMatchThese") : t("noUpcomingMatch")}
        </p>
      ) : null}
      {shown.map((e) => {
        const day = e.start ? tileDay(e.start) : null;
        return (
          <article
            key={e.slug}
            className="grid grid-cols-1 items-center gap-5 border-t border-gold-border py-[18px] hero:grid-cols-[120px_minmax(0,1fr)_auto]"
          >
            <div
              className={cx(
                "grid place-items-center border-b-3 border-kasavu px-2 py-3 text-center",
                past ? "bg-toggle-bg text-muted" : "bg-forest text-white",
              )}
            >
              <strong className="block font-display text-[30px] leading-none font-semibold">
                {day ?? "-"}
              </strong>
              <span className="mt-1 block text-[11.5px] leading-[1.2] font-bold tracking-[0.06em] uppercase">
                {e.start ? tileMonth(e.start, locale) : null}
              </span>
            </div>
            <div className="min-w-0">
              <p className="m-0 mb-1.5 flex flex-wrap gap-1.5">
                <span className={cx(PILL, "bg-mint font-semibold text-forest")}>
                  <LocalText text={e.region} />
                </span>
                <span className={cx(PILL, "bg-note-bg font-semibold text-gold-muted")}>
                  <LocalText text={e.type} />
                </span>
                <span
                  className={cx(
                    PILL,
                    "font-bold",
                    past ? "bg-status-inactive-bg text-muted" : "bg-status-active-bg text-moss",
                  )}
                >
                  {past ? t("past") : te("registrationOpen")}
                </span>
              </p>
              <Link
                href={`/events/${e.slug}`}
                className="tap block font-display text-[23px] leading-[1.25] font-semibold text-forest no-underline hover:text-gold-text hover:underline"
              >
                <LocalText text={e.title} />
              </Link>
              <p className="m-0 mt-1 text-sm leading-normal text-muted">
                {e.venue ? <LocalText text={e.venue} /> : null}
                {e.venue && e.host ? " · " : null}
                {e.host ? <LocalText text={e.host} /> : null} {te("datePrecision")}{" "}
                <PrecisionValue value={e.precision} />
              </p>
            </div>
            <Link
              href={`/events/${e.slug}`}
              className="tap text-[13.5px] leading-none font-semibold whitespace-nowrap text-action no-underline hover:text-gold-text hover:underline"
            >
              {past ? t("ctaPast") : t("ctaOpen")}
            </Link>
          </article>
        );
      })}
    </>
  );
}
