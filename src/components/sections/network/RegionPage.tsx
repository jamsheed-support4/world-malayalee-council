import { useTranslations } from "next-intl";
import { Badge, LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { PictureList, RoleList } from "@/lib/data";
import type { Province, Region } from "@/lib/schemas/index.ts";
import { PersonName, TokenText } from "../shared/Text";
import { ASIDE_H2, BOX, CommitteeCards, H2, InfoCard, ItemSection, RoleRows } from "./parts";

export type RegionPageProps = {
  region: Region;
  /** The region's display title ("Europe Regional Council"). */
  title: string;
  provinces: Province[];
  /** The 2026–28 regional committee (photo cards), or null when not supplied. */
  committee: PictureList | null;
  /** Other 2026–28 lists on the region page (India: other office bearers, Executive Committee). */
  otherLists: RoleList[];
  /** The Kerala Council's 2026–28 committee (India only). */
  kerala: PictureList | null;
  former: RoleList[];
  term: string;
  /** The region is not active in the current term (WMC): a note replaces the committee. */
  inactive: boolean;
  helpdesk: string;
  unitsInKerala: string | null;
};

export function RegionPage({
  region,
  title,
  provinces,
  committee,
  otherLists,
  kerala,
  former,
  term,
  inactive,
  helpdesk,
  unitsInKerala,
}: RegionPageProps) {
  const t = useTranslations("NetworkPage");
  const tg = useTranslations("GlobalNetwork");
  const tc = useTranslations("Common");
  const [others, executive] = [
    otherLists.find((l) => l.id.endsWith("-other")),
    otherLists.find((l) => l.id.endsWith("-executive")),
  ];
  const note = region.committeeElected ? (
    <>
      <LocalText text={region.committeeElected} /> {t("contactNote")}
    </>
  ) : committee ? (
    `${t("committeeSupplied")} ${t("contactNote")}`
  ) : null;

  return (
    <>
      <div className="mb-[26px] grid grid-cols-[1.15fr_0.85fr_1.55fr_1.05fr] gap-3 max-[900px]:grid-cols-2 max-[520px]:grid-cols-1">
        <InfoCard label={tg("approvedName")}>{title}</InfoCard>
        <InfoCard label={t("parentBody")}>{t("globalCouncil")}</InfoCard>
        <InfoCard label={tg("countriesCovered")} note={t("byLawsArtXI")}>
          <LocalText text={region.territoryShort ?? region.territory} />
        </InfoCard>
        <InfoCard label={t("status")} note={tc("sourceLabel", { source: t("wmcRecords") })}>
          <Badge status={inactive ? "Inactive" : "Active"} className="text-[11.5px]" />
        </InfoCard>
      </div>

      {region.intro ? (
        <p className="m-0 mb-[30px] max-w-[70ch] border-l-3 border-kasavu py-1 pl-[18px] font-serif text-lg leading-[1.65] text-body">
          <LocalText text={region.intro} />
        </p>
      ) : null}

      <section
        aria-labelledby="committee-h"
        className="mb-[34px] rounded-md border border-t-3 border-gold-border border-t-kasavu bg-white px-[26px] py-6 max-tablet:px-[18px]"
      >
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <h2
            id="committee-h"
            className="m-0 flex items-center gap-3 font-display text-[30px] leading-[1.1] font-semibold text-forest"
          >
            {t("regionalCommittee")}
            <span className="rounded-full bg-forest px-2.5 py-[5px] font-sans text-[11.5px] leading-none font-bold text-white">
              {term}
            </span>
          </h2>
          {note ? (
            <p className="m-0 max-w-[300px] text-[13px] leading-normal text-muted">{note}</p>
          ) : null}
        </div>
        {committee ? (
          <CommitteeCards entries={committee.entries} lead={committee.lead} />
        ) : inactive ? (
          <p className="m-0 text-sm leading-normal text-muted">{t("notActiveInTerm", { term })}</p>
        ) : (
          <p className="m-0 text-sm">
            <NeedData />
          </p>
        )}
        {others || executive ? (
          <div className="mt-[22px] grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
            {others ? (
              <div className="border border-gold-border bg-white px-5 py-[18px]">
                <RoleRows
                  list={others}
                  layout="stacked"
                  heading={
                    <h3 className="m-0 mb-2 font-display text-xl leading-[1.2] font-semibold text-forest">
                      <LocalText text={others.title} />
                    </h3>
                  }
                />
              </div>
            ) : null}
            {executive ? (
              <div className="border border-gold-border bg-white px-5 py-[18px]">
                <h3 className="m-0 mb-2 font-display text-xl leading-[1.2] font-semibold text-forest">
                  <LocalText text={executive.title} />
                </h3>
                <ul className="m-0 grid list-none grid-cols-2 gap-x-3.5 p-0">
                  {executive.entries.map((e) => (
                    <li
                      key={e.roleId}
                      className="border-t border-rule-soft py-2 text-[14.5px] leading-[1.3] font-semibold text-ink"
                    >
                      {e.name ? <PersonName>{e.name}</PersonName> : <NeedData />}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
        {region.report ? (
          <article className="mt-4 border border-l-4 border-gold-border border-l-kasavu bg-cream-soft px-5 py-[18px]">
            <p className="m-0 mb-1 text-[11.5px] leading-none font-bold tracking-[0.12em] text-gold-text uppercase">
              <LocalText text={region.report.label} />
            </p>
            <h3 className="m-0 mb-2 font-display text-[21px] leading-[1.2] font-semibold text-forest">
              <LocalText text={region.report.title} />
            </h3>
            <p className="m-0 font-serif text-[15px] leading-[1.6] text-body">
              <LocalText text={region.report.text} />
            </p>
          </article>
        ) : null}
      </section>

      {kerala ? (
        <section
          id="kerala-council"
          aria-labelledby="kerala-h"
          className="mb-[34px] scroll-mt-24 rounded-md border border-t-3 border-gold-border border-t-kasavu bg-cream-warm px-[26px] py-6 max-tablet:px-[18px]"
        >
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <h2
              id="kerala-h"
              className="m-0 font-display text-[30px] leading-[1.1] font-semibold text-forest"
            >
              <LocalText text={kerala.title} />
            </h2>
            <p className="m-0 max-w-[300px] text-[13px] leading-normal text-muted">
              {t("keralaNote")}
            </p>
          </div>
          <CommitteeCards entries={kerala.entries} lead={kerala.lead} />
        </section>
      ) : null}

      <div className="grid grid-cols-[minmax(0,1.45fr)_minmax(min(280px,100%),1fr)] items-start gap-7 max-[900px]:grid-cols-1">
        <div className="min-w-0">
          <h2 className={H2}>
            {t("provinces")}{" "}
            <span className="font-sans text-[13px] leading-none font-semibold text-gold-text">
              {t("provinceCount", { count: provinces.length })}
            </span>
          </h2>
          {provinces.length ? (
            <ul className="m-0 mb-[34px] grid list-none grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2.5 p-0">
              {provinces.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/global-network/${region.slug}/${p.slug}`}
                    className="flex h-full flex-col gap-1.5 rounded-md border border-gold-border bg-white p-3.5 no-underline hover:border-kasavu hover:shadow-[0_6px_16px_rgb(4_61_50/0.08)]"
                  >
                    <span className="text-[15px] leading-[1.3] font-semibold text-ink">
                      <LocalText text={p.name} />
                    </span>
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] leading-[1.3] text-desc">
                        <LocalText text={p.country} />
                      </span>
                      <Badge status={p.status} className="text-[10.5px]" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mb-7 rounded-md border border-dashed border-gold-border bg-white p-4 text-sm leading-normal text-muted">
              {tg("noProvincesListedYetIn")}
            </div>
          )}
          <ItemSection
            title={t("activities2024")}
            items={region.activities}
            empty={tg("noActivitiesPublishedYet")}
          />
          <ItemSection
            title={t("projects")}
            items={[]}
            empty={tg("noRegionalProjectsPublishedYet")}
          />
          <ItemSection title={t("albums")} items={[]} empty={tg("noPhotoAlbumsPublishedYet")} />
          <ItemSection
            title={t("publications")}
            items={[]}
            empty={tg("noRegionalPublicationsYet")}
          />
        </div>
        <aside className="grid gap-3.5">
          {former.length ? (
            <section className="rounded-md border border-gold-border bg-stripe px-5 py-[18px]">
              <h2 className={ASIDE_H2}>{t("formerCommittees")}</h2>
              <p className="m-0 mb-3 text-xs leading-[1.4] font-semibold text-status-forming">
                {t("formerWarning")}
              </p>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-x-[26px] gap-y-3.5">
                {former.map((list) => (
                  <RoleRows
                    key={list.id}
                    list={list}
                    heading={
                      <h3 className="m-0 mb-1 font-display text-xl leading-[1.2] font-semibold text-forest">
                        <LocalText text={list.title} />
                      </h3>
                    }
                  />
                ))}
              </div>
            </section>
          ) : null}
          <section className={BOX}>
            <h2 className={ASIDE_H2}>{tg("coordinationCouncilsAndAmbassadors")}</h2>
            <p className="m-0 text-[13.5px] leading-normal text-muted">
              {region.councils ? (
                <TokenText text={region.councils} values={{ unitsInKerala }} />
              ) : (
                tg("noneRecorded")
              )}
            </p>
          </section>
          <section className={BOX}>
            <h2 className={`${ASIDE_H2} mb-2`}>{t("contact")}</h2>
            <a
              href={`mailto:${helpdesk}?subject=${encodeURIComponent(t("regionSubject", { region: title }))}`}
              className="tap text-sm leading-[1.4] font-semibold text-action hover:text-gold-text"
            >
              {t("contactRegion", { region: title })}
            </a>
          </section>
        </aside>
      </div>
    </>
  );
}
