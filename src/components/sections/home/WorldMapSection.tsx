import type { CSSProperties } from "react";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { Container, Img, LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { norm } from "@/lib/finder";
import { pickText } from "@/lib/localized";
import type { HomeContent, ImageInfo, MapPoint, Province, Region } from "@/lib/schemas/index.ts";
import { Decor } from "./Decor";
import { KasavuPin } from "./icons";
import { ProvinceFinder, type FinderProvince, type FinderTerritory } from "./ProvinceFinder";
import { ClientMessages } from "@/i18n/client-messages";

/** Region order on the home page (reference `REGIONS`). */
const ORDER = ["america", "europe", "middle-east", "india", "far-east-australia", "africa"];

/**
 * Home-only wording per region, as the reference displays it (message keys in `Home`):
 * chip label and count, card title and count line, and territory where the region has none.
 */
const REGION_TEXT: Record<
  string,
  {
    chipLabel?: string;
    chipCount?: string;
    cardTitle?: string;
    cardCount?: string;
    territory?: string;
  }
> = {
  america: { chipCount: "Home.n12Provinces", cardCount: "Home.n12ProvincesChairman202628" },
  europe: { chipCount: "Home.n9Provinces", cardCount: "Home.n9ProvincesChairman202628" },
  "middle-east": { chipCount: "Home.k113me", cardCount: "Home.n13ProvincesChairman202628" },
  india: {
    chipLabel: "Home.indiaInclKeralaCouncil",
    chipCount: "Home.n12Provinces",
    cardTitle: "Common.indiaIncludingKeralaCouncil",
    cardCount: "Home.n12ProvincesInclKeralaCouncil",
  },
  "far-east-australia": { territory: "Home.malaysiaSingaporeIndonesiaAustraliaPhili" },
  africa: { territory: "Home.theContinentOfAfrica" },
};

const FLAGS: Record<string, string> = {
  "United States": "🇺🇸",
  Canada: "🇨🇦",
  Germany: "🇩🇪",
  "United Kingdom": "🇬🇧",
  Ireland: "🇮🇪",
  "United Arab Emirates": "🇦🇪",
  Bahrain: "🇧🇭",
  "Saudi Arabia": "🇸🇦",
  Oman: "🇴🇲",
  India: "🇮🇳",
};

/** Places a marker at a map point (percent of the map image). */
const at = (p: MapPoint, delay?: number): CSSProperties =>
  ({
    "--x": `${p.x}%`,
    "--y": `${p.y}%`,
    ...(delay !== undefined ? { "--d": `${delay}s` } : {}),
  }) as CSSProperties;

type WorldMapProps = {
  map: HomeContent["map"];
  mapImage: ImageInfo;
  regions: Region[];
  provinces: Province[];
  /** Provinces in the official list, as stats.json shows it. */
  provincesCount: string | null;
  helpdesk: string;
};

/** "Our global presence": the map, region chips, province finder and the six region cards. */
export async function WorldMapSection({
  map,
  mapImage,
  regions,
  provinces,
  provincesCount,
  helpdesk,
}: WorldMapProps) {
  const [t, tc, tp, locale, enMessages] = await Promise.all([
    getTranslations("Home"),
    getTranslations(),
    getTranslations("HomePage"),
    getLocale(),
    getMessages({ locale: "en" }),
  ]);

  // Province pin labels: the reference's own `pv` messages, matched by English name.
  const home = (enMessages as { Home: Record<string, string> }).Home;
  const pvKey = new Map(
    Object.entries(home)
      .filter(([k]) => /^pv\d+$/.test(k))
      .map(([k, v]) => [v, k]),
  );
  const pinLabel = (p: Province) => {
    const key = pvKey.get(p.name.en);
    return key ? t(key) : pickText(p.name, locale);
  };

  const ordered = ORDER.map((slug) => regions.find((r) => r.slug === slug)).filter(
    (r): r is Region => Boolean(r),
  );
  const regionTitle = (r: Region) => pickText(r.title ?? r.name, locale);
  const regionOf = new Map(regions.map((r) => [r.slug, r]));
  const byRegion = (slug: string) => provinces.filter((p) => p.regionSlug === slug);

  const finderProvinces: FinderProvince[] = provinces.map((p) => {
    const region = regionOf.get(p.regionSlug);
    return {
      slug: p.slug,
      regionSlug: p.regionSlug,
      name: pickText(p.name, locale),
      country: pickText(p.country, locale),
      region: region ? regionTitle(region) : "",
      terms: [p.name.en, p.short.en, p.country.en, ...p.aliases].map(norm),
    };
  });
  const finderTerritories: FinderTerritory[] = regions.map((r) => ({
    region: regionTitle(r),
    terms: [r.territory.en, r.territoryShort?.en ?? "", ...r.countries.map((c) => c.en)]
      .flatMap((s) => s.split(/,| and /))
      .map(norm)
      .filter((s) => s.length > 1 && !s.startsWith("the continent") && !s.startsWith("other ")),
  }));

  const legend =
    "flex items-center gap-[9px] text-[13px] leading-none font-medium text-slate max-tablet:text-[12.5px]";

  return (
    <section
      id="regions"
      aria-labelledby="regions-title"
      className="cv-section relative overflow-hidden bg-cream py-28 text-ink [--cv-h:4050px] max-tablet:py-16 tablet:[--cv-h:2500px] wide:[--cv-h:2320px]"
    >
      <Decor
        words={[
          {
            text: "മലയാളി",
            className: "top-[2%] -left-[2%] text-[210px] text-watermark opacity-[0.07]",
          },
          {
            text: "ഐക്യം",
            className:
              "top-[16%] -right-[1%] text-[140px] leading-[0.85] text-leaf opacity-[0.055]",
          },
          {
            text: "കേരളം",
            className: "bottom-[4%] left-[6%] text-[160px] leading-[0.85] text-watermark opacity-5",
          },
        ]}
        art={[
          {
            kind: "mandala",
            className: "right-[4%] bottom-[6%] size-[280px] text-watermark opacity-[0.09]",
          },
          {
            kind: "lamp",
            className: "top-[34%] left-[3%] h-[200px] w-[120px] text-leaf opacity-10",
          },
        ]}
      >
        <span className="absolute inset-x-0 top-0 h-[9px] bg-kasavu opacity-55" />
      </Decor>
      <Container size="section" className="relative">
        <div className="mb-11 text-center">
          <h2
            id="regions-title"
            className="m-0 mb-3 font-display text-[clamp(30px,4.4vw,48px)] leading-[1.04] font-semibold text-forest"
          >
            {t("presenceTitle")}
          </h2>
          <p className="mx-auto mt-0 mb-2.5 max-w-[64ch] font-serif text-[19px] leading-[1.6] text-slate max-tablet:text-base max-tablet:leading-[1.55]">
            {t("aWorldwideNetworkOfMalayalee")}
          </p>
        </div>

        <div className="mb-7">
          <div className="max-tablet:snap-x max-tablet:snap-proximity max-tablet:overflow-x-auto max-tablet:border max-tablet:border-band-rule">
            <div className="relative aspect-[1600/780] w-full overflow-hidden border border-band-rule bg-cream max-tablet:w-[720px] max-tablet:max-w-none max-tablet:border-0">
              <Img
                image={mapImage}
                alt={tp("mapAlt")}
                sizes="(min-width: 1280px) 1232px, (min-width: 641px) 96vw, 720px"
                className="block size-full object-cover"
              />
              <div aria-hidden="true" className="absolute inset-0">
                {/* Country dots */}
                {map.countries.map((c, i) => (
                  <span
                    key={c.label.en}
                    style={at(c.point, (i % 6) * 0.18)}
                    className="group absolute top-(--y) left-(--x) z-[1] size-[7px] -translate-1/2 hover:z-[5]"
                  >
                    <span className="block size-[7px] animate-blink-slow rounded-full bg-watermark shadow-[0_0_0_2px_rgb(176_138_41/0.22)] [animation-delay:var(--d)] motion-reduce:animate-none" />
                    <span className="pointer-events-none absolute bottom-[13px] left-1/2 -translate-x-1/2 rounded-full border border-kasavu bg-white px-2 py-1 text-[11.5px] leading-none font-semibold whitespace-nowrap text-ink opacity-0 transition-opacity group-hover:opacity-100 max-tablet:hidden">
                      <LocalText text={c.label} />
                    </span>
                  </span>
                ))}
                {/* Province pins */}
                {provinces.map((p, i) =>
                  p.homePin ? (
                    <span
                      key={p.slug}
                      title={p.name.en}
                      style={at(p.homePin, (i % 8) * 0.27)}
                      className="group absolute top-(--y) left-(--x) z-[1] size-2.5 -translate-1/2 hover:z-[5]"
                    >
                      <span className="absolute top-1/2 left-1/2 size-[22px] animate-prov-pulse rounded-full border-[1.5px] border-action [animation-delay:var(--d)] motion-reduce:-translate-1/2 motion-reduce:animate-none" />
                      <span className="absolute inset-0 animate-blink rounded-full border-[1.5px] border-white bg-action shadow-[0_1px_3px_rgb(4_61_50/0.35)] [animation-delay:var(--d)] motion-reduce:animate-none" />
                      <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-kasavu bg-forest px-[9px] py-[5px] text-[11.5px] leading-none font-semibold whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 max-tablet:hidden">
                        {pinLabel(p)}
                      </span>
                    </span>
                  ) : null,
                )}
                {/* Headquarters */}
                <span
                  style={at(map.hq)}
                  className="absolute top-(--y) left-(--x) z-[3] -translate-1/2"
                >
                  <span className="absolute top-1/2 left-1/2 size-11 animate-hub-pulse rounded-full border border-pink/55 motion-reduce:-translate-1/2 motion-reduce:animate-none" />
                  <span className="relative block size-5 rounded-full border-3 border-white bg-pink shadow-[0_0_0_8px_rgb(229_23_126/0.18),0_0_22px_rgb(229_23_126/0.7)]" />
                  <span className="absolute top-[30px] left-1/2 -translate-x-1/2 rounded-full bg-pink px-2.5 py-[5px] text-xs leading-none font-semibold whitespace-nowrap text-white">
                    {tp("hqLabel")}
                  </span>
                </span>
                {/* Founded 1995, New Jersey: a smaller point */}
                <span
                  style={at(map.founded)}
                  className="absolute top-(--y) left-(--x) z-[2] -translate-1/2"
                >
                  <span className="block size-3 rounded-full border-[2.5px] border-pink bg-white shadow-[0_0_0_4px_rgb(229_23_126/0.14)]" />
                  <span className="absolute top-1/2 left-[18px] -translate-y-1/2 rounded-full border border-pink/60 bg-white px-2 py-1 text-[11px] leading-none font-semibold whitespace-nowrap text-pink">
                    {tc("Nav.founded1995NewJersey")}
                  </span>
                </span>
                {/* Regional Council markers */}
                {map.regionMarkers.map((m) => (
                  <span
                    key={m.regionSlug}
                    style={at(m.point)}
                    className="absolute top-(--y) left-(--x) z-[3] -translate-1/2"
                  >
                    <KasavuPin className="block size-[26px] drop-shadow-[0_0_8px_rgb(242_103_34/0.75)]" />
                    <span
                      className={cx(
                        "absolute left-1/2 -translate-x-1/2 text-xs leading-none font-semibold whitespace-nowrap text-ink",
                        m.point.y < 45 && m.regionSlug !== "india" ? "-top-6" : "top-[26px]",
                      )}
                    >
                      <LocalText text={m.label} />
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-2 mb-0 hidden text-center text-xs leading-[1.4] font-medium text-gold-muted max-tablet:block">
            {tp("swipeHint")}
          </p>
          <ul className="m-0 flex list-none flex-wrap justify-center gap-x-7 gap-y-3 px-2 pt-4 max-tablet:justify-start max-tablet:gap-x-[18px] max-tablet:gap-y-2.5 max-tablet:px-0.5 max-tablet:pt-3.5">
            <li className={legend}>
              <KasavuPin className="block size-4" />
              {t("regionalCouncil")}
            </li>
            <li className={legend}>
              <span className="size-[13px] rounded-full bg-pink" />
              {tp("hqLegend")}
            </li>
            <li className={legend}>
              <span className="size-[11px] rounded-full border-2 border-pink bg-white" />
              {t("foundedNewJerseyUsa")}
            </li>
            <li className={legend}>
              <span className="size-2.5 rounded-full border-[1.5px] border-white bg-action shadow-[0_0_0_1.5px_var(--color-action)]" />
              {provincesCount ? t("pvLegend", { provinces: provincesCount }) : <NeedData />}
            </li>
            <li className={legend}>
              <span className="size-[9px] rounded-full bg-watermark" />
              {t("countryWithinAWmcRegional")}
            </li>
          </ul>
        </div>

        {/* Region chips */}
        <ul className="m-0 mb-3.5 flex list-none flex-wrap justify-center gap-2.5 p-0 max-tablet:grid max-tablet:grid-cols-2 max-tablet:gap-2">
          {ordered.map((r) => {
            const text = REGION_TEXT[r.slug] ?? {};
            return (
              <li
                key={r.slug}
                className="flex min-w-0 items-center gap-[9px] rounded-full border border-band-rule bg-white px-3.5 py-[9px] max-tablet:flex-wrap max-tablet:gap-y-1 max-tablet:rounded-[10px] max-tablet:px-2.5"
              >
                <KasavuPin className="block size-[15px]" />
                <span className="text-[13px] leading-none font-semibold text-forest">
                  {text.chipLabel ? tc(text.chipLabel) : <LocalText text={r.name} />}
                </span>
                <span className="text-xs leading-none font-medium text-gold-text max-tablet:basis-full max-tablet:pl-6 max-tablet:text-[11.5px] max-tablet:leading-[1.3]">
                  {text.chipCount ? tc(text.chipCount) : <NeedData />}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mb-11 flex justify-center max-tablet:mb-7">
          <p className="m-0 inline-flex items-center gap-2.5 rounded-full bg-pink px-[26px] py-4 text-base leading-none font-semibold text-white max-tablet:rounded-xl max-tablet:px-4 max-tablet:py-[11px] max-tablet:text-left max-tablet:text-[13.5px] max-tablet:leading-[1.35]">
            <span aria-hidden="true" className="size-[9px] flex-none rounded-full bg-white" />
            {tp("hqPill")}
          </p>
        </div>

        <ClientMessages islands={["provinceFinder"]}>
          <ProvinceFinder
            provinces={finderProvinces}
            territories={finderTerritories}
            helpdesk={helpdesk}
          />
        </ClientMessages>

        {/* Region cards */}
        <div className="grid grid-cols-1 gap-px border border-band-rule bg-band-rule tablet:grid-cols-2 wide:grid-cols-3">
          {ordered.map((r) => {
            const text = REGION_TEXT[r.slug] ?? {};
            const list = byRegion(r.slug);
            const territory = r.territoryShort ?? null;
            return (
              <article
                key={r.slug}
                className="flex h-full min-w-0 items-start gap-3.5 bg-white p-6 hover:bg-cream"
              >
                <KasavuPin className="mt-1 block size-[26px] flex-none" />
                <div className="min-w-0 flex-1">
                  <h3 className="m-0 mb-1 font-display text-[27px] leading-[1.05] font-semibold text-forest">
                    {text.cardTitle ? tc(text.cardTitle) : <LocalText text={r.name} />}
                  </h3>
                  <div className="m-0 mb-2.5 flex flex-wrap items-center gap-2.5">
                    <span className="rounded-full border border-chip-active-line bg-chip-active-bg px-[9px] py-[5px] text-[11.5px] leading-none font-semibold text-moss">
                      {tc("Common.active")}
                    </span>
                    <span className="text-[12.5px] leading-[1.4] font-semibold text-gold-text">
                      {text.cardCount ? tc(text.cardCount) : <NeedData />}
                    </span>
                  </div>
                  <p className="m-0 mb-3 text-[13px] leading-normal text-muted">
                    {territory ? (
                      <LocalText text={territory} />
                    ) : text.territory ? (
                      tc(text.territory)
                    ) : null}
                  </p>
                  {list.length ? (
                    <>
                      <p className="m-0 mb-[7px] text-[11px] leading-none font-semibold tracking-[0.06em] text-gold-muted">
                        {tc("Shell.provinces")}
                      </p>
                      <ul className="m-0 mb-3 grid list-none grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-x-4 gap-y-[7px] p-0">
                        {list.map((p) => (
                          <li
                            key={p.slug}
                            className="flex items-baseline gap-2 text-[13.5px] leading-[1.35] text-ink"
                          >
                            <span aria-hidden="true" className="text-sm leading-[1.2]">
                              {FLAGS[p.country.en] ?? ""}
                            </span>
                            <Link
                              href={`/global-network/${r.slug}/${p.slug}`}
                              className="tap text-ink hover:text-pink"
                            >
                              <LocalText text={p.short} />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                  <Link
                    href={`/global-network/${r.slug}`}
                    className="tap text-[13px] leading-none font-semibold text-leaf"
                  >
                    {t("exploreRegion")}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
