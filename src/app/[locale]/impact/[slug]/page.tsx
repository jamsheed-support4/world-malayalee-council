import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LocalText } from "@/components/ui";
import { ImpactFrame, OutcomesNote } from "@/components/sections/impact/ImpactParts";
import { ProjectDetail } from "@/components/sections/impact/ProjectDetail";
import { TokenText } from "@/components/sections/shared/Text";
import { getDetailProjects, getProject, getTheme } from "@/lib/data";
import { pickText } from "@/lib/localized";
import { pageMetadata } from "@/lib/seo/metadata";
import { describe } from "@/lib/seo/describe";
import { pageLocale } from "@/lib/seo/page";

type Props = PageProps<"/[locale]/impact/[slug]">;

export async function generateStaticParams() {
  return (await getDetailProjects()).map((p) => ({ slug: p.slug as string }));
}

async function load(params: Props["params"]) {
  const project = await getProject((await params).slug);
  if (!project?.detail) notFound();
  return { ...project, detail: project.detail };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const project = await load(params);
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return pageMetadata({
    locale,
    path: `/impact/${project.slug}`,
    title: t("projectTitle", { project: pickText(project.name, locale) }),
    description: describe(pickText(project.summary, locale)),
    siteName: t("siteName"),
  });
}

export default async function Page({ params }: Props) {
  setRequestLocale(await pageLocale(params));
  const project = await load(params);
  const [theme, all, t] = await Promise.all([
    getTheme(project.detail.primaryTheme),
    getDetailProjects(),
    getTranslations("ImpactPage"),
  ]);
  if (!theme) notFound();

  return (
    <ImpactFrame
      crumb={t("project")}
      title={<LocalText text={project.name} />}
      lede={<TokenText text={project.summary} />}
    >
      <OutcomesNote />
      <ProjectDetail
        project={project}
        theme={theme}
        more={all
          .filter((p) => p.id !== project.id)
          .map((p) => ({ slug: p.slug as string, name: p.name }))}
      />
    </ImpactFrame>
  );
}
