import { setRequestLocale } from "next-intl/server";
import { LeadershipPage } from "@/components/sections/governance/LeadershipPage";
import { getCurrentTerm, getImage, getLeadership, getRoleDuty, getSiteContact } from "@/lib/data";
import { GovernanceFrame } from "@/components/sections/governance/GovernanceFrame";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/governance/leadership">) {
  return messageMetadata(params, "/governance/leadership", "govLeadership");
}

export default async function Page({ params }: PageProps<"/[locale]/governance/leadership">) {
  setRequestLocale(await pageLocale(params));
  const [term, contact] = await Promise.all([getCurrentTerm(), getSiteContact()]);
  const groups = await Promise.all(
    (await getLeadership(term.id)).map(async (group) => ({
      ...group,
      entries: await Promise.all(
        group.entries.map(async (e) => ({
          ...e,
          image: await getImage(e.photo),
          duty: await getRoleDuty(e.position.en),
        })),
      ),
    })),
  );

  return (
    <GovernanceFrame page="leaders">
      <LeadershipPage groups={groups} term={term.label} email={contact.emails.globalNrk} />
    </GovernanceFrame>
  );
}
