import { setRequestLocale } from "next-intl/server";
import { PastPage } from "@/components/sections/governance/CommitteePages";
import { getGovernanceContent, getPastLeadership } from "@/lib/data";
import { GovernanceFrame } from "@/components/sections/governance/GovernanceFrame";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/governance/past-leadership">) {
  return messageMetadata(params, "/governance/past-leadership", "govPast");
}

export default async function Page({ params }: PageProps<"/[locale]/governance/past-leadership">) {
  setRequestLocale(await pageLocale(params));
  const [{ pastTerms }, lists] = await Promise.all([getGovernanceContent(), getPastLeadership()]);

  return (
    <GovernanceFrame page="past">
      <PastPage lists={lists} terms={pastTerms} />
    </GovernanceFrame>
  );
}
