import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LocalText } from "@/components/ui";
import { HistoryFrame } from "@/components/sections/history/HistoryFrame";
import { MilestoneDetail } from "@/components/sections/history/HistoryParts";
import { getImage, getMilestone, getMilestoneCategories, getMilestones } from "@/lib/data";
import { pickText } from "@/lib/localized";
import { describe } from "@/lib/seo/describe";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageLocale } from "@/lib/seo/page";

type Props = PageProps<"/[locale]/history/milestones/[id]">;

export async function generateStaticParams() {
  return (await getMilestones()).map((m) => ({ id: m.id }));
}

async function load(params: Props["params"]) {
  const milestone = await getMilestone((await params).id);
  if (!milestone) notFound();
  return milestone;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const milestone = await load(params);
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return pageMetadata({
    locale,
    path: `/history/milestones/${milestone.id}`,
    title: t("milestoneTitle", { milestone: pickText(milestone.title, locale) }),
    description: describe(
      `${pickText(milestone.date, locale)}: ${pickText(milestone.text, locale)}`,
    ),
    siteName: t("siteName"),
  });
}

export default async function Page({ params }: Props) {
  setRequestLocale(await pageLocale(params));
  const milestone = await load(params);
  const [categories, image, t] = await Promise.all([
    getMilestoneCategories(),
    getImage(milestone.photo?.src),
    getTranslations("HistoryPage"),
  ]);
  const category = categories.find((c) => c.slug === milestone.category)?.name ?? null;

  return (
    <HistoryFrame
      tab="milestones"
      crumb={t("milestone")}
      title={<LocalText text={milestone.title} />}
    >
      <MilestoneDetail milestone={milestone} category={category} image={image} />
    </HistoryFrame>
  );
}
