import { z } from "zod";
import { LocalizedText, MapPoint, PartialDate, SafeText, Slug, TermId } from "./common.ts";

/** An activity line, with the person or office credited, when the reference shows one. */
export const Activity = z
  .object({ text: LocalizedText, attribution: SafeText.nullable() })
  .strict();
export type Activity = z.infer<typeof Activity>;

/** One of the six Regional Councils. */
export const Region = z
  .object({
    slug: Slug,
    name: LocalizedText,
    /** Page title, e.g. "Europe Regional Council". null where the reference has no region page text. */
    title: LocalizedText.nullable(),
    /** Territory as printed in the By-Laws. */
    territory: LocalizedText,
    /** Short territory line on the region page. */
    territoryShort: LocalizedText.nullable(),
    intro: LocalizedText.nullable(),
    /** Countries in the territory, used for growth targets. */
    countries: z.array(LocalizedText),
    /** Places (countries and cities, lower case) the community finder matches to this region. */
    places: z.array(SafeText),
    /** Region marker on the Global Network map. */
    mapPosition: MapPoint,
    /** Councils and named units within the region, as the region page lists them. */
    councils: LocalizedText.nullable(),
    /** Where and when the current committee was elected, when the reference says. */
    committeeElected: LocalizedText.nullable(),
    /** Report of the conference that elected the current committee, under the committee. */
    report: z
      .object({ label: LocalizedText, title: LocalizedText, text: LocalizedText })
      .strict()
      .nullable(),
    activities: z.array(Activity),
    /**
     * Terms in which the region is not active (WMC). Its page shows a note instead of the
     * committee, and its empty forum wings are not shown.
     */
    inactiveTerms: z.array(TermId),
  })
  .strict();
export type Region = z.infer<typeof Region>;

export const ProvinceStatus = z.enum(["Active", "Inactive", "Under formation", "Proposed"]);
export type ProvinceStatus = z.infer<typeof ProvinceStatus>;

/** A province (46 in the reference). */
export const Province = z
  .object({
    slug: Slug,
    /** Full name, e.g. "North Texas Province". */
    name: LocalizedText,
    /** Short name, e.g. "North Texas". */
    short: LocalizedText,
    regionSlug: Slug,
    /** Body id of the council the province belongs to inside its region (Kerala Council), or null. */
    councilId: Slug.nullable(),
    country: LocalizedText,
    status: ProvinceStatus,
    /** Search terms (cities, districts) used by the finder; the first five are shown as the area when `areas` is empty. */
    aliases: z.array(SafeText),
    /** Area covered as WMC gave it (shown on the province page); empty where WMC has not. */
    areas: z.array(SafeText),
    activities: z.array(Activity),
    /** Named Provincial Units (Kerala Council provinces); the units count is computed from these. */
    units: z.array(SafeText),
    /** Formed in March–May 2026: its first committee is its current one. */
    formedIn2026: z.boolean(),
    /**
     * Where the 2026–28 committee list comes from: the full committee as supplied by the
     * Global Secretariat, the first committee of a province formed in 2026, the president only,
     * or the president completed by the November 2026 update into a full committee (the
     * previous term is still shown).
     */
    committeeSource: z.enum(["supplied", "first", "presidents", "completed"]),
    /** Date the 2026–28 committee was elected, when the reference gives it. */
    electedOn: PartialDate.nullable(),
    /** Pin on the Global Network map; null where the reference has none. */
    networkPin: MapPoint.nullable(),
    /** Pin on the home page map; null where the reference has none. */
    homePin: MapPoint.nullable(),
  })
  .strict();
export type Province = z.infer<typeof Province>;
