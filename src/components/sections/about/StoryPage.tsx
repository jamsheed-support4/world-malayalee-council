import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Card, LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { AboutContent, GlanceFact, Stats } from "@/lib/schemas/index.ts";
import { Kicker, SourceLine, TokenText } from "../shared/Text";

type StoryProps = {
  story: AboutContent["story"];
  stats: Stats;
  /** First and last Biennial Global Conference years, for "15 (1995–2026)". */
  years: { from: number; to: number };
};

/** Anchor id of a timeline item, as the "On this page" links use it. */
const anchor = (i: number) => `story-${i + 1}`;

/** Anchors stop below the site header and the sticky tab bar. */
const ANCHOR_OFFSET = "scroll-mt-[calc(var(--hh,96px)+66px)]";

function Fact({ fact, stats, years }: { fact: GlanceFact } & Omit<StoryProps, "story">) {
  const t = useTranslations("AboutPage");
  const tc = useTranslations("Common");
  const stat = fact.stat ? stats[fact.stat] : null;
  let value: ReactNode = fact.value ? <LocalText text={fact.value} /> : null;
  if (stat) {
    if (stat.value === null) value = <NeedData />;
    else if (fact.format === "words") value = t("figureInWords", { value: stat.value });
    else if (fact.format === "withYears")
      value = t("figureWithYears", { value: stat.value, ...years });
    // As the reference displays it: a date's month in the page language ("3 ജൂലൈ 1995").
    else
      value = stat.value.replace(
        /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/,
        (month) => tc(`months.${month.toLowerCase()}`),
      );
  }
  const source = stat ? stat.source : fact.source;
  return (
    <div className="border-b border-rule-soft pb-3">
      <dt className="text-[13px] leading-[1.3] font-medium text-muted">
        <LocalText text={fact.label} />
      </dt>
      <dd className="m-0 mt-1 font-display text-[22px] leading-[1.2] font-semibold text-forest">
        {value}
      </dd>
      {source ? (
        <dd className="m-0 mt-1 text-[11.5px] leading-[1.4] font-medium text-gold-faint">
          {typeof source === "string" ? (
            <span lang="en">{source}</span>
          ) : (
            <LocalText text={source} />
          )}
        </dd>
      ) : null}
    </div>
  );
}

