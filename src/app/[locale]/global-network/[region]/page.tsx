import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { NetworkFrame } from "@/components/sections/network/NetworkFrame";
import { RegionChips } from "@/components/sections/network/RegionChips";
import { RegionPage } from "@/components/sections/network/RegionPage";
import {
  getCurrentTerm,
  getKeralaCouncil,
  getProvinces,
  getRegion,
  getRegionCommittee,
  getRegions,
  getSiteContact,
  getStat,
  committeeCards,
} from "@/lib/data";
import { isFallback, pickText } from "@/lib/localized";
import type { Region } from "@/lib/schemas/index.ts";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageLocale } from "@/lib/seo/page";

type Props = PageProps<"/[locale]/global-network/[region]">;

export async function generateStaticParams() {
  return (await getRegions()).map((r) => ({ region: r.slug }));
}

async function regionTitle(region: Region, locale: string): Promise<string> {
  if (region.title) return pickText(region.title, locale);
  const t = await getTranslations({ locale, namespace: "NetworkPage" });
  return t("regionalCouncil", { region: pickText(region.name, locale) });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const region = await getRegion((await params).region);
  if (!region) notFound();
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const title = await regionTitle(region, locale);
  return pageMetadata({
    locale,
    path: `/global-network/${region.slug}`,
    title,
    description: t("regionDescription", {
      region: title,
      territory: pickText(region.territoryShort ?? region.territory, locale),
    }),
    siteName: t("siteName"),
  });
}

export default async function Page({ params }: Props) {
  const locale = await pageLocale(params);
  setRequestLocale(locale);
  const region = await getRegion((await params).region);
  if (!region) notFound();

  const term = await getCurrentTerm();
  const [regions, provinces, current, former, kerala, contact, units, title] = await Promise.all([
    getRegions(),
    getProvinces({ regionSlug: region.slug }),
    getRegionCommittee(region.slug, term.id),
    getRegionCommittee(region.slug, "2024-26"),
    region.slug === "india" ? getKeralaCouncil(term.id) : Promise.resolve([]),
    getSiteContact(),
    getStat("unitsInKerala"),
    regionTitle(region, locale),
  ]);
  const main = current.find((l) => l.id === `region-${region.slug}-${term.id}`);
  const keralaList = kerala[0];
  const territoryText = region.territoryShort ?? region.territory;
  const territory = pickText(territoryText, locale);

  return (
    <NetworkFrame
      tab="region"
      title={title}
      lede={
        <p className="m-0" lang={isFallback(territoryText, locale) ? "en" : undefined}>
          {territory.endsWith(".") ? territory : `${territory}.`}
        </p>
      }
      chips={<RegionChips regions={regions} current={region.slug} />}
    >
      <RegionPage
        region={region}
        title={title}
        provinces={provinces}
        committee={main ? await committeeCards(main) : null}
        otherLists={current.filter((l) => l !== main)}
        kerala={keralaList ? await committeeCards(keralaList) : null}
        former={former}
        term={term.label}
        inactive={region.inactiveTerms.includes(term.id)}
        helpdesk={contact.emails.helpdesk}
        unitsInKerala={units.value}
      />
    </NetworkFrame>
  );
}
