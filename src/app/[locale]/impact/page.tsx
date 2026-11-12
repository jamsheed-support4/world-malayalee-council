import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ImpactFrame,
  OutcomesNote,
  projectCards,
  ThemeGrid,
} from "@/components/sections/impact/ImpactParts";
import { ProjectList } from "@/components/sections/impact/ProjectList";
import { getProjectCount, getProjects, getThemes } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

export function generateMetadata({ params }: PageProps<"/[locale]/impact">) {
  return messageMetadata(params, "/impact", "impact");
}

export default async function Page({ params }: PageProps<"/[locale]/impact">) {
  setRequestLocale(await pageLocale(params));
  const [themes, projects, t, th] = await Promise.all([
    getThemes(),
    getProjects(),
    getTranslations("Impact"),
    getTranslations("Home"),
  ]);
  const counted = await Promise.all(
    themes.map(async (theme) => ({
      ...theme,
      count: await getProjectCount({ theme: theme.slug }),
    })),
  );

  return (
    <ImpactFrame title={th("impactKicker")} lede={t("projectsOfTheCouncilAcross")}>
      <OutcomesNote />
      <ThemeGrid themes={counted} />
      <h2 className="m-0 mb-3 font-display text-[30px] leading-[1.1] font-semibold text-forest">
        {t("allProjects")}{" "}
        <span className="font-sans text-[13px] leading-none font-semibold text-gold-pale">
          {projects.length}
        </span>
      </h2>
      <ClientMessages islands={["projectList"]}>
        <ProjectList projects={projectCards(projects, themes)} />
      </ClientMessages>
    </ImpactFrame>
  );
}
