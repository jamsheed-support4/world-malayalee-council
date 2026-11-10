import { setRequestLocale } from "next-intl/server";
import { AboutFrame } from "@/components/sections/about/AboutFrame";
import { ObjectivesPage } from "@/components/sections/about/ObjectivesPage";
import { getAboutContent } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/about/objectives-and-values">) {
  return messageMetadata(params, "/about/objectives-and-values", "aboutObjectives");
}

export default async function Page({ params }: PageProps<"/[locale]/about/objectives-and-values">) {
  setRequestLocale(await pageLocale(params));
  const about = await getAboutContent();

  return (
    <AboutFrame page="objectives">
      <ObjectivesPage objectives={about.objectives} values={about.values} vision={about.vision} />
    </AboutFrame>
  );
}
