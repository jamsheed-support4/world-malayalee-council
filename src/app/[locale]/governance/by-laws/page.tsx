import { setRequestLocale } from "next-intl/server";
import { ByLawsReader } from "@/components/sections/bylaws/ByLawsReader";
import { getByLaws, getByLawsPdf, getByLawsSummary, getGovernanceContent } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/governance/by-laws">) {
  return messageMetadata(params, "/governance/by-laws", "byLaws");
}

export default async function ByLawsPage({ params }: PageProps<"/[locale]/governance/by-laws">) {
  setRequestLocale(await pageLocale(params));
  const [bylaws, summary, pdf, { provisions }] = await Promise.all([
    getByLaws(),
    getByLawsSummary(),
    getByLawsPdf(),
    getGovernanceContent(),
  ]);

  return <ByLawsReader bylaws={bylaws} summary={summary} pdf={pdf} provisions={provisions} />;
}
