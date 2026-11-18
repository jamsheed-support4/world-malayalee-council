"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, useMemo, useState } from "react";
import { Badge, LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { hit, norm } from "@/lib/finder";
import { isFallback, pickText } from "@/lib/localized";
import type { LocalizedText, ProvinceStatus } from "@/lib/schemas/index.ts";

export type DirectoryRegion = {
  slug: string;
  name: LocalizedText;
  territory: LocalizedText;
};

export type DirectoryProvince = {
  slug: string;
  regionSlug: string;
  name: LocalizedText;
  country: LocalizedText;
  status: ProvinceStatus;
  /** In the Kerala Council (listed in its own group inside India). */
  kerala: boolean;
  units: number;
  /** Normalised search terms: name, country, cities. */
  terms: string[];
};

const STATUSES: ProvinceStatus[] = ["Active", "Inactive", "Under formation", "Proposed"];
const FIELD =
  "min-w-0 rounded-md border border-sage-line bg-white px-3 py-[11px] text-base max-nav:py-3 leading-[1.2] text-ink tablet:text-[14.5px]";

/** "Where we are": the searchable Region → Country → Province directory. */
export function DirectoryList({
  regions,
  provinces,
  helpdesk,
}: {
  regions: DirectoryRegion[];
  provinces: DirectoryProvince[];
  helpdesk: string;
}) {
  const t = useTranslations("NetworkPage");
  const tg = useTranslations("GlobalNetwork");
  const tc = useTranslations("Common");
  const th = useTranslations("GovernancePage");
  const locale = useLocale();
  const id = useId();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const [country, setCountry] = useState("");
  const [status, setStatus] = useState("");

  const countries = useMemo(
    () =>
      [...new Map(provinces.map((p) => [p.country.en, p.country])).values()].sort((a, b) =>
        pickText(a, locale).localeCompare(pickText(b, locale)),
      ),
    [provinces, locale],
  );

  const rows = useMemo(() => {
    const q = norm(query);
    return provinces.filter(
      (p) =>
        (!region || p.regionSlug === region) &&
        (!country || p.country.en === country) &&
        (!status || p.status === status) &&
        (q.length < 2 || hit(p.terms, q)),
    );
  }, [provinces, query, region, country, status]);
  const filtered = Boolean(query.trim() || region || country || status);

  const tree = regions
    .filter((r) => !region || r.slug === region)
    .map((r) => {
      const inRegion = rows.filter((p) => p.regionSlug === r.slug);
      const groups: Array<{
        key: string;
        council: boolean;
        country: LocalizedText | null;
        rows: DirectoryProvince[];
      }> = [];
      const council = inRegion.filter((p) => p.kerala);
      if (council.length)
        groups.push({ key: "kerala", council: true, country: null, rows: council });
      for (const p of inRegion.filter((x) => !x.kerala)) {
        const g = groups.find((x) => !x.council && x.country?.en === p.country.en);
        if (g) g.rows.push(p);
        else groups.push({ key: p.country.en, council: false, country: p.country, rows: [p] });
      }
      return { region: r, groups, count: inRegion.length };
    })
    .filter((r) => !filtered || r.count > 0);

  return (
    <div>
      <div
        role="search"
        aria-label={t("filtersLabel")}
        className="mb-3 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-2.5 border border-gold-border bg-white p-3.5"
      >
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tg("searchProvinceCountryOrCity")}
          aria-label={tg("searchTheDirectory")}
          className={`${FIELD} col-span-full min-[521px]:col-span-2`}
        />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          aria-label={t("region")}
          className={FIELD}
        >
          <option value="">{tc("allRegions")}</option>
          {regions.map((r) => (
            <option key={r.slug} value={r.slug}>
              {pickText(r.name, locale)}
            </option>
          ))}
        </select>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          aria-label={t("country")}
          className={FIELD}
        >
          <option value="">{tg("allCountries")}</option>
          {countries.map((c) => (
            <option key={c.en} value={c.en} lang={isFallback(c, locale) ? "en" : undefined}>
              {pickText(c, locale)}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label={t("status")}
          className={FIELD}
        >
          <option value="">{tc("allStatuses")}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === "Active"
                ? tc("active")
                : s === "Under formation"
                  ? tc("underFormation")
                  : s === "Inactive"
                    ? tg("inactive")
                    : tg("proposed")}
            </option>
          ))}
        </select>
      </div>
      <p
        id={`${id}-count`}
        aria-live="polite"
        className="m-0 mb-3.5 text-[13.5px] leading-[1.3] font-medium text-muted"
      >
        {t("resultCount", { shown: rows.length, total: provinces.length })}
      </p>

      {rows.length === 0 ? (
        <div className="border border-gold-border bg-white p-7 text-center">
          <p className="m-0 mb-2.5 font-display text-[22px] leading-[1.2] font-semibold text-forest">
            {tg("noProvinceMatches")}
          </p>
          <p className="m-0 mb-3.5 text-[14.5px] leading-[1.55] text-muted">
            {tg("tryAnotherSpellingOrClear")}
          </p>
          <Link href="/find" className="text-sm font-semibold">
            {tg("findYourCommunity")}
          </Link>
        </div>
      ) : null}

      {tree.map(({ region: r, groups, count }) => (
        <section key={r.slug} className="mb-[22px] border border-gold-border bg-white">
          <header className="flex flex-wrap items-baseline justify-between gap-2.5 bg-forest px-[18px] py-3.5 text-white">
            <h2 className="m-0 font-display text-2xl leading-[1.1] font-semibold">
              <Link
                href={`/global-network/${r.slug}`}
                className="tap text-white hover:text-gold-light"
              >
                {t("regionalCouncil", { region: pickText(r.name, locale) })}
              </Link>
            </h2>
            <span className="text-[13px] leading-[1.3] font-medium text-sage">
              {t("provinceCount", { count })}
            </span>
          </header>
          <p className="m-0 border-b border-rule-soft px-[18px] py-2.5 text-[13px] leading-normal text-muted">
            <strong className="text-forest">{tg("territoryByLawsArtX")}</strong>{" "}
            <LocalText text={r.territory} />
          </p>
          {groups.length === 0 ? (
            <p className="m-0 px-[18px] py-3.5 text-sm leading-[1.55] text-muted">
              {tg("noProvincesListedYetIn")} <Link href="/find">{tg("findYourCommunity")}</Link>
            </p>
          ) : null}
          {groups.map((g) => (
            <div key={g.key}>
              {g.council ? (
                <p className="m-0 border-b border-gold-border bg-note-bg px-[18px] py-2.5 text-[13px] leading-[1.3] font-bold text-forest">
                  {th("keralaCouncil")}
                  <span className="ml-1.5 rounded-full bg-status-forming-bg px-[7px] py-1 text-[10.5px] leading-none font-bold tracking-[0.06em] text-status-forming uppercase">
                    {tc("specialStatus")}
                  </span>
                </p>
              ) : (
                <p className="m-0 border-b border-rule-soft px-[18px] py-[9px] text-xs leading-none font-semibold tracking-[0.1em] text-gold-muted uppercase">
                  {g.country ? <LocalText text={g.country} /> : null}
                </p>
              )}
              <ul className="m-0 list-none p-0">
                {g.rows.map((p) => (
                  <li
                    key={p.slug}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-row-line px-4 py-2 min-[901px]:grid-cols-[minmax(0,1.5fr)_110px_auto] max-tablet:grid-cols-1 max-tablet:gap-1"
                  >
                    <span>
                      <Link
                        href={`/global-network/${p.regionSlug}/${p.slug}`}
                        className="tap block text-[15px] leading-[1.25] font-semibold text-ink hover:text-action"
                      >
                        <LocalText text={p.name} />
                      </Link>
                      <span className="block text-[12.5px] leading-[1.3] text-desc">
                        <LocalText text={p.country} />
                        {p.units ? ` · ${t("provincialUnits", { count: p.units })}` : null}
                      </span>
                    </span>
                    <span className="max-[900px]:hidden">
                      <Badge status={p.status} />
                    </span>
                    <a
                      href={`mailto:${helpdesk}?subject=${encodeURIComponent(t("contactSubject", { name: p.name.en, region: pickText(r.name, "en") }))}`}
                      className="tap text-[13px] leading-[1.2] font-semibold whitespace-nowrap text-action hover:text-gold-text max-tablet:justify-self-start max-tablet:whitespace-normal"
                    >
                      {tc("contactViaOfficialRoute")}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
      <p className="m-0 text-[13px] leading-[1.55] text-muted">
        {tg("coordinationCouncilsWhereTheyExist")}
      </p>
    </div>
  );
}
