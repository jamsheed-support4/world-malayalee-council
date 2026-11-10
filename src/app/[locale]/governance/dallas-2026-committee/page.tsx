import { setRequestLocale } from "next-intl/server";
import { DallasPage } from "@/components/sections/governance/CommitteePages";
import { getDallasCommittee, getGovernanceContent } from "@/lib/data";
import { GovernanceFrame } from "@/components/sections/governance/GovernanceFrame";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/governance/dallas-2026-committee">) {
  return messageMetadata(params, "/governance/dallas-2026-committee", "govDallas");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/governance/dallas-2026-committee">) {
  setRequestLocale(await pageLocale(params));
  const [{ dallas }, [list]] = await Promise.all([getGovernanceContent(), getDallasCommittee()]);
  if (!list) throw new Error("No Dallas 2026 committee");

  return (
    <GovernanceFrame page="dallas">
      <DallasPage list={list} dallas={dallas} />
    </GovernanceFrame>
  );
}
