import { useTranslations } from "next-intl";
import { LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import type { GovernanceContent, Region } from "@/lib/schemas/index.ts";
import { Kicker, SourceLine } from "../shared/Text";
import { ChartViews } from "./ChartViews";

type StructureProps = {
  chart: GovernanceContent["chart"];
  /** The six regions, in the chart's order. */
  regions: Region[];
};

function Structure({ chart, regions }: StructureProps) {
  const t = useTranslations("Governance");
  const tg = useTranslations("GovernancePage");
  const tc = useTranslations("Common");
  const ts = useTranslations("Shell");

  return (
    <div className="grid grid-cols-1 items-start gap-6 min-[1001px]:grid-cols-[minmax(0,1fr)_260px]">
      <div className="min-w-0">
        <div className="mx-auto max-w-[420px] border-b-4 border-kasavu bg-forest px-5 py-[18px] text-center text-white">
          <strong className="block font-display text-[26px] leading-[1.1] font-semibold">
            {tg("globalCouncil")}
          </strong>
          <span className="mt-1 block text-[13.5px] leading-[1.45] text-balance text-sage">
            {t("generalCouncilExecutiveCouncilBoard")}
          </span>
        </div>
        <div aria-hidden="true" className="mx-auto h-[22px] w-0.5 bg-kasavu" />
        <div aria-hidden="true" className="mx-[25%] h-0.5 bg-kasavu tablet:mx-[8%]" />
        <p className="m-0 mt-2.5 mb-2 text-center text-[11.5px] leading-none font-semibold tracking-[0.16em] text-gold-muted uppercase">
          {tc("sixRegionalCouncils")}
        </p>
        <ul
          aria-label={tg("regionColumns")}
          className="m-0 grid list-none grid-cols-1 gap-x-2.5 gap-y-3 p-0 min-[381px]:grid-cols-2 min-[641px]:grid-cols-3 min-[641px]:gap-2.5 min-[1001px]:grid-cols-6"
        >
          {regions.map((r) => (
            <li key={r.slug} className="flex h-full flex-col gap-2">
              <div className="bg-action px-2 py-[11px] text-center text-[14.5px] leading-[1.2] font-semibold text-white tablet:px-2.5 tablet:py-3 tablet:text-[15px]">
                <LocalText text={r.name} />
              </div>
              {r.slug === "india" ? (
                <div className="border-2 border-kasavu bg-white px-2 py-[9px] text-center">
                  <strong className="block text-sm leading-[1.2] font-semibold text-forest">
                    {tg("keralaCouncil")}
                  </strong>
                  <span className="mt-[5px] inline-block rounded-full bg-status-forming-bg px-[7px] py-1 text-[10.5px] leading-none font-bold tracking-[0.06em] text-status-forming uppercase">
                    {tc("specialStatus")}
                  </span>
                </div>
              ) : null}
              <div className="flex flex-1 flex-col justify-center rounded border-[1.5px] border-dashed border-dash-line p-1.5">
                <span className="mb-1.5 block text-center text-[11px] leading-[1.3] font-semibold text-gold-faint tablet:text-[10.5px] tablet:leading-[1.2]">
                  {t("coordinationCouncilsGrouping")}
                </span>
                <div className="border border-gold-border bg-white p-2 text-center text-[13px] leading-[1.2] font-semibold text-forest">
                  {ts("provinces")}
                </div>
                <div aria-hidden="true" className="mx-auto h-2.5 w-[1.5px] bg-rule" />
                <div className="border border-rule-faint bg-cream-soft p-[7px] text-center text-[12.5px] leading-[1.2] font-medium text-muted">
                  {tg("provincialUnits")}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-[18px] flex flex-wrap gap-[18px] text-[12.5px] leading-[1.4] font-medium text-muted">
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-3 w-[22px] bg-action" />
            {t("tierOfTheCouncil")}
          </span>
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-3 w-[22px] border-[1.5px] border-dashed border-dash-line"
            />
            {t("coordinationCouncilGroupsProvincesIn")}
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-3 w-[22px] border-2 border-kasavu bg-white" />
            {t("keralaCouncilSpecialStatusWithin")}
          </span>
        </div>
        <SourceLine
          className="mt-3.5"
          href="/governance/by-laws#art-x"
          after={<> {t("regionsCoordinationCouncilsKeralaCouncil")}</>}
        >
          {t("byLawsArticleXI")}
        </SourceLine>
      </div>

      <aside className="grid gap-2.5">
        <Kicker className="text-[11.5px] font-semibold tracking-[0.16em] text-gold-muted">
          {t("alongsideTheCouncil")}
        </Kicker>
        {chart.alongside.map((a) => (
          <Link
            key={a.title.en}
            href={a.href}
            className={cx(
              "block border-[1.5px] bg-white px-4 py-3.5 no-underline hover:bg-cream hover:no-underline",
              a.affiliate ? "border-dashed border-dash-line" : "border-gold-border",
            )}
          >
            <strong className="flex justify-between gap-2 font-display text-lg leading-[1.2] font-semibold text-forest">
              <LocalText text={a.title} />
              <span
                className={cx(
                  "font-sans text-[10.5px] leading-none font-bold tracking-[0.06em] uppercase",
                  a.affiliate ? "text-status-forming" : "text-action",
                )}
              >
                <LocalText text={a.tag} />
              </span>
            </strong>
            <span className="mt-[5px] block text-[13.5px] leading-normal text-muted">
              <LocalText text={a.text} />
            </span>
            <span className="mt-[5px] block text-[11.5px] leading-[1.4] font-medium text-gold-faint">
              <LocalText text={a.source} />
            </span>
          </Link>
        ))}
      </aside>
    </div>
  );
}

function Decisions({ chart }: Pick<StructureProps, "chart">) {
  const t = useTranslations("Governance");
  const tc = useTranslations("Common");
  return (
    <>
      <p className="m-0 mb-5 max-w-[74ch] font-serif text-[16.5px] leading-[1.65] text-body">
        {t("theSameThreeBodiesDecide")}
      </p>
      <div className="grid grid-cols-1 gap-4 min-[1001px]:grid-cols-3">
        {chart.levels.map((l) => (
          <section
            key={l.level.en}
            className="border border-t-4 border-gold-border border-t-kasavu bg-white"
          >
            <h2 className="m-0 border-b border-rule-soft px-[18px] py-4 font-display text-2xl leading-[1.1] font-semibold text-forest">
              <LocalText text={l.level} />
            </h2>
            <ol className="m-0 grid list-none gap-2 px-[18px] pt-3.5 pb-[18px]">
              {l.bodies.map((b, i) => (
                <li key={b.name.en}>
                  <div
                    className={cx(
                      "px-3.5 py-3",
                      i === 1 ? "bg-forest text-white" : "bg-mint text-forest",
                    )}
                  >
                    <strong className="block text-[15px] leading-[1.25] font-semibold">
                      <LocalText text={b.name} />
                    </strong>
                    <span className="mt-1 block text-[13.5px] leading-normal opacity-[0.92]">
                      <LocalText text={b.text} />
                    </span>
                  </div>
                  {i < l.bodies.length - 1 ? (
                    <div
                      aria-hidden="true"
                      className="pt-2 text-center text-base leading-none font-bold text-kasavu"
                    >
                      ↓
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      <SourceLine
        className="mt-3.5"
        href="/governance/by-laws#art-iv"
        after={
          <>
            ; <Link href="/governance/by-laws#art-vii">{tc("articleViiIIi")}</Link>
            {t("articleIiIiiExecutiveCouncil")}
          </>
        }
      >
        {tc("byLawsArticleIvI")}
      </SourceLine>
    </>
  );
}

export function StructurePage(props: StructureProps) {
  const t = useTranslations("Governance");
  const tg = useTranslations("GovernancePage");
  const tn = useTranslations("Nav");
  return (
    <ChartViews
      label={tg("chartViews")}
      structureLabel={tn("structure")}
      decisionsLabel={t("howDecisionsAreMade")}
      structure={<Structure {...props} />}
      decisions={<Decisions chart={props.chart} />}
    />
  );
}
