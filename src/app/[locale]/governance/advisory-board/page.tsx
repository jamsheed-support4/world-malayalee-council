import { setRequestLocale } from "next-intl/server";
import { AdvisoryPage } from "@/components/sections/governance/CommitteePages";
import { getAdvisoryBoard, getCurrentTerm, getImage, getTerms } from "@/lib/data";
import { GovernanceFrame } from "@/components/sections/governance/GovernanceFrame";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/governance/advisory-board">) {
  return messageMetadata(params, "/governance/advisory-board", "govAdvisory");
}

export default async function Page({ params }: PageProps<"/[locale]/governance/advisory-board">) {
  setRequestLocale(await pageLocale(params));
  const [lists, current, terms] = await Promise.all([
    getAdvisoryBoard(),
    getCurrentTerm(),
    getTerms(),
  ]);
  const chair = lists.find((l) => l.termId === current.id)?.entries[0];
  if (!chair) throw new Error(`No Advisory Board chair for ${current.id}`);
  const before = lists.find((l) => l.termId !== null && l.termId !== current.id);
  const previousRole = before?.entries[0];
  const previousTerm = terms.find((t) => t.id === before?.termId);
  const former = lists.find((l) => l.termId === null)?.entries[0] ?? null;

  return (
    <GovernanceFrame page="advisory">
      <AdvisoryPage
        chair={{ ...chair, image: await getImage(chair.photo) }}
        previous={
          previousRole && previousTerm ? { term: previousTerm.label, role: previousRole } : null
        }
        former={former}
      />
    </GovernanceFrame>
  );
}
