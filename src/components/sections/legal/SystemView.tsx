import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { KasavuRule } from "@/components/sections/shared/PageHero";
import { TokenText } from "@/components/sections/shared/Text";
import { Link } from "@/i18n/navigation";
import { isFallback, pickText } from "@/lib/localized";
import type { LocalizedText, SystemPage } from "@/lib/schemas/index.ts";
import { SystemSearchForm } from "./SystemSearchForm";
import { MlWord } from "@/components/ui/MlWord";

export type PopularPage = { label: LocalizedText; path: string };

type SystemViewProps = {
  page: SystemPage;
  popular: PopularPage[];
  /** Heading when the page has none of its own ("No results for …"). */
  title?: ReactNode;
  /** Bottom line when built on the page (the 500 time and reference). */
  foot?: ReactNode;
  /** Extra button before "Go to the home page" (500: Try again). */
  action?: ReactNode;
  /** Search term to show in the box (no results). */
  query?: string;
  /**
   * Inside another page (search with no results): no background, watermark, rule or
   * search box of its own, and the heading is an h2 under the page's h1.
   */
  embedded?: boolean;
};

/**
 * A system page from reference/WMC Legal.dc.html (#lg-404, #lg-500, #lg-maintenance,
 * #lg-noresults): big number, heading, search box, actions, tips and popular pages.
 * No server-only APIs, so the 500 error boundary can use it too.
 */
export function SystemView({
  page,
  popular,
  title,
  foot,
  action,
  query,
  embedded = false,
}: SystemViewProps) {
  const Heading = embedded ? "h2" : "h1";
  const t = useTranslations("LegalPage");
  const locale = useLocale();
  const lang = (v: LocalizedText) => (isFallback(v, locale) ? "en" : undefined);
  const Sub = Heading === "h1" ? "h2" : "h3";

  const body = (
    <>
      {page.big ? (
        <p
          aria-hidden="true"
          className="m-0 mb-1 font-display text-[160px] leading-[0.9] font-bold tracking-[-0.02em] text-kasavu max-nav:text-[110px]"
        >
          {page.big}
        </p>
      ) : null}
      <p
        lang={lang(page.kicker)}
        className="m-0 mb-2.5 text-xs leading-none font-bold tracking-[0.18em] text-gold-muted uppercase"
      >
        {pickText(page.kicker, locale)}
      </p>
      <Heading className="mx-auto mt-0 mb-3.5 max-w-[22ch] font-display text-[50px] leading-[1.08] font-semibold text-balance text-forest max-nav:text-[38px]">
        {title ??
          (page.title ? <span lang={lang(page.title)}>{pickText(page.title, locale)}</span> : null)}
      </Heading>
      <p
        lang={lang(page.body)}
        className="mx-auto mt-0 mb-[26px] max-w-[58ch] font-serif text-lg leading-[1.65] text-body"
      >
        {pickText(page.body, locale)}
      </p>

      {embedded ? null : (
        <SystemSearchForm
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          button={t("search")}
          initial={query ?? ""}
        />
      )}

      <div className="mb-[34px] flex flex-wrap justify-center gap-3">
        {action}
        <Link
          href="/"
          className="rounded-[5px] bg-action px-[22px] py-3.5 text-[15px] max-nav:py-[14.5px] leading-none font-semibold text-white no-underline hover:bg-forest hover:text-white hover:no-underline"
        >
          {t("home")}
        </Link>
        <Link
          href="/contact"
          className="rounded-[5px] border border-watermark bg-white px-[22px] py-[13px] text-[15px] max-nav:py-[13.5px] leading-none font-semibold text-forest no-underline hover:bg-note-bg hover:text-forest hover:no-underline"
        >
          {t("contact")}
        </Link>
      </div>

      <div className="mx-auto grid max-w-[760px] grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-[18px] border-t border-gold-border pt-[22px] text-left">
        <div>
          <Sub
            lang={lang(page.tipsTitle)}
            className="m-0 mb-2 font-display text-xl leading-[1.2] font-semibold text-forest"
          >
            {pickText(page.tipsTitle, locale)}
          </Sub>
          <ul className="m-0 list-disc pl-[18px] text-[14.5px] leading-[1.7] text-body [&_a]:tap">
            {page.tips.map((tip) => (
              <li key={tip.en} lang={lang(tip)}>
                <TokenText text={tip} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Sub className="m-0 mb-2 font-display text-xl leading-[1.2] font-semibold text-forest">
            {t("popular")}
          </Sub>
          <ul className="m-0 grid list-none gap-1.5 p-0 text-[14.5px] leading-[1.4] font-semibold max-nav:gap-0">
            {popular.map((p) => (
              <li key={p.path}>
                <Link href={p.path} lang={lang(p.label)} className="block max-nav:py-3">
                  {pickText(p.label, locale)} →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {foot ??
        (page.foot ? (
          <p lang={lang(page.foot)} className={FOOT}>
            {pickText(page.foot, locale)}
          </p>
        ) : null)}
    </>
  );

  if (embedded) return <div className="pt-4 pb-2 text-center">{body}</div>;

  return (
    <section className="relative overflow-hidden bg-cream">
      <span
        aria-hidden="true"
        lang="ml"
        className="pointer-events-none absolute -bottom-10 -left-[3%] mlw-host font-ml text-[clamp(120px,16vw,220px)] leading-[0.8] font-bold whitespace-nowrap text-watermark opacity-6 select-none"
      >
        <MlWord text={page.watermark} size={220} />
      </span>
      <div className="relative mx-auto w-full max-w-[1200px] px-8 pt-16 pb-[70px] text-center max-nav:px-[18px]">
        {body}
      </div>
      <KasavuRule middle="bg-cream" />
    </section>
  );
}

export const FOOT = "m-0 mt-[26px] text-[12.5px] leading-normal font-medium text-meta";
