import type { ImageInfo, Province, Region } from "@/lib/schemas/index.ts";
import { getImage } from "./images.ts";
import { getRoleLists, type RoleList } from "./leadership.ts";
import { index, organisation } from "./load.ts";

export async function getRegions(): Promise<Region[]> {
  return organisation.regions;
}

export async function getRegion(slug: string): Promise<Region | null> {
  return index.region.get(slug) ?? null;
}

export type ProvinceFilter = { regionSlug?: string; councilId?: string | null };

export async function getProvinces(filter: ProvinceFilter = {}): Promise<Province[]> {
  return organisation.provinces.filter(
    (p) =>
      (filter.regionSlug === undefined || p.regionSlug === filter.regionSlug) &&
      (filter.councilId === undefined || p.councilId === filter.councilId),
  );
}

export async function getProvince(slug: string): Promise<Province | null> {
  return index.province.get(slug) ?? null;
}

/** A province's committee for a term ("Provincial committee" or "Previous term 2024–26"). */
export async function getProvinceCommittee(slug: string, term: string): Promise<RoleList | null> {
  const [list] = await getRoleLists(`province-${slug}`, term);
  return list ?? null;
}

/**
 * The committee lists on a region page for a term. 2026–28: the regional committee
 * (and India's other office bearers and Executive Committee). 2024–26: the former
 * committees, including regional forum wings and, for India, the Kerala Council.
 */
export async function getRegionCommittee(slug: string, term: string): Promise<RoleList[]> {
  return getRoleLists(`region-${slug}`, term);
}

/** The Kerala Council's committee for a term, wherever the reference lists it. */
export async function getKeralaCouncil(term: string): Promise<RoleList[]> {
  const lists = [
    ...(await getRoleLists("kerala-council", term)),
    ...(await getRoleLists("region-india", term)),
  ];
  return lists.filter(
    (l) => l.entries.length > 0 && l.entries.every((e) => e.bodyId === "kerala-council"),
  );
}

/** A leadership line with its photo resolved, for the photo cards. */
export type PictureRole = RoleList["entries"][number] & { image: ImageInfo | null };
export type PictureList = Omit<RoleList, "entries"> & { entries: PictureRole[] };

/** Resolves the photo of every person in a list. */
export async function withImages(list: RoleList): Promise<PictureList> {
  return {
    ...list,
    entries: await Promise.all(
      list.entries.map(async (e) => ({ ...e, image: await getImage(e.photo) })),
    ),
  };
}
