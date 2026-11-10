import { useLocale, useTranslations } from "next-intl";
import { Badge, LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { PictureList, RoleList } from "@/lib/data";
import type { Province } from "@/lib/schemas/index.ts";
import { ASIDE_H2, BOX, InfoCard, ItemSection, ProvinceCommittee, RoleRows } from "./parts";

export type ProvincePageProps = {
  province: Province;
  /** "{country} · {region} Regional Council", with " · Kerala Council" where it applies. */
  countryRegion: string;
  committee: PictureList | null;
  previous: RoleList | null;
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

export function ProvincePage({
  province,
  countryRegion,
  committee,
  previous,
  term,
  helpdesk,
}: ProvincePageProps) {
  const t = useTranslations("NetworkPage");
  const tg = useTranslations("GlobalNetwork");
  const tc = useTranslations("Common");
  const locale = useLocale();

  const president = committee?.entries.find((e) => /^president/i.test(e.position.en));
  const hasActivities = province.activities.length > 0;
  const full = committee?.entries.every((e) => e.name !== null) ?? false;
  const history = province.formedIn2026
    ? t("firstCommittee")
    : full
      ? `${t("fullCommitteeSource")}${province.electedOn ? ` ${t("electedOn", { date: longDate(province.electedOn, locale) })}` : ""}`
      : t("presidentsSource");
  // Provinces with reported activities come from the region reports ("WMC records").
  const source = hasActivities ? t("wmcRecords") : tg("officialWmcProvinceList2026");
  const area = province.aliases.slice(0, 5).join(", ");
  const register = `/get-involved/membership?region=${province.regionSlug}&province=${province.slug}`;

  return (
    <>
      <div className="mb-[26px] grid grid-cols-[1fr_1.3fr_1fr_1.2fr] gap-3 max-[900px]:grid-cols-1">
        <InfoCard label={tg("approvedName")}>
          <LocalText text={province.name} />
        </InfoCard>
        <InfoCard label={tg("countryRegion")}>{countryRegion}</InfoCard>
        <InfoCard label={t("status")} note={tc("sourceLabel", { source })}>
          <Badge status={province.status} className="text-[11.5px]" />
        </InfoCard>
        <InfoCard label={tg("areaCovered")}>{area || <NeedData />}</InfoCard>
      </div>

      {president?.name ? (
        <p className="m-0 mb-[30px] max-w-[70ch] border-l-3 border-kasavu py-1 pl-[18px] font-serif text-lg leading-[1.65] text-body">
          {t("presidentIntro", { name: president.name })}{" "}
          {hasActivities ? t("activitiesCover") : null}
        </p>
      ) : null}

      {province.status === "Active" ? (
        <section
          aria-labelledby="committee-h"
          className="mb-[34px] rounded-md border border-t-3 border-gold-border border-t-kasavu bg-white px-[26px] py-6 max-tablet:px-[18px]"
        >
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <h2
              id="committee-h"
              className="m-0 flex items-center gap-3 font-display text-[30px] leading-[1.1] font-semibold text-forest"
            >
              {t("provincialCommittee")}
              <span className="rounded-full bg-forest px-2.5 py-[5px] font-sans text-[11.5px] leading-none font-bold text-white">
                {term}
              </span>
            </h2>
            <p className="m-0 max-w-[340px] text-[13px] leading-normal text-muted">{history}</p>
          </div>
          {committee ? (
            <ProvinceCommittee entries={committee.entries} leadNote={t("leadsCommittee")} />
          ) : (
            <NeedData />
          )}
          {previous && !province.formedIn2026 ? (
            <div className="mt-6 rounded-md border border-gold-border bg-stripe px-5 py-[18px]">
              <RoleRows
                list={previous}
                heading={
                  <>
                    <h3 className="m-0 mb-1 font-display text-xl leading-[1.2] font-semibold text-forest">
                      <LocalText text={previous.title} />
                    </h3>
                    <p className="m-0 mb-2 text-xs leading-[1.4] font-semibold text-status-forming">
                      {t("formerWarning")}
                    </p>
                  </>
                }
              />
            </div>
          ) : null}
        </section>
      ) : null}

      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(min(260px,100%),1fr)] items-start gap-7 max-[900px]:grid-cols-1">
        <div className="min-w-0">
          {hasActivities ? (
            <>
              <ItemSection title={t("activities2024")} items={province.activities} empty={null} />
              <ItemSection title={t("projects")} items={[]} empty={tg("noProjectsPublishedYet")} />
              <ItemSection title={t("albums")} items={[]} empty={tg("noPhotoAlbumsPublishedYet")} />
              <ItemSection title={t("publications")} items={[]} empty={tg("noPublicationsYet")} />
            </>
          ) : (
            <>
              <ItemSection
                title={t("activities")}
                items={[]}
                empty={tg("noActivitiesHaveBeenPublished")}
              />
              <ItemSection title={t("projects")} items={[]} empty={tg("noProjectsPublishedYet")} />
              <ItemSection title={t("albums")} items={[]} empty={tg("noPhotoAlbumsPublishedYet")} />
              <ItemSection title={t("publications")} items={[]} empty={tg("noPublicationsYet")} />
            </>
          )}
        </div>
        <aside className="grid gap-3.5">
          {province.status === "Active" ? (
            <section className="rounded-md bg-forest p-5 text-pale-gold">
              <Link
                href={register}
                className="block rounded-[5px] bg-kasavu px-4 py-[13px] text-center text-[14.5px] leading-[1.2] font-bold text-forest no-underline hover:bg-gold-light hover:text-forest"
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
              className="text-sm leading-[1.4] font-semibold text-action hover:text-gold-text"
            >
              {tg("contactViaOfficialRouteHelpdesk")}
            </a>
          </section>
        </aside>
      </div>
    </>
  );
}
