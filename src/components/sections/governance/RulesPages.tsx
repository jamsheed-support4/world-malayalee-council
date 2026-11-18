import { useTranslations } from "next-intl";
import { Card, LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { GovernanceContent } from "@/lib/schemas/index.ts";
import { Kicker, SourceLine } from "../shared/Text";

// ---------------------------------------------------------------- How leaders are chosen

type ElectionsProps = Pick<GovernanceContent, "steps" | "electionRules">;

export function ElectionsPage({ steps, electionRules }: ElectionsProps) {
  return (
    <>
      <ol className="m-0 mb-[30px] grid list-none grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3 p-0">
        {steps.map((s, i) => (
          <Card as="li" key={s.title.en} top={4} className="relative p-[18px]">
            <span className="mb-2.5 grid size-[38px] place-items-center rounded-full bg-forest text-base leading-none font-bold text-gold-light">
              {i + 1}
            </span>
            <strong className="block font-display text-xl leading-[1.2] font-semibold text-forest">
              <LocalText text={s.title} />
            </strong>
            <span className="mt-1.5 block text-sm leading-[1.55] text-body">
              <LocalText text={s.text} />
            </span>
            <span className="mt-2 block text-[11.5px] leading-[1.4] font-medium text-gold-faint">
              <LocalText text={s.source} />
            </span>
          </Card>
        ))}
      </ol>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
        {electionRules.map((r) => (
          <div key={r.title.en} className="bg-forest p-[18px] text-pale-gold">
            <strong className="block font-display text-[22px] leading-[1.15] font-semibold text-white">
              <LocalText text={r.title} />
            </strong>
            <span className="mt-1.5 block text-sm leading-[1.55] text-sage">
              <LocalText text={r.text} />
            </span>
            <span className="mt-2 block text-[11.5px] leading-[1.4] font-medium text-sage-muted">
              <LocalText text={r.source} />
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

// ---------------------------------------------------------------- By-Laws overview

type ByLawsVersionsProps = {
  articles: number;
  pdf: string;
  byLaws: GovernanceContent["byLaws"];
};

const PANEL = "flex min-w-0 flex-col p-6";
const KICKER = "mb-1.5 text-[11px] font-bold tracking-[0.1em] text-moss";
const H2 = "m-0 mb-4 font-display text-[26px] leading-[1.15] font-semibold text-forest";
const ROW = "flex justify-between gap-2.5 border-b border-rule-faint py-2.5";

export function ByLawsVersionsPage({ articles, pdf, byLaws }: ByLawsVersionsProps) {
  const t = useTranslations("Governance");
  const tg = useTranslations("GovernancePage");
  const tc = useTranslations("Common");
  return (
    <div className="grid grid-cols-1 items-stretch gap-5 min-[761px]:grid-cols-3">
      <Card as="section" top={4} className={PANEL}>
        <Kicker className={KICKER}>{t("currentVersion")}</Kicker>
        <h2 className={H2}>{tg("byLawsTitle")}</h2>
        <dl className="m-0 mb-[18px] grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2.5 max-nav:grid-cols-1 max-nav:gap-y-0.5 max-nav:[&>dt:not(:first-child)]:mt-2 text-[14.5px] leading-[1.4]">
          <dt className="text-muted">{t("approvedBy")}</dt>
          <dd className="m-0">{t("executiveCouncilArticleXviii")}</dd>
          <dt className="text-muted">{tc("articles")}</dt>
          <dd className="m-0">{articles}</dd>
        </dl>
        <div className="mt-auto flex flex-wrap gap-2.5">
          <Link
            href="/governance/by-laws"
            className="inline-flex items-center rounded-[5px] bg-action px-[18px] py-[13px] text-sm max-nav:py-[15px] leading-none font-semibold text-white no-underline hover:bg-forest hover:text-white"
          >
            {t("readOnline")}
          </Link>
          <a
            href={pdf}
            download="WMC-By-Laws.pdf"
            className="inline-flex items-center rounded-[5px] border border-rule bg-white px-[18px] py-3 text-sm max-nav:py-[14px] leading-none font-semibold text-forest no-underline hover:bg-cream"
          >
            {tc("downloadPdf")}
          </a>
        </div>
      </Card>
      <Card as="section" top={4} className={PANEL}>
        <Kicker className={KICKER}>{tg("changes")}</Kicker>
        <h2 className={H2}>{tg("amendments")}</h2>
        {byLaws.amendments === null ? (
          <p className="m-0 mb-3 border border-dashed border-rule bg-note-bg px-3.5 py-3 text-sm leading-normal font-medium">
            <NeedData />
          </p>
        ) : (
          <ul className="m-0 mb-3 list-none p-0">
            {byLaws.amendments.map((a) => (
              <li key={`${a.date.en} ${a.articles.en}`} className={ROW}>
                <span className="text-sm leading-[1.3]">
                  <span className="block font-semibold">
                    <LocalText text={a.date} />, <LocalText text={a.articles} />
                  </span>
                  <LocalText text={a.text} />
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="m-0 text-sm leading-[1.6] text-muted">{t("byLawsMayBeAltered")}</p>
        <SourceLine className="mt-auto pt-3" href="/governance/by-laws#art-xviii">
          {t("byLawsArticleXviii")}
        </SourceLine>
      </Card>
      <Card as="section" top={4} className={PANEL}>
        <Kicker className={KICKER}>{tg("archive")}</Kicker>
        <h2 className={H2}>{t("archivedVersions")}</h2>
        <ul className="m-0 list-none p-0">
          {byLaws.archive.map((item) => (
            <li key={item.title.en} className={ROW}>
              <span className="text-sm leading-[1.3] font-semibold">
                <LocalText text={item.title} />
              </span>
              <span className="text-[13px] leading-[1.3] font-medium italic">
                {item.file ? <a href={item.file}>{tc("downloadPdf")}</a> : <NeedData />}
              </span>
            </li>
          ))}
        </ul>
        <p className="m-0 mt-auto pt-3 text-[13px] leading-[1.55] text-muted">
          {t("archivedVersionsAreKeptFor")}
        </p>
      </Card>
    </div>
  );
}
