import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { NetworkFrame } from "@/components/sections/network/NetworkFrame";
import { ProvincePage } from "@/components/sections/network/ProvincePage";
import {
  getCurrentTerm,
  getProvince,
  getProvinceCommittee,
  getProvinces,
  getRegion,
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
  const [term, contact, t, tg] = await Promise.all([
    getCurrentTerm(),
    getSiteContact(),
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

  return (
    <NetworkFrame
      tab="province"
      title={<LocalText text={province.name} />}
      lede={<p className="m-0">{countryRegion}</p>}
      chips={
        <p className="-mt-1 mb-[18px] flex flex-wrap gap-x-4 gap-y-1 text-[13px] leading-[1.4] font-semibold">
          <Link href="/global-network#provinces" className="text-gold-light hover:text-white">
            {t("allProvinces")}
          </Link>
          <Link
            href={`/global-network/${region.slug}`}
            className="text-gold-light hover:text-white"
          >
            {t("regionalCouncil", { region: pickText(region.name, locale) })} →
          </Link>
        </p>
      }
    >
      <ProvincePage
        province={province}
        countryRegion={countryRegion}
        committee={current ? await withImages(current) : null}
        previous={previous}
        term={term.label}
        helpdesk={contact.emails.helpdesk}
      />
    </NetworkFrame>
  );
}
