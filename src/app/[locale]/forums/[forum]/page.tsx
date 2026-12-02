import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { ForumPage } from "@/components/sections/forums/ForumPage";
import { NetworkFrame } from "@/components/sections/network/NetworkFrame";
import {
  getForum,
  getForumLeadership,
  getForumMembers,
  getForums,
  getImage,
  getPerson,
  getProvince,
  getSiteContact,
  getTerms,
  type RoleList,
} from "@/lib/data";
import { pickText } from "@/lib/localized";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageLocale } from "@/lib/seo/page";

type Props = PageProps<"/[locale]/forums/[forum]">;

export async function generateStaticParams() {
  return (await getForums()).map((f) => ({ forum: f.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const forum = await getForum((await params).forum);
  if (!forum) notFound();
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return pageMetadata({
    locale,
    path: `/forums/${forum.slug}`,
    title: pickText(forum.name, locale),
    description: pickText(forum.purpose, locale),
    siteName: t("siteName"),
  });
}

export default async function Page({ params }: Props) {
  setRequestLocale(await pageLocale(params));
  const forum = await getForum((await params).forum);
  if (!forum) notFound();

  const [lists, members, contact, th, terms] = await Promise.all([
    getForumLeadership(forum.slug),
    getForumMembers(forum.slug),
    getSiteContact(),
    getTranslations("Home"),
    getTerms(),
  ]);
  // The forum's own lists, by term; the other lists belong to its regional wings.
  const leadership = lists.filter((l) => l.entries.every((e) => e.bodyId === forum.bodyId));
  const wings: Record<string, RoleList[]> = {};
  for (const list of lists) {
    if (leadership.includes(list)) continue;
    const body = list.entries[0]?.bodyId;
    if (body) (wings[body] ??= []).push(list);
  }
  // A wing's lists, latest term first (2026–28, then 2024–26); lists without a term last.
  const start = (l: RoleList) => terms.find((t) => t.id === l.termId)?.start ?? 0;
  for (const w of Object.values(wings)) w.sort((a, b) => start(b) - start(a));

  const provinces = Object.fromEntries(
    await Promise.all(
      (forum.provincial ?? []).map(async (p) => {
        const province = await getProvince(p.provinceSlug);
        if (!province) throw new Error(`Forum ${forum.slug}: unknown province ${p.provinceSlug}`);
        return [
          p.provinceSlug,
          {
            name: province.name,
            href: `/global-network/${province.regionSlug}/${province.slug}`,
          },
        ] as const;
      }),
    ),
  );

  const person = forum.card.presidentId ? await getPerson(forum.card.presidentId) : null;

  return (
    <NetworkFrame
      tab="directory"
      tabs={false}
      watermark="ഫോറങ്ങൾ"
      eyebrow={
        <>
          <Link href="/forums" className="text-gold-light hover:text-white">
            {th("navForums")}
          </Link>{" "}
          · <LocalText text={forum.name} />
        </>
      }
      title={<LocalText text={forum.name} />}
      lede={
        <p className="m-0">
          <LocalText text={forum.purpose} />
        </p>
      }
    >
      <ForumPage
        forum={forum}
        leadership={leadership}
        wings={wings}
        terms={terms}
        provinces={provinces}
        president={{ name: person?.name ?? null, image: await getImage(person?.photo) }}
        members={members}
        helpdesk={contact.emails.helpdesk}
      />
    </NetworkFrame>
  );
}
