import type { Province, Region } from "@/lib/schemas/index.ts";
import type { PickerRegion } from "./ProvincePicker";

/** The province picker's regions: those that have provinces, in the reference's order. */
export function pickerRegions(regions: Region[], provinces: Province[]): PickerRegion[] {
  return regions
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
}
