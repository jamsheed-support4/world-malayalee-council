import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { SectionFrame } from "../shared/SectionFrame";

export type HistoryTab = "milestones" | "conferences" | "anniversary";

type HistoryFrameProps = {
  tab: HistoryTab;
  crumb?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  children: ReactNode;
};

/** Hero and the Milestones / Global Conferences / Anniversary Archives tabs. */
export async function HistoryFrame({ tab, crumb, title, lede, children }: HistoryFrameProps) {
  const [t, th, tc] = await Promise.all([
    getTranslations("HistoryPage"),
    getTranslations("History"),
    getTranslations("Common"),
  ]);
  return (
    <SectionFrame
      section={{ label: tc("historyAndArchive"), href: "/history" }}
      crumb={crumb}
      title={title}
      lede={lede}
      watermark="ചരിത്രം"
      tabs={{
        label: th("historyPages"),
        current: tab,
        items: [
          { key: "milestones", href: "/history", label: t("milestones") },
          { key: "conferences", href: "/history/conferences", label: tc("globalConferences") },
          {
            key: "anniversary",
            href: "/history/anniversary-archives",
            label: th("anniversaryArchives"),
          },
        ],
      }}
    >
      {children}
    </SectionFrame>
  );
}
