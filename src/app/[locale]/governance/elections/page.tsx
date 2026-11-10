import { setRequestLocale } from "next-intl/server";
import { ElectionsPage } from "@/components/sections/governance/RulesPages";
import { getGovernanceContent } from "@/lib/data";
import { GovernanceFrame } from "@/components/sections/governance/GovernanceFrame";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/governance/elections">) {
  return messageMetadata(params, "/governance/elections", "govElections");
}

export default async function Page({ params }: PageProps<"/[locale]/governance/elections">) {
  setRequestLocale(await pageLocale(params));
  const { steps, electionRules } = await getGovernanceContent();

  return (
    <GovernanceFrame page="elections">
      <ElectionsPage steps={steps} electionRules={electionRules} />
    </GovernanceFrame>
  );
}
