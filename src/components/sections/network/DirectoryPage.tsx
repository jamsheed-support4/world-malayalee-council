import { useLocale, useTranslations } from "next-intl";
import { LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { norm } from "@/lib/finder";
import { pickText } from "@/lib/localized";
import type { Province, Region, Stats } from "@/lib/schemas/index.ts";
import { DirectoryList, type DirectoryProvince } from "./DirectoryList";
import { PillTabs } from "./PillTabs";

type DirectoryPageProps = {
  regions: Region[];
  provinces: Province[];
  stats: Stats;
  helpdesk: string;
};

const TABLE_ROW =
  "grid grid-cols-[minmax(0,1.3fr)_70px_70px] gap-3 px-4 min-[641px]:grid-cols-[minmax(0,1.3fr)_90px_90px_minmax(0,1.6fr)]";

export function DirectoryPage({ regions, provinces, stats, helpdesk }: DirectoryPageProps) {
  const t = useTranslations("NetworkPage");
  const tg = useTranslations("GlobalNetwork");
  const th = useTranslations("Home");
  const ts = useTranslations("Shell");
  const tc = useTranslations("Common");
  const tn = useTranslations("Nav");
  const locale = useLocale();

  const kpis = [
    { label: th("lRegional"), value: stats.regionalCouncils?.value ?? null },
    { label: ts("provinces"), value: stats.provinces?.value ?? null },
    { label: th("lCountries"), value: stats.countries?.value ?? null },
    { label: th("mem1"), value: stats.members?.value ?? null },
  ];

  const listed: DirectoryProvince[] = provinces.map((p) => ({
    slug: p.slug,
    regionSlug: p.regionSlug,
    name: p.name,
    country: p.country,
    status: p.status,
    kerala: p.councilId === "kerala-council",
    units: p.units.length,
    terms: [p.name.en, p.short.en, p.country.en, ...p.aliases].map(norm),
  }));

  const targets = regions.map((r) => {
    const active = provinces.filter((p) => p.regionSlug === r.slug && p.status === "Active");
    const have = new Set(active.map((p) => p.country.en));
    const open = r.countries.filter((c) => !have.has(c.en));
    return { region: r, now: active.length, target: active.length * 2, open };
  });

  const where = (
    <DirectoryList
      regions={regions.map((r) => ({ slug: r.slug, name: r.name, territory: r.territory }))}
      provinces={listed}
      helpdesk={helpdesk}
    />
  );

  const target = (
    <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(min(280px,100%),1fr)] items-start gap-7 max-[900px]:grid-cols-1">
      <div className="min-w-0">
        <blockquote className="m-0 mb-5 border-l-6 border-kasavu bg-forest px-6 py-[22px] text-pale-gold">
          <p className="m-0 mb-2 text-xs leading-none font-semibold tracking-[0.14em] text-gold-light uppercase">
            {tg("theGoalAfterDallas2026")}
          </p>
          <p className="m-0 font-display text-[30px] leading-[1.2] font-semibold text-white">
            {tg("doubleTheNumberOfProvinces")}
          </p>
          <footer className="mt-2.5 text-[12.5px] leading-[1.4] font-medium text-sage">
            {t("goalFooter")}
          </footer>
        </blockquote>
        <div
          role="table"
          aria-label={tg("expansionTarget")}
          className="border border-gold-border bg-white"
        >
          <div
            role="row"
            className={`${TABLE_ROW} border-b border-rule-faint bg-cream-soft py-2.5 text-[11.5px] leading-[1.2] font-semibold tracking-[0.06em] text-gold-muted uppercase`}
          >
            <span role="columnheader">{t("region")}</span>
            <span role="columnheader">{tg("listedNow")}</span>
            <span role="columnheader">{tc("target")}</span>
            <span role="columnheader" className="max-[640px]:hidden">
              {tg("countriesInTerritoryWithoutA")}
            </span>
          </div>
          {targets.map((row) => (
            <div
              role="row"
              key={row.region.slug}
              className={`${TABLE_ROW} items-start border-b border-row-line py-3 text-sm leading-[1.45]`}
            >
              <strong role="rowheader" className="text-forest">
                <LocalText text={row.region.name} />
              </strong>
              <span role="cell">{row.now}</span>
              <span role="cell" className="font-bold text-gold-text">
                {row.target || t("targetNew")}
              </span>
              <span role="cell" className="text-[13px] text-muted max-[640px]:col-span-full">
                {row.open.length
                  ? row.open.map((c) => pickText(c, locale)).join(", ")
                  : t("noOpenCountries")}
              </span>
            </div>
          ))}
        </div>
        <p className="m-0 mt-2.5 text-xs leading-normal font-medium text-desc">{t("baseline")}</p>
      </div>
      <aside className="border border-gold-border bg-cream-soft p-[22px]">
        <h2 className="m-0 mb-2.5 font-display text-2xl leading-[1.15] font-semibold text-forest">
          {tn("startAProvince")}
        </h2>
        <ol className="m-0 list-decimal pl-[18px] text-[14.5px] leading-[1.7] text-body">
          <li>{tg("gatherAtLeast15People")}</li>
          <li>{tg("sendARequestToThe")}</li>
          <li>{tg("theRegionalCabinetChecksViability")}</li>
          <li>{tg("onlyOneProvinceMayExist")}</li>
        </ol>
        <p className="m-0 mt-2.5 mb-3.5 text-xs leading-normal font-medium text-desc">
          {tc("source")} <Link href="/governance/by-laws#art-x">{tg("byLawsArticleXIi")}</Link>
        </p>
        <Link
          href="/get-involved/start-a-province"
          className="inline-block rounded-[5px] bg-action px-[18px] py-[13px] text-sm leading-none font-semibold text-white no-underline hover:bg-forest hover:text-white"
        >
          {tc("tellUsAboutYourCommunity")}
        </Link>
      </aside>
    </div>
  );

  const withProvinces = regions
    .map((r) => ({ region: r, items: provinces.filter((p) => p.regionSlug === r.slug) }))
    .filter((r) => r.items.length);

  return (
    <>
      <ul className="m-0 mb-2 grid list-none grid-cols-2 gap-2.5 p-0 min-[901px]:grid-cols-4">
        {kpis.map((k) => (
          <li
            key={k.label}
            className="border border-t-3 border-gold-border border-t-kasavu bg-white px-4 py-3.5"
          >
            <p className="m-0 font-display text-[30px] leading-none font-semibold text-gold-text">
              {k.value ?? <NeedData className="font-sans text-base" />}
            </p>
            <p className="m-0 mt-1.5 text-[13px] leading-[1.3] font-semibold text-forest">
              {k.label}
            </p>
          </li>
        ))}
      </ul>
      <p className="m-0 mb-[22px] text-xs leading-normal font-medium text-desc">
        {t("summarySource", { count: provinces.length })}
      </p>

      <PillTabs
        label={t("growthLabel")}
        tabs={[
          { id: "where", label: tg("whereWeAre"), content: where },
          { id: "target", label: tg("expansionTarget"), content: target },
        ]}
      />

      <section id="provinces" aria-labelledby="provinces-h" className="mt-12 scroll-mt-24">
        <h2
          id="provinces-h"
          className="m-0 font-display text-[34px] leading-[1.1] font-semibold text-forest"
        >
          {t("chooseProvince")}{" "}
          <span className="font-sans text-sm leading-none font-semibold text-gold-text">
            {t("provincesInRegions", {
              provinces: provinces.length,
              regions: withProvinces.length,
            })}
          </span>
        </h2>
        <p className="m-0 mt-2 mb-5 text-[14.5px] leading-normal text-muted">
          {t("selectProvince")}
        </p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4">
          {withProvinces.map(({ region, items }) => (
            <div key={region.slug} className="min-w-0 border border-gold-border bg-white">
              <p className="m-0 flex items-center justify-between gap-2 border-b border-rule-soft px-3 py-2.5 text-[11px] leading-none font-bold tracking-[0.16em] text-gold-text uppercase">
                <span>
                  <LocalText text={region.name} /> · {t("provinceCount", { count: items.length })}
                </span>
                <Link
                  href={`/global-network/${region.slug}`}
                  className="tracking-normal normal-case text-action hover:text-gold-text"
                >
                  {t("regionLink")}
                </Link>
              </p>
              <ul className="m-0 list-none p-1">
                {items.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/global-network/${p.regionSlug}/${p.slug}`}
                      className="block rounded-md px-3 py-2 no-underline hover:bg-note-bg"
                    >
                      <span className="block text-[14.5px] leading-[1.3] font-semibold text-ink">
                        <LocalText text={p.short} />
                      </span>
                      <span className="block text-[12.5px] leading-[1.3] text-desc">
                        <LocalText text={p.country} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
