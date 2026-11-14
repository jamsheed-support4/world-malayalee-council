import { useTranslations } from "next-intl";
import { Card, LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import type { AboutContent } from "@/lib/schemas/index.ts";
import { Kicker, SourceLine } from "../shared/Text";
import { MlWord } from "@/components/ui/MlWord";

/** The three tiers step in, from the dark Global Council to the white Provincial row. */
const TIERS = [
  { row: "border-forest bg-forest text-pale-gold", num: "text-gold-light" },
  { row: "ml-[clamp(0px,4vw,40px)] border-action bg-action text-white", num: "text-white" },
  {
    row: "ml-[clamp(0px,8vw,80px)] border-gold-border bg-white text-forest",
    num: "text-gold-text",
  },
] as const;

const KICKER = "mb-2 text-xs font-semibold tracking-[0.16em]";

type IdentityProps = Pick<AboutContent, "pillars" | "tiers" | "rules">;

export function IdentityPage({ pillars, tiers, rules }: IdentityProps) {
  const t = useTranslations("About");
  const tc = useTranslations("Common");
  const tn = useTranslations("Nav");
  const ts = useTranslations("Shell");

  return (
    <>
      <section className="mb-14 grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4">
        {pillars.map((p) => (
          <Card key={p.title.en} as="div" top={4} className="p-[26px]">
            <h2 className="m-0 mb-2.5 font-display text-[30px] leading-[1.1] font-semibold text-forest">
              <LocalText text={p.title} />
            </h2>
            <p className="m-0 mb-3 font-serif text-[16.5px] leading-[1.65] text-body">
              <LocalText text={p.text} />
            </p>
            <SourceLine>
              <LocalText text={p.source} />
            </SourceLine>
          </Card>
        ))}
      </section>

      <section className="mb-14">
        <Kicker className={cx(KICKER, "text-gold-muted")}>{tn("structure")}</Kicker>
        <h2 className="m-0 mb-2 font-display text-[38px] leading-[1.08] font-semibold text-forest">
          {t("threeTiersOneCouncil")}
        </h2>
        <SourceLine
          className="mb-6"
          href="/governance/by-laws#art-x"
          after={
            <>
              ; <Link href="/governance/by-laws#art-iv">{t("articleIvMembership")}</Link>
            </>
          }
        >
          {t("byLawsArticleXRegions")}
        </SourceLine>
        <ol className="m-0 grid list-none gap-2.5 p-0">
          {tiers.map((tier, i) => (
            <li
              key={tier.title.en}
              className={cx(
                "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-[18px] border px-[22px] py-5",
                TIERS[i]?.row,
              )}
            >
              <span
                className={cx(
                  "grid size-[52px] place-items-center rounded-full border-2 border-kasavu font-display text-xl leading-none font-bold",
                  TIERS[i]?.num,
                )}
              >
                {i + 1}
              </span>
              <span>
                <strong className="block font-display text-2xl leading-[1.15] font-semibold">
                  <LocalText text={tier.title} />
                </strong>
                <span className="mt-1 block text-[15px] leading-[1.55] opacity-90">
                  <LocalText text={tier.text} />
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mb-14 grid grid-cols-1 items-start gap-7 min-[861px]:grid-cols-[minmax(0,1.35fr)_minmax(min(280px,100%),1fr)] min-[861px]:gap-12">
        <div className="relative overflow-hidden bg-forest p-7 text-pale-gold">
          <span
            aria-hidden="true"
            lang="ml"
            className="pointer-events-none absolute -right-2.5 -bottom-6 mlw-host font-ml text-[120px] leading-[0.8] font-bold text-kasavu opacity-[0.14] select-none"
          >
            <MlWord text="കേരളം" size={120} />
          </span>
          <Kicker className={cx(KICKER, "text-gold-light")}>{tc("specialStatus")}</Kicker>
          <h2 className="m-0 mb-2.5 font-display text-[32px] leading-[1.1] font-semibold text-white">
            {tc("theKeralaCouncil")}
          </h2>
          <p className="relative m-0 mb-3 font-serif text-[16.5px] leading-[1.65] text-foot-mail">
            {t("theStateOfKeralaHas")}
          </p>
          <p className="relative m-0 text-[12.5px] leading-normal font-medium text-sage-muted">
            {t("sourceByLawsArticleX")}
          </p>
        </div>
        <div className="border border-gold-border bg-white p-7">
          <Kicker className={cx(KICKER, "text-gold-muted")}>{ts("leadership")}</Kicker>
          <h2 className="m-0 mb-2.5 font-display text-[32px] leading-[1.1] font-semibold text-forest">
            {t("volunteersUnpaid")}
          </h2>
          <p className="m-0 mb-3 font-serif text-[16.5px] leading-[1.65] text-body">
            {t("noSalaryIsPaidTo")}
          </p>
          <p className="m-0 mb-3 text-sm leading-[1.6] text-muted">{t("theByLawsAllowOne")}</p>
          <SourceLine href="/governance/by-laws#art-vii" after={t("articleViiiXi")}>
            {t("byLawsArticleViiV")}
          </SourceLine>
        </div>
      </section>

      <section className="border border-gold-border bg-cream-soft px-[26px] py-6">
        <h2 className="m-0 mb-3.5 font-display text-[26px] leading-[1.1] font-semibold text-forest">
          {t("howTheCouncilIsHeld")}
        </h2>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-x-[26px] gap-y-3.5 p-0">
          {rules.map((r, i) => (
            <li
              key={i}
              className="grid grid-cols-[18px_minmax(0,1fr)] gap-2.5 text-[14.5px] leading-[1.55] text-body"
            >
              <span aria-hidden="true" className="mt-[7px] size-2 rotate-45 bg-kasavu" />
              <span>
                <LocalText text={r.text} />
                <span className="block text-xs leading-[1.4] font-medium text-gold-faint">
                  <LocalText text={r.source} />
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
