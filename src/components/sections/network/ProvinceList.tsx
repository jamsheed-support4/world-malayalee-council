import { useTranslations } from "next-intl";
import { LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { PickerRegion } from "./ProvincePicker";

/** "Choose a province": one column per region, as in the reference's All provinces view. */
export function ProvinceList({ regions }: { regions: PickerRegion[] }) {
  const t = useTranslations("NetworkPage");
  const total = regions.reduce((n, r) => n + r.provinces.length, 0);
  return (
    <>
      <div className="mb-[18px] flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="m-0 font-display text-[30px] leading-[1.1] font-semibold text-forest">
          {t("chooseProvince")}{" "}
          <span className="font-sans text-[13px] leading-none font-semibold text-gold-text">
            {t("provincesInRegions", { provinces: total, regions: regions.length })}
          </span>
        </h2>
        <p className="m-0 text-sm leading-[1.4] text-muted">{t("selectProvince")}</p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] items-start gap-4">
        {regions.map((r) => (
          <section
            key={r.key}
            aria-labelledby={`col-${r.key}`}
            className="border border-t-3 border-gold-border border-t-kasavu bg-white"
          >
            <div className="flex items-baseline justify-between gap-2 border-b border-rule-soft px-4 pt-3.5 pb-2.5">
              <h3
                id={`col-${r.key}`}
                className="m-0 font-display text-[22px] leading-[1.1] font-semibold text-forest"
              >
                <LocalText text={r.name} />{" "}
                <span className="font-sans text-xs leading-none font-semibold text-gold-text">
                  {t("provinceCount", { count: r.provinces.length })}
                </span>
              </h3>
              <Link
                href={r.href}
                className="tap flex-none text-[13px] leading-none font-semibold text-action no-underline hover:text-gold-text"
              >
                {t("regionLink")}
              </Link>
            </div>
            <ul className="m-0 list-none px-1.5 pt-1.5 pb-2.5">
              {r.provinces.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={p.href}
                    className="flex w-full min-w-0 items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left no-underline [overflow-wrap:anywhere] hover:bg-cream-warm"
                  >
                    <span>
                      <span className="block text-[14.5px] leading-[1.3] font-semibold text-ink">
                        <LocalText text={p.short} />
                      </span>
                      <span className="block text-[12.5px] leading-[1.3] text-pick-meta">
                        <LocalText text={p.country} />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
