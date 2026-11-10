import { useTranslations } from "next-intl";
import { LocalText, NeedData } from "@/components/ui";
import type { AboutContent } from "@/lib/schemas/index.ts";
import { Kicker, SourceLine } from "../shared/Text";

/** Line icons for the five values, in reference order (WMC About.dc.html `VALUES`). */
const VALUE_ICONS: string[][] = [
  [
    "M8 26c4-2 8-2 11 1l5 4c1 1 3 1 4 0",
    "M8 26v10h6l10 3 12-7c1.5-1 1-3.5-1-3.5l-9 3",
    "M26 12a4 4 0 1 1 8 0c0 4-4 6-4 6s-4-2-4-6z",
  ],
  ["M22 36S8 28 8 18a7 7 0 0 1 14-2 7 7 0 0 1 14 2c0 10-14 18-14 18z", "M16 21h12", "M22 15v12"],
  ["M22 6l13 5v10c0 8-6 14-13 17C15 35 9 29 9 21V11z", "M16 21l4 4 8-9"],
  [
    "M22 7v30",
    "M12 37h20",
    "M10 13h24",
    "M10 13l-5 11a5 5 0 0 0 10 0z",
    "M34 13l-5 11a5 5 0 0 0 10 0z",
  ],
  ["M6 22l8-8 8 6 8-6 8 8", "M14 14l-6 8 10 10 4-3 4 3 10-10-6-8", "M18 26l4 3 4-3"],
];

const H2 = "m-0 mb-2 font-display text-[38px] leading-[1.08] font-semibold text-forest";
const KICKER = "mb-2 text-xs font-semibold tracking-[0.16em] text-gold-muted";

type ObjectivesProps = Pick<AboutContent, "objectives" | "values" | "vision">;

export function ObjectivesPage({ objectives, values, vision }: ObjectivesProps) {
  const t = useTranslations("About");
  const th = useTranslations("Home");
  const tp = useTranslations("AboutPage");

  return (
    <>
      <section className="mb-14">
        <Kicker className={KICKER}>{th("objectives")}</Kicker>
        <h2 className={H2}>{t("fiveObjectivesSetInThe")}</h2>
        <SourceLine className="mb-[26px]" href="/governance/by-laws#art-iii">
          {t("byLawsArticleIiiObjectives")}
        </SourceLine>
        <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-4 p-0">
          {objectives.map((o, i) => (
            <li
              key={i}
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 border border-gold-border bg-white px-[22px] pt-[22px] pb-6"
            >
              <span
                aria-hidden="true"
                className="font-display text-[52px] leading-[0.85] font-semibold text-kasavu"
              >
                {i + 1}
              </span>
              <span>
                <strong className="mb-1.5 block font-display text-xl leading-[1.25] font-semibold text-forest">
                  <LocalText text={o.title} />
                </strong>
                <span className="block font-serif text-[15.5px] leading-[1.65] text-body">
                  <LocalText text={o.text} />
                </span>
              </span>
            </li>
          ))}
        </ol>
        <blockquote className="m-0 mt-[22px] border-l-6 border-kasavu bg-forest px-6 py-5 font-serif text-[19px] leading-[1.6] text-pale-gold">
          {t("weWorkThroughSecularismAnd")}
          <footer className="mt-2 font-sans text-[12.5px] leading-[1.4] font-medium text-sage">
            {t("sourceByLawsArticleIii")}
          </footer>
        </blockquote>
      </section>

      <section className="mb-14">
        <Kicker className={KICKER}>{t("values")}</Kicker>
        <h2 className={H2}>{th("askMember")}</h2>
        <SourceLine
          className="mb-[26px]"
          href="/governance/by-laws#art-xii"
          after={<> {t("allMembersShallEndeavourTo")}</>}
        >
          {t("byLawsArticleXiiCode")}
        </SourceLine>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(200px,1fr))] border-t border-l border-gold-border p-0">
          {values.map((v, i) => (
            <li
              key={i}
              className="border-r border-b border-gold-border bg-white px-[22px] py-[26px]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 44 44"
                className="mb-3.5 block size-11 fill-none stroke-kasavu [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]"
              >
                {(VALUE_ICONS[i] ?? []).map((d) => (
                  <path key={d} d={d} />
                ))}
              </svg>
              <strong className="block font-display text-[22px] leading-[1.2] font-semibold text-forest">
                <LocalText text={v.title} />
              </strong>
              <span className="mt-1.5 block text-[14.5px] leading-[1.55] text-muted">
                <LocalText text={v.hint} />
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="vision-h"
        className="border-2 border-dashed border-rule bg-[repeating-linear-gradient(135deg,var(--color-cream)_0_14px,var(--color-stripe)_14px_28px)] px-7 py-[34px] text-center"
      >
        {vision === null && (
          <span className="mb-3 inline-block rounded-full border border-chip-forming-line bg-white px-3 py-1.5 text-[11.5px] leading-none">
            <NeedData />
          </span>
        )}
        <h2
          id="vision-h"
          className="m-0 mb-2 font-display text-[34px] leading-[1.1] font-semibold text-gold-pale"
        >
          {tp("vision")}
        </h2>
        <p className="m-0 mx-auto max-w-[56ch] text-[14.5px] leading-[1.6] text-gold-faint">
          {vision ? <LocalText text={vision} /> : t("thisSpaceIsReservedFor")}
        </p>
        <p className="m-0 mt-3.5 border border-dashed border-chip-forming-line bg-white px-4 py-3.5 font-serif text-[17px] leading-[1.6] text-body italic">
          {t("interimGuidingPhilosophyFromThe")}
        </p>
      </section>
    </>
  );
}
