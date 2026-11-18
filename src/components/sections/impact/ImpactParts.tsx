import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { Project, Theme } from "@/lib/schemas/index.ts";
import { SectionFrame } from "../shared/SectionFrame";
import type { ProjectCard } from "./ProjectList";

/** Hero and body of the Impact pages (no tab bar in the reference). */
export function ImpactFrame({
  crumb,
  title,
  lede,
  children,
}: {
  crumb?: ReactNode;
  title: ReactNode;
  lede: ReactNode;
  children: ReactNode;
}) {
  const t = useTranslations("Home");
  return (
    <SectionFrame
      section={{ label: t("impactKicker"), href: "/impact" }}
      crumb={crumb}
      title={title}
      lede={lede}
      watermark="കരുണ"
    >
      {children}
    </SectionFrame>
  );
}

/** "How we report outcomes": the rules for every figure on these pages. */
export function OutcomesNote() {
  const t = useTranslations("Impact");
  const tp = useTranslations("ImpactPage");
  return (
    <details className="mb-[26px] border border-notice-line bg-note-bg px-4 py-3">
      <summary className="cursor-pointer text-sm leading-[1.4] font-bold max-nav:py-3 text-notice-text">
        {t("howWeReportOutcomes")}
      </summary>
      <ul className="m-0 mt-2.5 list-disc pl-[18px] text-sm leading-[1.7] text-ink-soft">
        <li>{tp.rich("separately", { b: (chunks) => <strong>{chunks}</strong> })}</li>
        <li>{tp("onlyOutcomesBacked")}</li>
        <li>{t("eachProjectHasOneRecord")}</li>
      </ul>
    </details>
  );
}

/** The eight theme cards at the top of /impact. */
export function ThemeGrid({ themes }: { themes: Array<Theme & { count: number }> }) {
  const t = useTranslations("Impact");
  const tp = useTranslations("ImpactPage");
  return (
    <ul className="m-0 mb-10 grid list-none grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-3.5 p-0">
      {themes.map((theme) => (
        <li key={theme.slug}>
          <Link
            href={`/impact/themes/${theme.slug}`}
            className="flex h-full flex-col border border-t-4 border-gold-border border-t-kasavu bg-white p-5 no-underline hover:bg-cream hover:no-underline"
          >
            <span className="flex items-baseline justify-between gap-2.5">
              <strong className="font-display text-[23px] leading-[1.15] font-semibold text-forest">
                <LocalText text={theme.name} />
              </strong>
              <span className="text-[13px] leading-none font-bold whitespace-nowrap text-gold-text">
                {tp("projectCount", { count: theme.count })}
              </span>
            </span>
            <span className="mt-2 mb-3 block text-[14.5px] leading-[1.55] text-body">
              <LocalText text={theme.description} />
            </span>
            <span className="mt-auto text-[13px] leading-none font-semibold text-action">
              {t("viewProjects")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Card data for the project list: theme names resolved, link to the detail or theme page. */
export function projectCards(projects: Project[], themes: Theme[]): ProjectCard[] {
  const names = new Map(themes.map((t) => [t.slug, t.name]));
  return projects.map((p) => ({
    id: p.id,
    // The reference links a card without a detail page to its first theme.
    href: p.slug ? `/impact/${p.slug}` : `/impact/themes/${p.themes[0]}`,
    name: p.name,
    status: p.status,
    statusKey: p.statusKey,
    summary: p.summary,
    source: p.source,
    themes: p.themes.flatMap((slug) => names.get(slug) ?? []),
    region: p.region,
  }));
}
