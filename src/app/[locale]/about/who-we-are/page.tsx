import { setRequestLocale } from "next-intl/server";
import { AboutFrame } from "@/components/sections/about/AboutFrame";
import { IdentityPage } from "@/components/sections/about/IdentityPage";
import { getAboutContent } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/about/who-we-are">) {
  return messageMetadata(params, "/about/who-we-are", "aboutIdentity");
}

export default async function Page({ params }: PageProps<"/[locale]/about/who-we-are">) {
  setRequestLocale(await pageLocale(params));
  const about = await getAboutContent();

  return (
    <AboutFrame page="identity">
      <IdentityPage pillars={about.pillars} tiers={about.tiers} rules={about.rules} />
    </AboutFrame>
  );
}
