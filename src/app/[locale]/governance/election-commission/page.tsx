import { setRequestLocale } from "next-intl/server";
import { NecPage } from "@/components/sections/governance/CommitteePages";
import { getCurrentTerm, getElectionCommission, getGovernanceContent, getImage } from "@/lib/data";
import { GovernanceFrame } from "@/components/sections/governance/GovernanceFrame";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/governance/election-commission">) {
  return messageMetadata(params, "/governance/election-commission", "govNec");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/governance/election-commission">) {
  setRequestLocale(await pageLocale(params));
  const [{ necPrevious }, term, lists] = await Promise.all([
    getGovernanceContent(),
    getCurrentTerm(),
    getElectionCommission(),
  ]);
  const list = lists.find((l) => l.termId === term.id);
  if (!list) throw new Error(`No Election Commission for ${term.id}`);
  const members = await Promise.all(
    list.entries.map(async (e) => ({ ...e, image: await getImage(e.photo) })),
  );

  return (
    <GovernanceFrame page="nec">
      <NecPage members={members} previous={necPrevious} />
    </GovernanceFrame>
  );
}
