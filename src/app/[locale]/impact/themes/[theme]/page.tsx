import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LocalText } from "@/components/ui";
import { ImpactFrame, OutcomesNote, projectCards } from "@/components/sections/impact/ImpactParts";
import { ProjectList } from "@/components/sections/impact/ProjectList";
import { getProjects, getTheme, getThemes } from "@/lib/data";
import { pickText } from "@/lib/localized";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

type Props = PageProps<"/[locale]/impact/themes/[theme]">;

export async function generateStaticParams() {
  return (await getThemes()).map((t) => ({ theme: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const theme = await getTheme((await params).theme);
  if (!theme) notFound();
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return pageMetadata({
    locale,
    path: `/impact/themes/${theme.slug}`,
    title: t("impactThemeTitle", { theme: pickText(theme.name, locale) }),
    description: pickText(theme.description, locale),
    siteName: t("siteName"),
  });
}

export default async function Page({ params }: Props) {
  setRequestLocale(await pageLocale(params));
  const theme = await getTheme((await params).theme);
  if (!theme) notFound();
  const [themes, projects, t] = await Promise.all([
    getThemes(),
    getProjects({ theme: theme.slug }),
    getTranslations("ImpactPage"),
  ]);

  return (
    <ImpactFrame
      crumb={t("theme")}
      title={<LocalText text={theme.name} />}
      lede={<LocalText text={theme.description} />}
    >
      <OutcomesNote />
      <ClientMessages islands={["projectList"]}>
        <ProjectList projects={projectCards(projects, themes)} />
      </ClientMessages>
    </ImpactFrame>
  );
}
