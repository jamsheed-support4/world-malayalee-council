"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { pickText } from "@/lib/localized";
import type { LocalizedText } from "@/lib/schemas/index.ts";

export type PickerProvince = {
  slug: string;
  href: string;
  short: LocalizedText;
  country: LocalizedText;
  /** In the Kerala Council: listed in its own box under India. */
  kerala: boolean;
  /** Lower-case text the search box matches: name, country, region and cities. */
  search: string;
};

export type PickerRegion = {
  key: string;
  name: LocalizedText;
  href: string;
  provinces: PickerProvince[];
};

const ITEM =
  "block w-full min-w-0 rounded-md px-3 py-[9px] text-left whitespace-normal no-underline [overflow-wrap:anywhere] hover:bg-pick-hover focus-visible:bg-pick-hover";
const GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(200px,100%),1fr))] gap-x-4 gap-y-0.5";

/**
 * The province picker in the hero of a province page, as in the reference: a chip per region
 * (hover, focus or click opens its provinces; "All" opens every province and, when clicked,
 * goes to the full list) and a search box. Works with a mouse, a keyboard and touch.
 */
export function ProvincePicker({
  regions,
  current,
}: {
  regions: PickerRegion[];
  /** The province this page shows ("North Texas Province"); absent on the All provinces page. */
  current?: LocalizedText;
}) {
  const t = useTranslations("NetworkPage");
  const tg = useTranslations("GlobalNetwork");
  const th = useTranslations("GovernancePage");
  const locale = useLocale();
  const id = useId();
  const panelId = `${id}-panel`;
  const rootRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef(new Map<string, HTMLElement>());
  const inputRef = useRef<HTMLInputElement>(null);
  /** Set on pointer down, so a click's focus doesn't also open the panel (keyboard focus does). */
  const pointing = useRef(false);
  const [open, setOpen] = useState("");
  const [query, setQuery] = useState("");

  const total = regions.reduce((n, r) => n + r.provinces.length, 0);
  const region = regions.find((r) => r.key === open) ?? null;
  const q = query.trim().toLowerCase();
  const hits = q
    ? regions
        .flatMap((r) => r.provinces.map((p) => ({ ...p, region: r.name })))
        .filter((p) => p.search.includes(q))
        .slice(0, 24)
    : [];

  // Close on a tap or click outside the picker.
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen("");
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const close = () => {
    const back = open === "search" ? inputRef.current : chipRefs.current.get(open);
    setOpen("");
    back?.focus();
  };

  const chips = [
    { key: "all", label: <>{t("pickerAll")}</>, count: total },
    ...regions.map((r) => ({
      key: r.key,
      label: <LocalText text={r.name} />,
      count: r.provinces.length,
    })),
  ];

  const item = (p: PickerProvince, meta: ReactNode) => (
    <Link key={p.slug} href={p.href} className={ITEM} onClick={() => setOpen("")}>
      <span className="block text-[15px] leading-[1.3] font-semibold text-ink">
        <LocalText text={p.short} />
      </span>
      <span className="block text-[13px] leading-[1.3] text-pick-meta">{meta}</span>
    </Link>
  );

  let title = "";
  let sub = "";
  if (open === "all") {
    title = t("allProvincesPanel");
    sub = t("provinceCount", { count: total });
  } else if (open === "search") {
    title = t("searchResults");
    sub = t("provinceCount", { count: hits.length });
  } else if (region) {
    title = pickText(region.name, locale);
    sub = t("provinceCount", { count: region.provinces.length });
  }

  return (
    <div
      ref={rootRef}
      className="relative z-40 -mt-1 mb-[22px]"
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setOpen("");
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close();
        }
      }}
      onBlur={(e) => {
        // Keyboard focus moving out of the picker closes it (clicks outside are handled above).
        const next = e.relatedTarget as Node | null;
        if (next && !rootRef.current?.contains(next)) setOpen("");
      }}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <div
          role="group"
          aria-label={t("pickerLabel")}
          className="flex flex-[1_1_auto] flex-wrap gap-2"
        >
          {chips.map((c) => {
            const on = open === c.key;
            const props = {
              ref: (el: HTMLElement | null) => {
                if (el) chipRefs.current.set(c.key, el);
                else chipRefs.current.delete(c.key);
              },
              "aria-expanded": on,
              "aria-controls": on ? panelId : undefined,
              onPointerEnter: (e: ReactPointerEvent<HTMLElement>) => {
                if (e.pointerType === "mouse") setOpen(c.key);
              },
              onPointerDown: () => {
                pointing.current = true;
              },
              onFocus: () => {
                if (!pointing.current) setOpen(c.key);
                pointing.current = false;
              },
              className: cx(
                "flex flex-none cursor-pointer items-center gap-[7px] rounded-full border px-3.5 py-2 text-[13px] max-nav:min-h-11 leading-none font-semibold whitespace-nowrap text-white no-underline hover:text-white",
                on ? "border-kasavu bg-white/14" : "border-chip-line bg-transparent",
              ),
            };
            const content = (
              <>
                {c.label} <span className="font-medium text-chip-count">{c.count}</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 10 6"
                  className={cx("h-1.5 w-[9px] transition-transform", on && "rotate-180")}
                >
                  <path
                    d="M1 1l4 4 4-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </>
            );
            // "All" is a link to the All provinces page; hover or keyboard focus opens its list.
            return c.key === "all" ? (
              <Link
                key={c.key}
                href="/global-network/provinces"
                {...props}
                onClick={() => setOpen("")}
              >
                {content}
              </Link>
            ) : (
              <button key={c.key} type="button" {...props} onClick={() => setOpen(on ? "" : c.key)}>
                {content}
              </button>
            );
          })}
        </div>
        {/* Right after the chips in the DOM, so Tab goes from a chip into its list. */}
        {open && title ? (
          <div
            id={panelId}
            role="region"
            aria-label={title}
            className="absolute inset-x-0 top-full pt-3"
          >
            <div className="rounded-[14px] border-t-5 border-kasavu bg-white px-[26px] pt-[22px] pb-[18px] text-ink shadow-[0_22px_50px_rgb(4_30_24/0.35)] max-tablet:px-[18px]">
              <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="m-0 font-display text-[30px] leading-[1.1] font-semibold text-forest">
                  {title}{" "}
                  <span className="font-sans text-sm leading-none font-semibold text-gold-text">
                    {sub}
                  </span>
                </h2>
                {region ? (
                  <Link
                    href={region.href}
                    className="tap text-[14.5px] leading-none font-semibold text-action no-underline hover:text-gold-text"
                    onClick={() => setOpen("")}
                  >
                    {t("openRegionPage", { region: pickText(region.name, locale) })}
                  </Link>
                ) : null}
              </div>

              {region ? (
                <>
                  {region.provinces.some((p) => p.kerala) ? (
                    <>
                      <div className="mb-3 rounded-[10px] border-[1.5px] border-kasavu bg-kerala-bg px-2.5 pt-3 pb-2">
                        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-3 border-b border-gold-border px-1 pb-2">
                          <p className="m-0 font-display text-xl leading-[1.1] font-semibold text-forest">
                            {th("keralaCouncil")}
                          </p>
                          <p className="m-0 text-[11px] leading-[1.3] font-semibold tracking-[0.12em] text-gold-text uppercase">
                            {t("specialStatusCount", {
                              count: region.provinces.filter((p) => p.kerala).length,
                            })}
                          </p>
                        </div>
                        <div className={GRID}>
                          {region.provinces
                            .filter((p) => p.kerala)
                            .map((p) => item(p, <LocalText text={p.country} />))}
                        </div>
                      </div>
                      <p className="m-0 mx-1 mt-1 mb-1.5 text-[11px] leading-none font-bold tracking-[0.14em] text-gold-muted uppercase">
                        {t("otherRegionProvinces", { region: pickText(region.name, locale) })}
                      </p>
                    </>
                  ) : null}
                  <div className={GRID}>
                    {region.provinces
                      .filter((p) => !p.kerala)
                      .map((p) => item(p, <LocalText text={p.country} />))}
                  </div>
                </>
              ) : null}

              {open === "all" ? (
                <div className="grid max-h-[420px] grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-x-[18px] gap-y-1 overflow-y-auto pr-1.5">
                  {regions.map((r) => (
                    <div key={r.key}>
                      <p className="m-0 mb-1 flex justify-between border-b border-rule-soft px-3 py-2 text-[11px] leading-none font-bold tracking-[0.16em] text-gold-text uppercase">
                        <LocalText text={r.name} />
                        <span>{r.provinces.length}</span>
                      </p>
                      {r.provinces.map((p) => (
                        <Link
                          key={p.slug}
                          href={p.href}
                          className={ITEM}
                          onClick={() => setOpen("")}
                        >
                          <span className="text-[14.5px] leading-[1.3] font-semibold text-ink">
                            <LocalText text={p.short} />
                          </span>
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              ) : null}

              {open === "search" ? (
                <>
                  {hits.length === 0 ? (
                    <p className="m-0 mx-0 mt-1.5 mb-1 text-[14.5px] leading-normal text-muted">
                      {t.rich("noPickerMatch", {
                        query: query.trim(),
                        link: (chunks) => <Link href="/find">{chunks}</Link>,
                      })}
                    </p>
                  ) : null}
                  <div className={GRID}>
                    {hits.map((p) =>
                      item(
                        p,
                        <>
                          <LocalText text={p.country} /> · <LocalText text={p.region} />
                        </>,
                      ),
                    )}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        ) : null}
        <label className="relative min-w-[220px] flex-[0_1_300px] max-[620px]:flex-[1_1_100%]">
          <span className="sr-only">{t("searchProvinces")}</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute top-1/2 left-3.5 size-[15px] -translate-y-1/2 text-gold-light"
          >
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path
              d="M15.5 15.5L21 21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <input
            ref={inputRef}
            type="search"
            value={query}
            aria-controls={open === "search" ? panelId : undefined}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(e.target.value.trim() ? "search" : "");
            }}
            onFocus={() => {
              if (query.trim()) setOpen("search");
            }}
            placeholder={tg("searchProvinceCountryOrCity")}
            className="w-full rounded-full border border-gold-light/60 bg-white/6 py-2.5 max-nav:py-3 pr-3.5 pl-[38px] text-base leading-[1.2] text-white outline-kasavu placeholder:text-white/55 tablet:text-[13.5px]"
          />
        </label>
      </div>
      <p className="m-0 mt-2.5 text-[13px] leading-[1.4] text-hero-help">
        {current ? (
          <>
            {t("viewing", { name: pickText(current, locale) })} ·{" "}
            <Link
              href="/global-network/provinces"
              className="font-semibold text-gold-light underline hover:text-white"
            >
              {t("allProvinces")}
            </Link>
          </>
        ) : (
          t("pickerHelp")
        )}
      </p>
    </div>
  );
}
