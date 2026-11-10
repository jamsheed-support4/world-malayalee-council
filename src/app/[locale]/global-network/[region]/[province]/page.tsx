import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LocalText } from "@/components/ui";
import { NetworkFrame } from "@/components/sections/network/NetworkFrame";
import { ProvincePicker, type PickerRegion } from "@/components/sections/network/ProvincePicker";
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
  withImages,
} from "@/lib/data";
import { pickText } from "@/lib/localized";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageLocale } from "@/lib/seo/page";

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

  // The hero picker: regions that have provinces, in the reference's order.
  const picker: PickerRegion[] = regions
    .map((r) => ({
      key: r.slug,
      name: r.name,
      href: `/global-network/${r.slug}`,
      provinces: provinces
        .filter((p) => p.regionSlug === r.slug)
        .map((p) => ({
          slug: p.slug,
          href: `/global-network/${r.slug}/${p.slug}`,
          short: p.short,
          country: p.country,
          kerala: p.councilId === "kerala-council",
          search: [p.short.en, p.country.en, r.name.en, ...p.aliases].join(" ").toLowerCase(),
        })),
    }))
    .filter((r) => r.provinces.length);

  return (
    <NetworkFrame
      tab="province"
      title={<LocalText text={province.name} />}
      lede={<p className="m-0">{countryRegion}</p>}
      chips={<ProvincePicker regions={picker} current={province.name} />}
    >
      <ProvincePage
        province={province}
        countryRegion={countryRegion}
        committee={current ? await withImages(current) : null}
        previous={previous}
        presidentName={president?.name ?? null}
        term={term.label}
        helpdesk={contact.emails.helpdesk}
      />
    </NetworkFrame>
  );
}
