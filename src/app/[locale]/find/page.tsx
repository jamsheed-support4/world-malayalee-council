import { getTranslations, setRequestLocale } from "next-intl/server";
import { CommunityFinder } from "@/components/sections/network/CommunityFinder";
import { NetworkFrame } from "@/components/sections/network/NetworkFrame";
import { getProvinces, getRegions, getSiteContact } from "@/lib/data";
import { norm } from "@/lib/finder";
import { messageMetadata, pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

export function generateMetadata({ params }: PageProps<"/[locale]/find">) {
  return messageMetadata(params, "/find", "find");
}

export default async function Page({ params }: PageProps<"/[locale]/find">) {
  setRequestLocale(await pageLocale(params));
  const [regions, provinces, contact, tn, tg] = await Promise.all([
    getRegions(),
    getProvinces(),
    getSiteContact(),
    getTranslations("Nav"),
    getTranslations("GlobalNetwork"),
  ]);
  const regionOf = new Map(regions.map((r) => [r.slug, r]));

  return (
    <NetworkFrame
      tab="find"
      title={tn("findYourCommunity")}
      lede={<p className="m-0">{tg("findTheProvinceNearestTo")}</p>}
    >
      <ClientMessages islands={["communityFinder"]}>
        <CommunityFinder
          provinces={provinces.map((p) => ({
            slug: p.slug,
            regionSlug: p.regionSlug,
            name: p.name,
            short: p.short,
            country: p.country,
            status: p.status,
            region: regionOf.get(p.regionSlug)!.name,
            terms: [p.short.en, p.country.en, ...p.aliases].map(norm),
          }))}
          regions={regions.map((r) => ({
            name: r.name,
            places: [...r.places, ...r.countries.map((c) => c.en)].map(norm),
          }))}
          helpdesk={contact.emails.helpdesk}
        />
      </ClientMessages>
    </NetworkFrame>
  );
}
