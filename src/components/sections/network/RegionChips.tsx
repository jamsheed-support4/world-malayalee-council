import { useTranslations } from "next-intl";
import { LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import type { Region } from "@/lib/schemas/index.ts";

/** The six regions as links under the page links of a region page. */
export function RegionChips({ regions, current }: { regions: Region[]; current: string }) {
  const t = useTranslations("NetworkPage");
  return (
    <nav aria-label={t("regionChips")} className="-mt-1 mb-[18px]">
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {regions.map((r) => {
          const on = r.slug === current;
          return (
            <li key={r.slug}>
              <Link
                href={`/global-network/${r.slug}`}
                aria-current={on ? "page" : undefined}
                className={cx(
                  "inline-block rounded-full border-[1.5px] px-3.5 py-[7px] text-[13px] max-nav:py-[14.5px] leading-none font-semibold whitespace-nowrap no-underline hover:border-kasavu",
                  on
                    ? "border-kasavu bg-kasavu text-forest hover:text-forest"
                    : "border-white/35 bg-transparent text-white hover:text-white",
                )}
              >
                <LocalText text={r.name} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
