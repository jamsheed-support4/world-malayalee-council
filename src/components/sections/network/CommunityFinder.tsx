"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, useMemo, useState } from "react";
import { Badge, LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { hit, norm } from "@/lib/finder";
import { pickText } from "@/lib/localized";
import type { LocalizedText, ProvinceStatus } from "@/lib/schemas/index.ts";
import { KasavuPin } from "../home/icons";

export type FinderEntry = {
  slug: string;
  regionSlug: string;
  name: LocalizedText;
  short: LocalizedText;
  country: LocalizedText;
  status: ProvinceStatus;
  /** Region name, e.g. "Europe". */
  region: LocalizedText;
  terms: string[];
};

export type FinderRegion = {
  name: LocalizedText;
  /** Normalised countries and cities in the region's territory. */
  places: string[];
};

type Suggestion = { label: string; kind: "kindProvince" | "kindCountry" | "kindPlace" };

const ACTION =
  "inline-block rounded-[5px] bg-action px-[18px] py-3 text-sm max-nav:py-[15px] leading-none font-semibold text-white no-underline hover:bg-forest hover:text-white";

const titleCase = (s: string) => s.replace(/\b[a-z]/g, (c) => c.toUpperCase());

/** "Find your community": search by country, city or province. */
export function CommunityFinder({
  provinces,
  regions,
  helpdesk,
}: {
  provinces: FinderEntry[];
  regions: FinderRegion[];
  helpdesk: string;
}) {
  const t = useTranslations("NetworkPage");
  const tg = useTranslations("GlobalNetwork");
  const tc = useTranslations("Common");
  const tn = useTranslations("Nav");
  const locale = useLocale();
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(false);

  const pool = useMemo<Suggestion[]>(() => {
    const seen = new Set<string>();
    const out: Suggestion[] = [];
    const add = (label: string, kind: Suggestion["kind"]) => {
      const key = norm(label);
      if (key && !seen.has(key)) {
        seen.add(key);
        out.push({ label, kind });
      }
    };
    for (const p of provinces) add(pickText(p.short, locale), "kindProvince");
    for (const p of provinces) add(pickText(p.country, locale), "kindCountry");
    for (const r of regions) for (const place of r.places) add(titleCase(place), "kindPlace");
    return out;
  }, [provinces, regions, locale]);

  const q = norm(query);
  const suggestions =
    q.length >= 2 && !picked ? pool.filter((s) => norm(s.label).startsWith(q)).slice(0, 6) : [];

  const found = q.length >= 2 ? provinces.filter((p) => hit(p.terms, q)).slice(0, 5) : [];
  const region =
    q.length >= 2 && !found.length
      ? (regions.find((r) => r.places.some((place) => place === q || place.startsWith(q)))?.name ??
        null)
      : null;
  const result =
    q.length < 2
      ? null
      : found.length
        ? { kind: "found" as const, found }
        : { kind: "none" as const, region };

  return (
    <div className="max-w-[820px]">
      <nav
        aria-label={t("findTabs")}
        className="mb-5 inline-flex flex-wrap gap-1 rounded-full bg-toggle-bg p-1"
      >
        <span
          aria-current="page"
          className="rounded-full bg-forest px-[18px] py-2.5 text-sm max-nav:py-[15px] leading-none font-semibold text-white"
        >
          {tn("findYourCommunity")}
        </span>
        <Link
          href="/search"
          className="rounded-full px-[18px] py-2.5 text-sm leading-none font-semibold text-forest no-underline max-nav:py-[15px] hover:bg-white"
        >
          {tg("searchTheWholeSite")}
        </Link>
      </nav>

      <div className="border border-t-4 border-gold-border border-t-kasavu bg-white p-[26px] max-tablet:p-5">
        <label
          htmlFor={inputId}
          className="mb-3 block text-[15px] leading-none font-semibold text-forest"
        >
          {tg("whereDoYouLive")}
        </label>
        <input
          id={inputId}
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPicked(false);
          }}
          placeholder={tg("countryCityOrProvinceE")}
          className="w-full rounded-md border border-sage-line bg-white px-3.5 py-[15px] text-base leading-none text-ink-deep outline-kasavu"
        />
        {suggestions.length ? (
          <ul aria-label={t("suggestions")} className="m-0 mt-2 flex list-none flex-wrap gap-2 p-0">
            {suggestions.map((s) => (
              <li key={s.label}>
                <button
                  type="button"
                  onClick={() => {
                    setQuery(s.label);
                    setPicked(true);
                  }}
                  className="cursor-pointer rounded-full border border-gold-border bg-cream px-3 py-1.5 text-[13px] leading-none font-semibold text-forest hover:border-kasavu"
                >
                  {s.label} <span className="font-medium text-desc">· {t(s.kind)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div aria-live="polite">
          {result?.kind === "found" ? (
            <ul className="m-0 mt-[18px] list-none border-t border-rule-faint p-0">
              {result.found.map((p) => (
                <li
                  key={p.slug}
                  className="flex flex-wrap items-center gap-3.5 border-b border-rule-faint py-3.5"
                >
                  <KasavuPin className="size-5 flex-none" />
                  <div className="min-w-[180px] flex-1">
                    <p className="m-0 mb-[3px] flex flex-wrap items-center gap-2 font-display text-xl leading-[1.15] font-semibold">
                      <Link
                        href={`/global-network/${p.regionSlug}/${p.slug}`}
                        className="text-forest"
                      >
                        <LocalText text={p.name} />
                      </Link>
                      <Badge status={p.status} className="font-sans" />
                    </p>
                    <p className="m-0 text-[13px] leading-[1.3] font-medium text-muted">
                      {t("countryRegionValue", {
                        country: pickText(p.country, locale),
                        region: pickText(p.region, locale),
                      })}
                    </p>
                  </div>
                  <a
                    href={`mailto:${helpdesk}?subject=${encodeURIComponent(t("contactSubject", { name: p.name.en, region: p.region.en }))}`}
                    className={ACTION}
                  >
                    {tc("contactViaOfficialRoute")}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          {result?.kind === "none" ? (
            <div className="mt-[18px]">
              <p className="m-0 mb-1.5 font-display text-[22px] leading-[1.25] font-semibold text-forest">
                {t("noProvinceIn", { place: query.trim() })}
              </p>
              <p className="m-0 mb-4 font-serif text-[15px] leading-[1.55] text-body">
                {result.region
                  ? t("coveredBy", { region: pickText(result.region, locale) })
                  : tg("tellUsWhereYouAre")}
              </p>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-3">
                <Link
                  href="/get-involved/start-a-province"
                  className="block border border-gold-border bg-cream p-4 no-underline hover:border-kasavu"
                >
                  <span className="mb-1 block font-display text-xl leading-[1.2] font-semibold text-forest">
                    {tg("tellUsYouReInterested")}
                  </span>
                  <span className="block text-sm leading-normal text-muted">
                    {tg("weLlConnectYouWith")}
                  </span>
                </Link>
                <div className="border border-gold-border bg-cream p-4">
                  <p className="m-0 mb-1 font-display text-xl leading-[1.2] font-semibold text-forest">
                    {tg("startAProvinceWithYour")}
                  </p>
                  <p className="m-0 mb-3 text-sm leading-normal text-muted">
                    {tg("aNewProvinceNeedsAt")}
                  </p>
                  <Link href="/get-involved/start-a-province" className="text-sm font-semibold">
                    {tg("askHowToStart")}
                  </Link>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
