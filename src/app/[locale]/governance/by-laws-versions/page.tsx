import { setRequestLocale } from "next-intl/server";
import { ByLawsVersionsPage } from "@/components/sections/governance/RulesPages";
import { getByLawsPdf, getByLawsSummary } from "@/lib/data";
import { GovernanceFrame } from "@/components/sections/governance/GovernanceFrame";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/governance/by-laws-versions">) {
  return messageMetadata(params, "/governance/by-laws-versions", "govByLawsVersions");
}

export default async function Page({ params }: PageProps<"/[locale]/governance/by-laws-versions">) {
  setRequestLocale(await pageLocale(params));
  const [summary, pdf] = await Promise.all([getByLawsSummary(), getByLawsPdf()]);

  return (
    <GovernanceFrame page="bylaws">
      <ByLawsVersionsPage articles={summary.articles} pdf={pdf} />
    </GovernanceFrame>
  );
}
