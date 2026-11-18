import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { LocalText, NeedData } from "@/components/ui";
import { EnquiryLink } from "@/components/forms/EnquiryLink";
import { cx } from "@/lib/cx";
import { dateRange } from "@/lib/dates";
import type { Event } from "@/lib/schemas/index.ts";
import { PrecisionValue } from "../shared/Precision";
import { TextOrNeed } from "../shared/Text";

const H2 = "m-0 mb-2 font-display text-[26px] leading-[1.1] font-semibold text-forest";
const LIST = "m-0 mb-[22px] list-disc pl-5 text-[15.5px] leading-[1.7] text-body";
const PILL =
  "inline-flex flex-none items-center rounded-full px-2.5 py-1.5 text-[11px] leading-none whitespace-nowrap";
const DT = "text-[11.5px] leading-none font-semibold tracking-[0.1em] text-gold-muted uppercase";

/** One event: summary, objectives, activities, outcomes and the reference's link lists. */
export function EventPage({ event, past }: { event: Event; past: boolean }) {
  const t = useTranslations("EventsPage");
  const te = useTranslations("Events");
  const tc = useTranslations("Common");
  const locale = useLocale();

  // The reference shows these four lists on every event; none has items yet.
  const lists: Array<{ title: string; empty: ReactNode }> = [
    { title: te("relatedProjects"), empty: te("noRelatedProjectsLinkedYet") },
    { title: te("videoLinks"), empty: te("noVideosLinkedYetOfficial") },
    { title: te("pressLinks"), empty: te("noPressCoverageLinkedYet") },
    {
      title: te("sourceReferences"),
      empty: event.sources ? <LocalText text={event.sources} /> : te("toBeAdded"),
    },
  ];

  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2">
        <span
          className={cx(
            PILL,
            "font-bold",
            past ? "bg-status-inactive-bg text-muted" : "bg-status-active-bg text-moss",
          )}
        >
          {past ? tc("pastEvent") : te("registrationOpen")}
        </span>
        <span className={cx(PILL, "bg-mint font-semibold text-forest")}>
          <LocalText text={event.type} />
        </span>
      </div>
      <div className="grid grid-cols-1 items-start gap-7 hero:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
        <div className="min-w-0">
          <p className="m-0 mb-1.5 text-xs leading-none font-semibold tracking-[0.14em] text-gold-muted uppercase">
            {te("summary")}
          </p>
          <p className="m-0 mb-[22px] font-serif text-lg leading-[1.7] text-ink-body">
            <LocalText text={event.summary} />
          </p>
          {event.objectives.length > 0 ? (
            <>
              <h2 className={H2}>{t("objectives")}</h2>
              <ul className={LIST}>
                {event.objectives.map((o) => (
                  <li key={o.en}>
                    <LocalText text={o} />
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {event.activities.length > 0 ? (
            <>
              <h2 className={H2}>{t("activities")}</h2>
              <ul className={LIST}>
                {event.activities.map((a) => (
                  <li key={a.en}>
                    <LocalText text={a} />
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {past && event.report ? (
            <>
              <h2 className={H2}>{tc("report")}</h2>
              <div className="mb-[22px] border border-gold-border bg-white px-[18px] py-4">
                <p className="m-0 mb-2 font-serif text-[15.5px] leading-[1.65] text-body">
                  <LocalText text={event.report} />
                </p>
                {event.reportSource ? (
                  <p className="m-0 text-xs leading-[1.4] font-medium text-desc">
                    {tc("source")} <LocalText text={event.reportSource} />
                  </p>
                ) : null}
              </div>
            </>
          ) : null}
          {past && event.outcomes.length > 0 ? (
            <>
              <h2 className={H2}>{te("evidencedOutcomes")}</h2>
              <ul className="m-0 mb-[22px] grid list-none gap-2 p-0">
                {event.outcomes.map((o) => (
                  <li
                    key={o.text.en}
                    className="flex flex-wrap justify-between gap-3 border border-gold-border bg-white px-3.5 py-3 text-[14.5px] leading-[1.4] font-medium"
                  >
                    <span>
                      <LocalText text={o.text} />
                    </span>
                    <span className="font-bold text-moss">
                      <LocalText text={o.evidence} />
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {lists.map((l) => (
            <section key={l.title} className="mb-[18px]">
              <h2 className="m-0 mb-2 font-display text-2xl leading-[1.15] font-semibold text-forest">
                {l.title}
              </h2>
              <div className="border border-dashed border-rule bg-white px-3.5 py-3 text-sm leading-[1.55] text-muted">
                {l.empty}
              </div>
            </section>
          ))}
        </div>

        <aside className="grid min-w-0 gap-3.5">
          <section className="border border-t-4 border-gold-border border-t-kasavu bg-white p-[18px]">
            <dl className="m-0 grid gap-3 text-sm leading-[1.45]">
              <div>
                <dt className={DT}>{t("date")}</dt>
                <dd className="m-0 mt-1 font-semibold">
                  {event.start ? dateRange(event.start, event.end, locale) : <NeedData />}
                  <span className="block text-[12.5px] font-normal text-meta">
                    {te("precision")} <PrecisionValue value={event.precision} />
                  </span>
                </dd>
              </div>
              <div>
                <dt className={DT}>{tc("venue")}</dt>
                <dd className="m-0 mt-1">
                  <TextOrNeed text={event.venue} />
                </dd>
              </div>
              <div>
                <dt className={DT}>{tc("host")}</dt>
                <dd className="m-0 mt-1">
                  <TextOrNeed text={event.host} />
                </dd>
              </div>
              {event.coOrganisers ? (
                <div>
                  <dt className={DT}>{te("coOrganisersOneRecordAll")}</dt>
                  <dd className="m-0 mt-1">
                    <LocalText text={event.coOrganisers} />
                  </dd>
                </div>
              ) : null}
            </dl>
          </section>
          {past ? (
            <section className="border border-closed-line bg-status-inactive-bg p-[18px]">
              <p className="m-0 text-sm leading-normal font-semibold text-slate">
                {te("thisEventHasTakenPlace")}
              </p>
            </section>
          ) : (
            <section className="bg-forest p-5 text-pale-gold">
              <p className="m-0 mb-1.5">
                <span className="inline-flex rounded-full bg-gold-light px-[9px] py-[5px] text-[11px] leading-none font-bold text-forest">
                  {te("registrationOpen")}
                </span>
              </p>
              <h2 className="m-0 my-2 font-display text-[22px] leading-[1.15] font-semibold text-white">
                {tc("registerOrEnquire")}
              </h2>
              <p className="m-0 mb-3 text-[13.5px] leading-[1.55] text-sage">
                {te("sendYourDetailsAndThe")}
              </p>
              <EnquiryLink
                topic="event"
                className="inline-block rounded-[5px] bg-kasavu px-4 py-3 text-sm max-nav:py-[15px] leading-none font-bold text-forest no-underline hover:bg-gold-light hover:text-forest hover:no-underline"
              >
                {tc("registerInterest")}
              </EnquiryLink>
            </section>
          )}
          {event.sources ? (
            <p className="m-0 text-xs leading-normal font-medium text-desc">
              {te("sources")} <LocalText text={event.sources} />
            </p>
          ) : null}
        </aside>
      </div>
    </>
  );
}
