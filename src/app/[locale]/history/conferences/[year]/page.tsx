import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LocalText } from "@/components/ui";
import { HistoryFrame } from "@/components/sections/history/HistoryFrame";
import { ConferenceDetail } from "@/components/sections/history/HistoryParts";
import { getConference, getConferences, getImage } from "@/lib/data";
import { pickText } from "@/lib/localized";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageLocale } from "@/lib/seo/page";

type Props = PageProps<"/[locale]/history/conferences/[year]">;

export async function generateStaticParams() {
  return (await getConferences()).map((c) => ({ year: String(c.year) }));
}

async function load(params: Props["params"]) {
  const year = Number((await params).year);
  const conference = Number.isInteger(year) ? await getConference(year) : null;
  if (!conference) notFound();
  return conference;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const c = await load(params);
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const place = pickText(c.place, locale);
  const line = [c.edition, ...c.details].map((p) => pickText(p, locale)).join(" · ");
  return pageMetadata({
    locale,
    path: `/history/conferences/${c.year}`,
    title: t("conferenceTitle", { place, year: c.year }),
    description: t("conferenceDescription", { line: `${line} · ${place} · ${c.year}` }),
    siteName: t("siteName"),
  });
}

export default async function Page({ params }: Props) {
  setRequestLocale(await pageLocale(params));
  const conference = await load(params);
  const [image, t] = await Promise.all([
    getImage(conference.image?.src),
    getTranslations("HistoryPage"),
  ]);

  return (
    <HistoryFrame
      tab="conferences"
      crumb={t("conference")}
      title={
        <>
          <LocalText text={conference.place} />, {conference.year}
        </>
      }
    >
      <ConferenceDetail item={{ conference, image }} />
    </HistoryFrame>
  );
}
