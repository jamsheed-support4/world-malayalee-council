import { useTranslations } from "next-intl";
import { LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import type { FundingLine, Project, ProjectDetail as Detail, Theme } from "@/lib/schemas/index.ts";
import { PrecisionValue } from "../shared/Precision";
import { TokenText } from "../shared/Text";

const H2 = "m-0 mt-[26px] mb-2.5 font-display text-[26px] leading-[1.15] font-semibold text-forest";
const PARA = "m-0 mb-3 font-serif text-base leading-[1.65] text-body";
const PILL =
  "inline-flex flex-none items-center rounded-full px-2.5 py-1.5 text-[11px] leading-none font-bold whitespace-nowrap";

type ProjectDetailProps = {
  project: Project & { detail: Detail };
  theme: Theme;
  more: Array<{ slug: string; name: Project["name"] }>;
};

/** A project's detail page body: purpose, sections, outcomes and timeline, with the facts beside. */
export function ProjectDetail({ project, theme, more }: ProjectDetailProps) {
  const t = useTranslations("Impact");
  const tp = useTranslations("ImpactPage");
  const tc = useTranslations("Common");
  const d = project.detail;

  // Pledged, paid and delivered stay separate; a line without evidence is not shown.
  const funding = [
    { key: "pledged", label: tc("pledged"), line: project.pledged, bar: "border-t-gold-light" },
    { key: "paid", label: tp("paid"), line: project.paid, bar: "border-t-kasavu" },
    { key: "delivered", label: tp("delivered"), line: project.delivered, bar: "border-t-action" },
  ].filter((f): f is typeof f & { line: FundingLine } => f.line !== null);

  return (
    <>
      <div className="mb-[18px] flex flex-wrap items-center gap-2">
        <span className={cx(PILL, "border border-band-rule bg-note-bg text-note-text")}>
          {tp("wmcRecords")}
        </span>
        <span className={cx(PILL, "bg-status-active-bg text-moss")}>
          <LocalText text={d.status} />
        </span>
        <Link
          href={`/impact/themes/${theme.slug}`}
          className="tap text-[12.5px] leading-none font-semibold text-action no-underline hover:text-gold-text hover:underline"
        >
          <LocalText text={theme.name} />
        </Link>
      </div>
      <div className="grid grid-cols-1 items-start gap-7 min-[861px]:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
        <div className="min-w-0">
          <h2 className={H2.replace("mt-[26px]", "mt-0")}>{t("purpose")}</h2>
          {d.purpose.map((p) => (
            <p key={p.en} className={PARA}>
              <LocalText text={p} />
            </p>
          ))}
          {d.quote ? (
            <blockquote className="m-0 mt-1.5 mb-3.5 border-l-3 border-kasavu bg-white px-[18px] py-3.5 font-serif text-[16.5px] leading-[1.6] text-forest italic">
              <LocalText text={d.quote} />
              {d.quoteBy ? (
                <span className="mt-1.5 block font-sans text-[12.5px] leading-[1.4] font-semibold text-gold-muted not-italic">
                  <LocalText text={d.quoteBy} />
                </span>
              ) : null}
            </blockquote>
          ) : null}
          <p className="m-0 mb-1.5 text-xs leading-[1.45] font-medium text-gold-muted">
            {tc("source")} <LocalText text={d.source} />
          </p>

          {d.sections.map((s) => (
            <section key={s.title.en}>
              <h2 className={H2}>
                <LocalText text={s.title} />
              </h2>
              {s.intro ? (
                <p className={PARA}>
                  <LocalText text={s.intro} />
                </p>
              ) : null}
              {s.rows.length > 0 ? (
                <ul className="m-0 list-none p-0">
                  {s.rows.map((r, i) => (
                    <li
                      key={i}
                      className="flex flex-wrap justify-between gap-3.5 border-t border-rule-soft py-[9px] text-[14.5px] leading-normal text-ink"
                    >
                      <span className="min-w-0 flex-[1_1_300px]">
                        <LocalText text={r.text} />
                      </span>
                      {r.meta ? (
                        <span className="text-[12.5px] leading-[1.4] font-semibold text-gold-muted">
                          <TokenText text={r.meta} />
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          {funding.length > 0 ? (
            <>
              <h2 className={H2}>{tc("outcomes")}</h2>
              <div className="mb-2 grid grid-cols-1 gap-2.5 min-[561px]:grid-cols-3">
                {funding.map((f) => (
                  <div
                    key={f.key}
                    className={cx("border border-t-4 border-gold-border bg-white p-4", f.bar)}
                  >
                    <p className="m-0 mb-1 text-[11px] leading-none font-bold tracking-[0.12em] text-gold-muted uppercase">
                      {f.label}
                    </p>
                    <p className="m-0 mb-1.5 text-[13px] leading-[1.4] font-semibold text-muted">
                      <LocalText text={f.line.what} />
                    </p>
                    <p className="m-0 font-display text-xl leading-[1.2] font-semibold text-gold-pale italic">
                      <LocalText text={f.line.evidence} />
                    </p>
                  </div>
                ))}
              </div>
              <p className="m-0 mb-[26px] text-[12.5px] leading-normal text-desc">
                {t("figuresAppearOnlyWithA")}
              </p>
            </>
          ) : null}

          {d.timeline.length > 0 ? (
            <>
              <h2 className={H2}>{tp("timeline")}</h2>
              <ol className="m-0 mb-[26px] list-none border-l-2 border-gold-border p-0">
                {d.timeline.map((e, i) => (
                  <li key={i} className="relative pb-4 pl-5">
                    <span
                      aria-hidden="true"
                      className="absolute top-1 -left-[7px] size-3 rounded-full border-[2.5px] border-kasavu bg-cream"
                    />
                    <strong className="block text-[15px] leading-[1.3] font-semibold">
                      <LocalText text={e.text} />
                    </strong>
                    <span className="text-[13.5px] leading-[1.4] text-gold-pale italic">
                      {e.when ? <TokenText text={e.when} /> : <NeedData />}
                    </span>
                    {e.precision ? (
                      <span className="text-xs leading-none font-medium text-meta">
                        {" "}
                        {t("precision")} <PrecisionValue value={e.precision} />
                      </span>
                    ) : null}
                  </li>
                ))}
              </ol>
            </>
          ) : null}
        </div>

        <aside className="grid min-w-0 content-start gap-3.5">
          <section className="border border-t-4 border-gold-border border-t-kasavu bg-white p-5">
            <dl className="m-0 grid gap-3 text-[14.5px] leading-[1.45]">
              {d.facts.map((f) => (
                <div key={f.label.en}>
                  <dt className="text-[11px] leading-[1.3] font-bold tracking-[0.1em] text-gold-muted uppercase">
                    <LocalText text={f.label} />
                  </dt>
                  <dd className="m-0 mt-1 text-ink">
                    <LocalText text={f.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="bg-forest p-5 text-pale-gold">
            <h2 className="m-0 mb-2 font-display text-[22px] leading-[1.15] font-semibold text-white">
              {t("supportThisProject")}
            </h2>
            <p className="m-0 mb-3 text-[13.5px] leading-[1.55] text-sage">
              {t("sendAnEnquiryAndThe")}
            </p>
            <Link
              href="/get-involved/support-a-project"
              className="inline-block rounded-[5px] bg-kasavu px-4 py-3 text-sm max-nav:py-[15px] leading-none font-bold text-forest no-underline hover:bg-gold-light hover:text-forest hover:no-underline"
            >
              {t("supportThisProject")}
            </Link>
          </section>
          <nav
            aria-label={tp("otherProjects")}
            className="border border-gold-border bg-cream-soft px-[18px] py-4"
          >
            <p className="m-0 mb-2 text-[11px] leading-none font-bold tracking-[0.1em] text-gold-muted uppercase">
              {tp("moreProjects")}
            </p>
            <ul className="m-0 grid list-none gap-1.5 p-0">
              {more.map((m) => (
                <li key={m.slug}>
                  <Link
                    href={`/impact/${m.slug}`}
                    className="tap text-sm leading-[1.35] font-semibold text-action no-underline hover:text-gold-text hover:underline"
                  >
                    <LocalText text={m.name} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </>
  );
}
