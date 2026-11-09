"use client";

import { useTranslations } from "next-intl";
import { useId, useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { KasavuPin } from "./icons";

export type FinderProvince = {
  slug: string;
  regionSlug: string;
  name: string;
  country: string;
  region: string;
  terms: string[];
};
export type FinderTerritory = { region: string; terms: string[] };

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Same matching as the reference: whole term, prefix, or (4+ letters) anywhere in a term. */
const hit = (terms: string[], q: string) =>
  terms.some((t) => t === q || t.startsWith(q) || (q.length > 3 && t.includes(q)));

const ACTION =
  "inline-block rounded-[5px] bg-action px-[18px] py-3 text-sm leading-none font-semibold text-white no-underline hover:bg-forest";

/** "Find your province": searches the official province list by place, city or province name. */
export function ProvinceFinder({
  provinces,
  territories,
  helpdesk,
}: {
  provinces: FinderProvince[];
  territories: FinderTerritory[];
  helpdesk: string;
}) {
  const t = useTranslations("HomePage");
  const th = useTranslations("Home");
  const inputId = useId();
  const [query, setQuery] = useState("");

  const result = useMemo(() => {
    const q = norm(query);
    if (q.length < 2) return { state: "idle" as const };
    const items = provinces.filter((p) => hit(p.terms, q)).slice(0, 8);
    if (items.length) return { state: "found" as const, items };
    const territory = territories.find((r) => hit(r.terms, q));
    return territory
      ? { state: "territory" as const, region: territory.region }
      : { state: "unknown" as const };
  }, [query, provinces, territories]);

  const shown = query.trim();
  return (
    <div
      id="finder"
      className="mx-auto mb-11 max-w-[720px] border border-band-rule bg-white p-[26px] max-tablet:p-5"
    >
      <label
        htmlFor={inputId}
        className="mb-3 block text-[15px] leading-none font-semibold text-forest"
      >
        {th("findYourProvince")}
      </label>
      <input
        id={inputId}
        type="search"
        autoComplete="off"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("finderPlaceholder")}
        className="w-full rounded-md border border-sage-line bg-white px-3.5 py-[15px] text-base leading-none text-ink-deep outline-kasavu"
      />
      <p className="mt-2.5 mb-0 text-[13px] leading-normal text-slate">{t("finderHelp")}</p>
      <div aria-live="polite">
        {result.state === "found" ? (
          <ul className="m-0 mt-[18px] list-none border-t border-rule-faint p-0">
            {result.items.map((p) => (
              <li
                key={p.slug}
                className="flex flex-wrap items-center gap-3.5 border-b border-rule-faint py-3.5"
              >
                <KasavuPin className="size-5 flex-none" />
                <div className="min-w-[180px] flex-1">
                  <p className="m-0 mb-[3px] font-display text-xl leading-[1.15] font-semibold">
                    <Link
                      href={`/global-network/${p.regionSlug}/${p.slug}`}
                      className="text-forest"
                    >
                      {p.name}
                    </Link>
                  </p>
                  <p className="m-0 text-[13px] leading-[1.3] font-medium text-muted">
                    {t("finderMeta", { country: p.country, region: p.region })}
                  </p>
                </div>
                <a
                  href={`mailto:${helpdesk}?subject=${encodeURIComponent(t("finderSubject", { province: p.name }))}`}
                  className={ACTION}
                >
                  {t("finderContact")}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
        {result.state === "territory" || result.state === "unknown" ? (
          <div className="mt-[18px] border border-l-3 border-rule-faint border-l-kasavu bg-cream px-[18px] py-4">
            <p className="m-0 mb-1.5 font-display text-[19px] leading-[1.25] font-semibold text-forest">
              {result.state === "territory"
                ? t("finderTerritoryTitle", { query: shown })
                : t("finderUnknownTitle", { query: shown })}
            </p>
            <p className="m-0 mb-3.5 font-serif text-[14.5px] leading-[1.55] text-body">
              {result.state === "territory"
                ? t("finderTerritoryText", { region: result.region })
                : t("finderUnknownText")}
            </p>
            <Link href="/get-involved/start-a-province" className={ACTION}>
              {t("finderEnquiry")}
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
