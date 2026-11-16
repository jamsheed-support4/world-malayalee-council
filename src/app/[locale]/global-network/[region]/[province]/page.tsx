import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LocalText } from "@/components/ui";
import { NetworkFrame } from "@/components/sections/network/NetworkFrame";
import { pickerRegions } from "@/components/sections/network/picker";
import { ProvincePicker } from "@/components/sections/network/ProvincePicker";
import { ProvincePage } from "@/components/sections/network/ProvincePage";
import {
  getCurrentTerm,
  getPerson,
  getProvince,
  getProvinceCommittee,
  getProvinces,
  getRegion,
  getRegions,
  getSiteContact,
  committeeCards,
} from "@/lib/data";
import { pickText } from "@/lib/localized";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

type Props = PageProps<"/[locale]/global-network/[region]/[province]">;

export async function generateStaticParams() {
  return (await getProvinces()).map((p) => ({ region: p.regionSlug, province: p.slug }));
}

/** The province and its region; a 404 when the province is not in that region. */
async function load(params: Props["params"]) {
  const { region: regionSlug, province: slug } = await params;
  const province = await getProvince(slug);
  const region = await getRegion(regionSlug);
  if (!province || !region || province.regionSlug !== region.slug) notFound();
  return { province, region };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const { province, region } = await load(params);
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const name = pickText(province.name, locale);
  return pageMetadata({
    locale,
    path: `/global-network/${region.slug}/${province.slug}`,
    title: t("provinceTitle", { province: name, region: pickText(region.name, locale) }),
    description: t("provinceDescription", {
      province: name,
      country: pickText(province.country, locale),
    }),
    siteName: t("siteName"),
  });
}

export default async function Page({ params }: Props) {
  const locale = await pageLocale(params);
  setRequestLocale(locale);
  const { province, region } = await load(params);
  const [term, contact, regions, provinces, t, tg] = await Promise.all([
    getCurrentTerm(),
    getSiteContact(),
    getRegions(),
    getProvinces(),
    getTranslations("NetworkPage"),
    getTranslations("GovernancePage"),
  ]);
  const [current, previous] = await Promise.all([
    getProvinceCommittee(province.slug, term.id),
    getProvinceCommittee(province.slug, "2024-26"),
  ]);

  const countryRegion = [
    t("countryRegionValue", {
      country: pickText(province.country, locale),
      region: pickText(region.name, locale),
    }),
    province.councilId === "kerala-council" ? tg("keralaCouncil") : null,
  ]
    .filter(Boolean)
    .join(" · ");

  // The intro names the president as the person record does ("A.M. Shareef"), like the reference.
  const presidentRole = current?.entries.find((e) => /^president$/i.test(e.position.en.trim()));
  const president = presidentRole?.personId ? await getPerson(presidentRole.personId) : null;

  const picker = pickerRegions(regions, provinces);

  return (
    <NetworkFrame
      tab="province"
      title={<LocalText text={province.name} />}
      lede={<p className="m-0">{countryRegion}</p>}
      chips={
        <ClientMessages islands={["provincePicker"]}>
          <ProvincePicker regions={picker} current={province.name} />
        </ClientMessages>
      }
    >
      <ProvincePage
        province={province}
        countryRegion={countryRegion}
        committee={current ? await committeeCards(current) : null}
        previous={previous}
        presidentName={president?.name ?? null}
        term={term.label}
        helpdesk={contact.emails.helpdesk}
      />
    </NetworkFrame>
  );
}
