import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { KasavuRule } from "../shared/PageHero";
import { Kicker } from "../shared/Text";
import { MlWord } from "@/components/ui/MlWord";

/** The reference's page width for these pages: 1240px, 32px gutters (18px on phones). */
const WRAP = "mx-auto w-full max-w-[1240px] px-8 max-[620px]:px-[18px]";

export type NetworkTab = "directory" | "region" | "province" | "find";

const TABS: Array<{ key: NetworkTab; href: string; label: string }> = [
  { key: "directory", href: "/global-network", label: "Nav.directory" },
  // The reference's default region page is America.
  { key: "region", href: "/global-network/america", label: "Shell.regions" },
  { key: "province", href: "/global-network/provinces", label: "Shell.provinces" },
  { key: "find", href: "/find", label: "GlobalNetwork.findAndSearch" },
];

type NetworkFrameProps = {
  tab: NetworkTab;
  title: ReactNode;
  lede: ReactNode;
  /** Region chips or a back link, between the page links and the title. */
  chips?: ReactNode;
  /** Small line above the page links (forum breadcrumb). */
  eyebrow?: ReactNode;
  /** Large faint Malayalam word behind the heading. */
  watermark?: string;
  /** false: no page links (Forums). */
  tabs?: boolean;
  children: ReactNode;
};

/** Dark hero of the Global Network and Forums pages, with the page links, and the page body. */
export function NetworkFrame({
  tab,
  title,
  lede,
  chips,
  eyebrow,
  watermark = "ആഗോള ശൃംഖല",
  tabs = true,
  children,
}: NetworkFrameProps) {
  const t = useTranslations();
  return (
    <div className="w-full max-w-full overflow-x-clip bg-cream [&_a:not([class])]:text-action [&_a:not([class]):hover]:text-gold-text [&_a:not([class]):hover]:underline">
      {/* Only the watermark layer clips, so the province picker can drop below the hero. */}
      <section className="relative z-[5] bg-forest text-pale-gold">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span
            lang="ml"
            className="absolute -top-2 -right-[2%] mlw-host font-ml text-[clamp(110px,14vw,170px)] leading-[0.85] font-bold whitespace-nowrap text-kasavu opacity-10 select-none"
          >
            <MlWord text={watermark} size={170} />
          </span>
        </div>
        <div className={`${WRAP} relative pt-[50px] pb-[38px]`}>
          <Kicker className="mb-3 text-xs font-semibold tracking-[0.2em] text-gold-light">
            {eyebrow ?? t("Common.globalNetwork")}
          </Kicker>
          {tabs ? (
            <nav
              aria-label={t("GlobalNetwork.globalNetworkPages")}
              className="mb-5 inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full border border-kasavu/45 bg-white p-1 shadow-[0_4px_14px_rgb(0_0_0/0.16)] [scrollbar-width:none]"
            >
              {TABS.map((item) => {
                const current = item.key === tab;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    className={cx(
                      "flex-none rounded-full px-4 py-2 text-[13.5px] leading-none font-semibold whitespace-nowrap no-underline max-nav:inline-flex max-nav:min-h-11 max-nav:items-center",
                      current
                        ? "bg-forest text-white shadow-[inset_0_-3px_0_var(--color-kasavu)] hover:text-white"
                        : "text-forest hover:bg-toggle-bg hover:text-forest",
                    )}
                  >
                    {t(item.label)}
                  </Link>
                );
              })}
            </nav>
          ) : null}
          {chips}
          <h1 className="m-0 mb-3 font-display text-[38px] leading-[1.03] font-semibold text-white tablet:text-[54px]">
            {title}
          </h1>
          <div className="m-0 max-w-[64ch] font-serif text-lg leading-[1.6] text-foot-mail">
            {lede}
          </div>
        </div>
        <KasavuRule />
      </section>
      <div className={`${WRAP} pt-[34px] pb-16`}>{children}</div>
    </div>
  );
}
