import { getTranslations, setRequestLocale } from "next-intl/server";
import { ForumsIndex } from "@/components/sections/forums/ForumsIndex";
import { NetworkFrame } from "@/components/sections/network/NetworkFrame";
import { getAffiliates, getForumLeadership, getForums, getImage, getPerson } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/forums">) {
  return messageMetadata(params, "/forums", "forums");
}

export default async function Page({ params }: PageProps<"/[locale]/forums">) {
  setRequestLocale(await pageLocale(params));
  const [forums, affiliates, th, tf] = await Promise.all([
    getForums(),
    getAffiliates(),
    getTranslations("Home"),
    getTranslations("Forums"),
  ]);
  const cards = await Promise.all(
    forums.map(async (forum) => {
      const person = forum.card.presidentId ? await getPerson(forum.card.presidentId) : null;
      // The term of the forum's own list that names the president.
      const lists = await getForumLeadership(forum.slug);
      const own = lists.find((l) =>
        l.entries.some((e) => e.bodyId === forum.bodyId && e.personId === person?.id),
      );
      return {
        forum,
        president: person?.name ?? null,
        image: await getImage(person?.photo),
        term: own?.title.en ?? null,
      };
    }),
  );

  return (
    <NetworkFrame
      tab="directory"
      tabs={false}
      eyebrow={th("navForums")}
      watermark="ഫോറങ്ങൾ"
      title={th("navForums")}
      lede={<p className="m-0">{tf("whereMembersComeTogetherAround")}</p>}
    >
      <ForumsIndex cards={cards} affiliates={affiliates} />
    </NetworkFrame>
  );
}
