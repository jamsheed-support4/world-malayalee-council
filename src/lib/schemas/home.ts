import { z } from "zod";
import { AssetPath, LocalizedText, MapPoint, SafeText, Slug } from "./common.ts";
import { Picture } from "./records.ts";

/** A labelled point on the home world map (country dot or region marker). */
export const MapLabel = z.object({ point: MapPoint, label: LocalizedText }).strict();
export type MapLabel = z.infer<typeof MapLabel>;

/** Home-page-only data from WMC Landing Page.dc.html that no other content type holds. */
export const HomeContent = z
  .object({
    /** Hero banner: wide image, with a portrait crop for phones (820px and below). */
    hero: z.object({ image: Picture, mobile: AssetPath }).strict(),
    map: z
      .object({
        image: AssetPath,
        /** Headquarters marker: the current head office, Carrollton, Texas. */
        hq: MapPoint,
        /** Where WMC was founded in 1995 (New Jersey): a smaller marker. */
        founded: MapPoint,
        /** Regional Council markers, in reference order. */
        regionMarkers: z.array(MapLabel.extend({ regionSlug: Slug })),
        /** Gold dots for countries inside a WMC regional territory. */
        countries: z.array(MapLabel),
      })
      .strict(),
    flagship: z.object({ projectId: Slug, image: Picture }).strict(),
    /** Project ids listed beside the flagship project, in reference order. */
    projectIds: z.array(Slug).min(1),
    /** "Honouring Our Legacy": distinguished former Chairmen and President, WMC's card text. */
    legacy: z
      .array(
        z
          .object({
            personId: Slug,
            /** Name as WMC's card shows it. */
            name: SafeText,
            position: LocalizedText,
            period: LocalizedText,
            photo: AssetPath,
          })
          .strict(),
      )
      .min(1),
  })
  .strict();
export type HomeContent = z.infer<typeof HomeContent>;
