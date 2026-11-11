import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { KasavuRule } from "./PageHero";
import { Kicker } from "./Text";

/** Page width of the Impact, Events and History pages: 1200px, 32px gutters (18px on phones). */
export const SECTION_WRAP = "mx-auto w-full max-w-[1200px] px-8 max-hero:px-[18px]";

export type SectionTab = { key: string; href: string; label: ReactNode };

type SectionFrameProps = {
  /** First part of the eyebrow, linking to the section's first page (plain text without `href`). */
  section: { label: ReactNode; href?: string };
  /** " · Theme", " · Event", …: the kind of page, after the section link. */
  crumb?: ReactNode;
  title: ReactNode;
  /** "p" when the page's own h1 is further down (the article reader). */
  titleAs?: "h1" | "p";
  lede?: ReactNode;
  /** Large faint Malayalam word behind the heading. */
  watermark?: string;
  /** Links between the section's pages; each opens its own page. */
  tabs?: { items: SectionTab[]; current: string | null; label: string };
  children: ReactNode;
};

/** Dark hero, optional tab bar and page body shared by the Impact, Events, History, News and Resources pages. */
export function SectionFrame({
  section,
  crumb,
  title,
  titleAs: Title = "h1",
  lede,
  watermark,
  tabs,
  children,
}: SectionFrameProps) {
  return (
    <div className="min-h-[60vh] w-full max-w-full overflow-x-clip bg-cream [&_a:not([class])]:text-action [&_a:not([class])]:no-underline [&_a:not([class]):hover]:text-gold-text [&_a:not([class]):hover]:underline">
      <section className="relative overflow-hidden bg-forest text-pale-gold">
        {watermark ? (
          <span
            aria-hidden="true"
            lang="ml"
            className="pointer-events-none absolute -top-2 -right-[2%] font-ml text-[clamp(110px,14vw,170px)] leading-[0.85] font-bold whitespace-nowrap text-kasavu opacity-10 select-none"
          >
            {watermark}
          </span>
        ) : null}
        <div className={`${SECTION_WRAP} relative pt-[50px] pb-[38px]`}>
          <Kicker className="mb-3 text-xs font-semibold tracking-[0.2em] text-gold-light">
            {section.href ? (
              <Link
                href={section.href}
                className="text-gold-light no-underline hover:text-gold-light hover:underline"
              >
                {section.label}
              </Link>
            ) : (
              section.label
            )}
            {crumb ? <> · {crumb}</> : null}
          </Kicker>
          <Title className="m-0 mb-3 font-display text-[38px] leading-[1.05] font-semibold text-white hero:text-[54px]">
            {title}
          </Title>
          {lede ? (
            <div className="m-0 max-w-[64ch] font-serif text-lg leading-[1.6] text-foot-mail">
              {lede}
            </div>
          ) : null}
        </div>
        <KasavuRule />
      </section>
      {tabs ? (
        <nav
          aria-label={tabs.label}
          className="sticky top-(--head-now,0px) z-20 border-b border-gold-border bg-cream/96 print:hidden"
        >
          <div
            className={`${SECTION_WRAP} flex gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
          >
            {tabs.items.map((tab) => {
              const active = tab.key === tabs.current;
              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "flex-none border-b-3 px-3 pt-4 pb-[13px] text-sm leading-none font-semibold whitespace-nowrap no-underline hover:text-action",
                    active ? "border-kasavu text-forest" : "border-transparent text-muted",
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}
      <div className={`${SECTION_WRAP} pt-8 pb-16`}>{children}</div>
    </div>
  );
}
