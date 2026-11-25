import type { ImageInfo, Province, Region } from "@/lib/schemas/index.ts";
import { getImage } from "./images.ts";
import {
  isForumWingPost,
  rankIndex,
  UNIT_LEAD_RANKS,
  UNIT_ROLE_ORDER,
  unitRankOf,
} from "./leadership-bodies.ts";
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
/** `lead`: how many entries at the start are Chairman, President, Secretary or Treasurer posts. */
export type PictureList = Omit<RoleList, "entries"> & { entries: PictureRole[]; lead: number };

/**
 * A committee as photo cards (region, Kerala Council and province pages): every photo
 * resolved, posts in UNIT_ROLE_ORDER, the CPST order (Chairperson ranks as Chairman);
 * posts of the same rank, and posts outside the order, keep the list's order.
 */
export async function committeeCards(list: RoleList): Promise<PictureList> {
  // A forum wing's own list (Europe Region Forums) ranks its posts; the same post inside a
  // committee is an "other post" (isForumWingPost).
  const rank = (e: RoleList["entries"][number]) =>
    !e.bodyId.startsWith("forum-") && isForumWingPost(e.position.en)
      ? UNIT_ROLE_ORDER.length
      : rankIndex(UNIT_ROLE_ORDER, unitRankOf(e.position.en));
  const ranked = list.entries
    .map((e, i) => ({ e, i, r: rank(e) }))
    .sort((a, b) => a.r - b.r || a.i - b.i);
  const entries = ranked.map(({ e }) => e);
  return {
    ...list,
    lead: ranked.filter(({ r }) => r < UNIT_LEAD_RANKS).length,
    entries: await Promise.all(
      entries.map(async (e) => ({ ...e, image: await getImage(e.photo) })),
    ),
  };
}
