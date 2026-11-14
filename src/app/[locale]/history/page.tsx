import { getTranslations, setRequestLocale } from "next-intl/server";
import { HistoryFrame } from "@/components/sections/history/HistoryFrame";
import { UndatedBox } from "@/components/sections/history/HistoryParts";
import { MilestoneTimeline } from "@/components/sections/history/MilestoneTimeline";
import { getMilestoneCategories, getMilestones, getUndatedMilestones } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

export function generateMetadata({ params }: PageProps<"/[locale]/history">) {
  return messageMetadata(params, "/history", "history");
}

export default async function Page({ params }: PageProps<"/[locale]/history">) {
  setRequestLocale(await pageLocale(params));
  const [categories, milestones, undated, tn, th] = await Promise.all([
    getMilestoneCategories(),
    getMilestones(),
    getUndatedMilestones(),
    getTranslations("Nav"),
    getTranslations("History"),
  ]);

  return (
    <HistoryFrame
      tab="milestones"
      title={tn("milestonesSince1995")}
      lede={th("meaningfulFirstsLaunchesAchievementsAnd")}
    >
      <ClientMessages islands={["milestoneTimeline"]}>
        <MilestoneTimeline
          categories={categories}
          milestones={milestones.map(({ id, date, precision, category, title, text, source }) => ({
            id,
            date,
            precision,
            category,
            title,
            text,
            source,
          }))}
        />
      </ClientMessages>
      <UndatedBox items={undated} categories={new Map(categories.map((c) => [c.slug, c.name]))} />
    </HistoryFrame>
  );
}
