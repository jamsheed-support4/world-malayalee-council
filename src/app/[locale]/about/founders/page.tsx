import { setRequestLocale } from "next-intl/server";
import { AboutFrame } from "@/components/sections/about/AboutFrame";
import { FoundersPage } from "@/components/sections/about/FoundersPage";
import { getAboutContent } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/about/founders">) {
  return messageMetadata(params, "/about/founders", "aboutFounders");
}

export default async function Page({ params }: PageProps<"/[locale]/about/founders">) {
  setRequestLocale(await pageLocale(params));
  const about = await getAboutContent();

  return (
    <AboutFrame page="founders">
      <FoundersPage founders={about.founders} foundingBodies={about.foundingBodies} />
    </AboutFrame>
  );
}
