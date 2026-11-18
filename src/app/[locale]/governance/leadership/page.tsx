import { setRequestLocale } from "next-intl/server";
import { LeadershipPage } from "@/components/sections/governance/LeadershipPage";
import {
  getCurrentTerm,
  getImage,
  getLeadershipDirectory,
  getRegions,
  getRoleDuty,
  getSiteContact,
} from "@/lib/data";
import { GovernanceFrame } from "@/components/sections/governance/GovernanceFrame";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/governance/leadership">) {
  return messageMetadata(params, "/governance/leadership", "govLeadership");
}

export default async function Page({ params }: PageProps<"/[locale]/governance/leadership">) {
  setRequestLocale(await pageLocale(params));
  const [term, contact, regions] = await Promise.all([
    getCurrentTerm(),
    getSiteContact(),
    getRegions(),
  ]);
  const directory = await getLeadershipDirectory(term.id);
  const [images, duties] = await Promise.all([
    Promise.all(
      Object.values(directory.people).map(async (p) => [p.id, await getImage(p.photo)] as const),
    ).then(Object.fromEntries),
    Promise.all(
      directory.officeBearers
        .flatMap((c) => c.appointments)
        .map(async (a) => [a.roleId, await getRoleDuty(a.designation.en)] as const),
    ).then(Object.fromEntries),
  ]);

  return (
    <GovernanceFrame page="leaders">
      <LeadershipPage
        directory={directory}
        images={images}
        duties={duties}
        email={contact.emails.globalNrk}
        regionNames={Object.fromEntries(regions.map((r) => [r.slug, r.name]))}
      />
    </GovernanceFrame>
  );
}
