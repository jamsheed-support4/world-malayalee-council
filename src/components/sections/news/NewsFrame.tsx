import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { SectionFrame } from "../shared/SectionFrame";

type NewsFrameProps = {
  /** The tab this page belongs to (a news article belongs to WMC news). */
  tab: "news" | "press";
  /** "Press coverage" or "Article", after "News and media". */
  crumb?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  children: ReactNode;
};

/** Hero and the WMC news / Press coverage tabs. Each tab is its own page. */
export async function NewsFrame({ tab, crumb, title, lede, children }: NewsFrameProps) {
  const [tc, tn] = await Promise.all([getTranslations("Common"), getTranslations("Nav")]);
  return (
    <SectionFrame
      section={{ label: tc("newsAndMedia"), href: "/news" }}
      crumb={crumb}
      title={title}
      lede={lede}
      watermark="വാർത്ത"
      tabs={{
        label: tc("newsAndMedia"),
        current: tab,
        items: [
          { key: "news", href: "/news", label: tn("wmcNews") },
          { key: "press", href: "/news/press-coverage", label: tn("pressCoverage") },
        ],
      }}
    >
      {children}
    </SectionFrame>
  );
}
