import { useLocale, useTranslations } from "next-intl";
import { Badge, LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { PictureList, RoleList } from "@/lib/data";
import { pickText } from "@/lib/localized";
import type { Province } from "@/lib/schemas/index.ts";
import { ASIDE_H2, BOX, CommitteeCards, InfoCard, ItemSection } from "./parts";

export type ProvincePageProps = {
  province: Province;
  /** "{country} · {region} Regional Council", with " · Kerala Council" where it applies. */
  countryRegion: string;
  committee: PictureList | null;
  /** The 2024–26 committee, written into the committee note as the reference does. */
  previous: RoleList | null;
  /** The 2026–28 president as the presidents list names them, for the intro sentence. */
  presidentName: string | null;
  term: string;
  helpdesk: string;
};

/** "2026-02-27" → "27 February 2026" in the page language. */
function longDate(iso: string, locale: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(locale === "ml" ? "ml-IN" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y!, (m ?? 1) - 1, d ?? 1)));
}

const HIDE_AMERICA_COMMITTEES = true;

export function ProvincePage({
  province,
  countryRegion,
  committee,
  previous,
  presidentName,
  term,
  helpdesk,
}: ProvincePageProps) {
  const t = useTranslations("NetworkPage");
  const tg = useTranslations("GlobalNetwork");
  const tc = useTranslations("Common");
  const locale = useLocale();

  const isAmericaRegion = province.regionSlug === "america";

  const showCommitteeDetails =
    !isAmericaRegion || !HIDE_AMERICA_COMMITTEES;

  const hasActivities = province.activities.length > 0;

  // The note under "Provincial committee", built the way the reference builds it.
  let history: string;
  if (province.committeeSource === "supplied")
    history = province.electedOn
      ? t("fullCommitteeSourceElected", { date: longDate(province.electedOn, locale) })
      : t("fullCommitteeSource");
  else if (province.committeeSource === "first") history = t("firstCommittee");
  else {
    const list = previous?.entries
      .map((e) => `${e.name ?? tc("needData")} (${pickText(e.position, locale)})`)
      .join(", ");
    const source = t(
      province.committeeSource === "completed" ? "completedCommitteeSource" : "presidentsSource",
    );
    history = [list ? t("previousTermLine", { list }) : null, source].filter(Boolean).join(" ");
  }

  const source =
    province.status === "Inactive"
      ? tg("regionalCouncilRecords")
      : tg("officialWmcProvinceList2026");
  const area = (province.areas.length ? province.areas : province.aliases.slice(0, 5)).join(", ");
  const register = `/get-involved/membership?region=${province.regionSlug}&province=${province.slug}`;
  const intro = [
    // presidentName ? t("presidentIntro", { name: presidentName }) : null,
    showCommitteeDetails && presidentName
      ? t("presidentIntro", { name: presidentName })
      : null,
    hasActivities ? t("activitiesCover") : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <p className="m-0 mb-[18px]">
        <span className="inline-block rounded-full border border-badge-line bg-badge-bg px-3 py-1.5 text-[11px] leading-none font-bold tracking-[0.12em] text-note-text uppercase">
          <LocalText text={province.name} />
        </span>
      </p>
      {province.status === "Inactive" ? (
        <div className="mb-[18px] border border-sage-line bg-status-inactive-bg px-4 py-3.5 text-sm leading-normal font-medium text-body">
          {tg("archiveViewThisProvinceIs")}
        </div>
      ) : null}

      <div className="mb-3 grid grid-cols-2 gap-3 max-[900px]:grid-cols-1">
        <InfoCard label={tg("approvedName")}>
          <LocalText text={province.name} />
        </InfoCard>
        <InfoCard label={tg("countryRegion")}>{countryRegion}</InfoCard>
      </div>
      <div className="mb-[26px] grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3 max-[900px]:grid-cols-1">
        <InfoCard label={t("status")} note={tc("sourceLabel", { source })}>
          <Badge status={province.status} className="text-[11.5px]" />
        </InfoCard>
        <InfoCard label={tg("areaCovered")}>
          {area ? <span lang="en">{area}</span> : <NeedData />}
        </InfoCard>
      </div>

      {intro ? (
        <p className="m-0 mb-[30px] max-w-[70ch] border-l-3 border-kasavu py-1 pl-[18px] font-serif text-lg leading-[1.65] text-body">
          {intro}
        </p>
      ) : null}

      {/* {province.status === "Active" ? (
        <section
          aria-labelledby="committee-h"
          className="mb-[34px] border border-t-3 border-gold-border border-t-kasavu bg-white px-[26px] py-6 max-tablet:px-[18px]"
        >
          <div className="mb-[18px] grid gap-2">
            <h2
              id="committee-h"
              className="m-0 flex flex-wrap items-center gap-3 font-display text-[30px] leading-[1.1] font-semibold text-forest"
            >
              {t("provincialCommittee")}
              <span className="rounded-full bg-forest px-2.5 py-[5px] font-sans text-[11.5px] leading-none font-bold text-white">
                {term}
              </span>
            </h2>
            <p className="m-0 max-w-[92ch] text-[13px] leading-[1.6] text-muted">{history}</p>
          </div>
          {committee ? (
            <CommitteeCards
              entries={committee.entries}
              lead={committee.lead}
              meta={
                <>
                  <LocalText text={province.short} /> · {term}
                </>
              }
            />
          ) : (
            <NeedData />
          )}
        </section>
      ) : null} */}


      {province.status === "Active" ? (
        showCommitteeDetails ? (
          <section
            aria-labelledby="committee-h"
            className="mb-[34px] border border-t-3 border-gold-border border-t-kasavu bg-white px-[26px] py-6 max-tablet:px-[18px]"
          >
            <div className="mb-[18px] grid gap-2">
              <h2
                id="committee-h"
                className="m-0 flex flex-wrap items-center gap-3 font-display text-[30px] leading-[1.1] font-semibold text-forest"
              >
                {t("provincialCommittee")}
                <span className="rounded-full bg-forest px-2.5 py-[5px] font-sans text-[11.5px] leading-none font-bold text-white">
                  {term}
                </span>
              </h2>
              <p className="m-0 max-w-[92ch] text-[13px] leading-[1.6] text-muted">
                {history}
              </p>
            </div>

            {committee ? (
              <CommitteeCards
                entries={committee.entries}
                lead={committee.lead}
                meta={
                  <>
                    <LocalText text={province.short} /> · {term}
                  </>
                }
              />
            ) : (
              <NeedData />
            )}
          </section>
        ) : (

          <section
            aria-labelledby="committee-h"
            className="mb-[34px] rounded-lg border border-gold-border border-t-4 border-t-kasavu bg-cream-warm px-6 py-10 text-center max-tablet:px-4"
          >
            <div className="mx-auto flex max-w-[650px] flex-col items-center">

              {/* Committee icon */}
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-gold-border bg-white text-forest">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>

              {/* Status */}
              <span className="mb-3 rounded-full border border-gold-border bg-white px-3 py-1 text-[10px] font-bold tracking-[0.12em] text-gold-text">
                TEMPORARILY UNAVAILABLE
              </span>

              <h2
                id="committee-h"
                className="m-0 mb-3 font-display text-[30px] font-semibold leading-tight text-forest"
              >
                Province Members
              </h2>

              <h3 className="m-0 mb-2 text-base font-semibold text-forest">
                Committee Details Under Revision
              </h3>

              <p className="m-0 max-w-[600px] text-[14px] leading-[1.8] text-muted">
                The office-bearer details will be updated following the upcoming
                elections. Thank you for your understanding.
              </p>

            </div>
          </section>

        )
      ) : null}


      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(min(260px,100%),1fr)] items-start gap-7 max-[900px]:grid-cols-1">
        <div className="min-w-0">
          {hasActivities ? (
            <ItemSection title={t("activities2024")} items={province.activities} empty={null} />
          ) : (
            <ItemSection
              title={t("activities")}
              items={[]}
              empty={tg("noActivitiesHaveBeenPublished")}
            />
          )}
          <ItemSection title={t("projects")} items={[]} empty={tg("noProjectsPublishedYet")} />
          <ItemSection title={t("albums")} items={[]} empty={tg("noPhotoAlbumsPublishedYet")} />
          <ItemSection title={t("publications")} items={[]} empty={tg("noPublicationsYet")} />
        </div>
        <aside className="grid gap-3.5">
          {province.status === "Active" ? (
            <section className="bg-forest p-5 text-pale-gold">
              <Link
                href={register}
                className="block rounded-[5px] bg-kasavu px-4 py-[13px] max-nav:py-[14px] text-center text-[14.5px] leading-[1.2] font-bold text-forest no-underline hover:bg-gold-light hover:text-forest"
              >
                {tg("registerYourInterestInThis")}
              </Link>
              <p className="m-0 mt-2.5 text-[13px] leading-normal text-foot-mail">
                {tg("wmcMembershipIsHeldThrough")}
              </p>
            </section>
          ) : null}
          {province.status === "Under formation" ? (
            <section className={`${BOX} border-t-3 border-t-kasavu`}>
              <h2 className={ASIDE_H2}>{tg("thisProvinceIsBeingFormed")}</h2>
              <p className="m-0 mb-3 text-[13.5px] leading-normal text-muted">
                {tg("noCommitteeIsShownUntil")}
              </p>
              <Link href="/get-involved/start-a-province">{tg("askHowToStart")}</Link>
            </section>
          ) : null}
          <section className={BOX}>
            <h2 className={`${ASIDE_H2} mb-2`}>{t("contact")}</h2>
            <a
              href={`mailto:${helpdesk}?subject=${encodeURIComponent(t("provinceSubject", { name: province.name.en }))}`}
              className="tap text-sm leading-[1.4] font-semibold text-action hover:text-gold-text"
            >
              {tg("contactViaOfficialRouteHelpdesk")}
            </a>
          </section>
        </aside>
      </div>
    </>
  );
}