export function StoryPage({ story, stats, years }: StoryProps) {
  const t = useTranslations("About");
  const tp = useTranslations("AboutPage");
  const w = story.whoWeAre;
  const H3 = "m-0 mt-[18px] mb-1.5 font-display text-xl leading-[1.2] font-semibold text-forest";

  return (
    <div className="grid grid-cols-1 items-start gap-7 min-[861px]:grid-cols-[minmax(0,1.35fr)_minmax(min(280px,100%),1fr)] min-[861px]:gap-12">
      <div className="min-w-0">
        <p className="m-0 mb-[26px] font-serif text-xl leading-[1.7] text-pretty text-ink-body">
          {t("theWorldMalayaleeCouncilWas")}
        </p>
        <ol className="m-0 list-none border-l-2 border-gold-border p-0">
          {story.timeline.map((s, i) => (
            <li
              key={anchor(i)}
              id={anchor(i)}
              className={`relative pb-[34px] pl-7 ${ANCHOR_OFFSET}`}
            >
              <span
                aria-hidden="true"
                className="absolute top-1 -left-[9px] size-4 rounded-full border-3 border-kasavu bg-cream"
              />
              <p className="m-0 mb-1.5 text-[13px] leading-none font-bold tracking-[0.08em] text-gold-text uppercase">
                <LocalText text={s.when} />
              </p>
              <h2 className="m-0 mb-2 font-display text-[28px] leading-[1.15] font-semibold text-forest">
                <LocalText text={s.title} />
              </h2>
              <p className="m-0 mb-2.5 font-serif text-[17px] leading-[1.7] text-pretty text-body">
                <LocalText text={s.body} />
              </p>
              <p className="m-0 flex items-start gap-2 text-[12.5px] leading-normal font-medium text-desc">
                <span
                  aria-hidden="true"
                  className="mt-0.5 size-3.5 flex-none rounded-[2px] border-[1.5px] border-kasavu"
                />
                <SourceLine as="span" href={s.href}>
                  <LocalText text={s.source} />
                </SourceLine>
              </p>
            </li>
          ))}
        </ol>
        <Link
          href="/#journey"
          className="inline-flex items-center gap-2.5 rounded-[5px] bg-action px-[22px] py-[15px] text-[15px] leading-none font-semibold text-white no-underline hover:bg-forest hover:text-white"
        >
          {t("seeTheFullTimeline1995")} <span aria-hidden="true">→</span>
        </Link>

        <Card as="section" top={4} className="mt-[34px] px-6 py-[22px]">
          <h2 className="m-0 mb-2.5 font-display text-[26px] leading-[1.15] font-semibold text-forest">
            <LocalText text={w.title} />
          </h2>
          <p className="m-0 mb-2.5 font-serif text-[15.5px] leading-[1.65] text-body">
            <LocalText text={w.text} />
          </p>
          <h3 className={H3}>
            <LocalText text={w.organisedTitle} />
          </h3>
          <ul className="m-0 mb-1.5 list-disc pl-[18px] font-serif text-[15px] leading-[1.7] text-body">
            {w.organised.map((item, i) => (
              <li key={i}>
                <TokenText
                  text={item}
                  values={{
                    provinces: stats.provinces.value,
                    unitsInKerala: stats.unitsInKerala.value,
                  }}
                />
              </li>
            ))}
          </ul>
          <h3 className={H3}>
            <LocalText text={w.forumsTitle} />
          </h3>
          <p className="m-0 mb-2.5 font-serif text-[15.5px] leading-[1.65] text-body">
            <LocalText text={w.forums} />
          </p>
          <h3 className={H3}>
            <LocalText text={w.highlightsTitle} />
          </h3>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-x-[22px] p-0">
            {w.highlights.map((h, i) => (
              <li
                key={i}
                className="relative border-t border-rule-soft py-2 pl-[18px] text-[14.5px] leading-normal text-ink"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-3.5 left-0 size-[7px] rotate-45 bg-kasavu"
                />
                <LocalText text={h} />
              </li>
            ))}
          </ul>
          <blockquote className="m-0 mt-[18px] border-l-3 border-kasavu bg-cream-soft px-[18px] py-3.5 font-serif text-[16.5px] leading-[1.6] text-forest italic">
            <LocalText text={w.quote} />
          </blockquote>
          <SourceLine className="mt-2.5" size="xs" tone="gold">
            <LocalText text={w.source} />
          </SourceLine>
        </Card>
      </div>

      <aside className="flex flex-col gap-4 self-stretch">
        <Card top={4} className="p-[22px]">
          <Kicker className="mb-3.5 text-xs font-semibold tracking-[0.14em] text-gold-muted">
            {t("atAGlance")}
          </Kicker>
          <dl className="m-0 grid gap-3.5">
            {story.facts.map((f) => (
              <Fact key={f.label.en} fact={f} stats={stats} years={years} />
            ))}
          </dl>
        </Card>
        <div className="border border-dashed border-rule bg-note-bg px-[18px] py-4">
          <p className="m-0 mb-1.5 text-[13px] leading-[1.3] font-bold text-note-text">
            {t("howWeSourceThisPage")}
          </p>
          <p className="m-0 text-[13.5px] leading-[1.6] text-ink-soft">
            {t("everyStatementCitesTheApproved")}
          </p>
        </div>
        <div className="grid gap-4 min-[901px]:sticky min-[901px]:top-[calc(var(--head-now,0px)+66px)]">
          <nav
            aria-label={tp("milestonesOnThisPage")}
            className="overflow-auto border border-gold-border bg-white px-5 py-[18px] min-[901px]:max-h-[calc(100vh-var(--head-now,0px)-210px)]"
          >
            <Kicker className="mb-2.5 text-xs font-semibold tracking-[0.14em] text-gold-muted">
              {tp("onThisPage")}
            </Kicker>
            <ol className="m-0 grid list-none gap-0.5 border-l-2 border-rule-faint p-0">
              {story.timeline.map((s, i) => (
                <li key={anchor(i)}>
                  <a
                    href={`#${anchor(i)}`}
                    className="-ml-0.5 grid grid-cols-[auto_minmax(0,1fr)] items-baseline max-sm:grid-cols-1 gap-x-2.5 gap-y-0.5 border-l-2 border-transparent py-[7px] max-nav:py-[13px] pl-3 text-ink no-underline hover:border-kasavu hover:bg-cream-soft"
                  >
                    <span className="text-[11px] leading-[1.3] font-bold whitespace-nowrap text-gold-text max-sm:whitespace-normal">
                      <LocalText text={s.when} />
                    </span>
                    <span className="text-[13.5px] leading-[1.35] font-medium text-forest">
                      <LocalText text={s.title} />
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <Link
            href="/#journey"
            className="block bg-forest px-5 py-[18px] text-white no-underline hover:bg-action hover:text-white"
          >
            <span className="mb-2 block text-[11px] leading-none font-bold tracking-[0.14em] text-gold-light uppercase">
              {tp("continue")}
            </span>
            <span className="block font-display text-xl leading-[1.2] font-semibold">
              {stats.globalConferences.value === null ? (
                <NeedData onDark />
              ) : (
                tp("seeAllConferences", {
                  count: stats.globalConferences.value,
                  from: years.from,
                  to: years.to,
                })
              )}{" "}
              <span aria-hidden="true">→</span>
            </span>
          </Link>
        </div>
      </aside>
    </div>
  );
}
