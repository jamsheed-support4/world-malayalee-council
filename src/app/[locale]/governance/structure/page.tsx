import { setRequestLocale } from "next-intl/server";
import { StructurePage } from "@/components/sections/governance/StructurePage";
import { getGovernanceContent, getRegions } from "@/lib/data";
import { GovernanceFrame } from "@/components/sections/governance/GovernanceFrame";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/governance/structure">) {
  return messageMetadata(params, "/governance/structure", "govStructure");
}

export default async function Page({ params }: PageProps<"/[locale]/governance/structure">) {
  setRequestLocale(await pageLocale(params));
  const [{ chart }, regions] = await Promise.all([getGovernanceContent(), getRegions()]);
  const ordered = chart.regionSlugs.map((slug) => {
    const region = regions.find((r) => r.slug === slug);
    if (!region) throw new Error(`No region ${slug}`);
    return region;
  });

  return (
    <GovernanceFrame page="chart">
      <StructurePage chart={chart} regions={ordered} />
    </GovernanceFrame>
  );
}
