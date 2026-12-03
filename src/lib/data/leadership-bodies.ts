// Which leadership bodies a 2026–28 post counts towards (Global Office Bearers, Executive
// Council, Cabinet, or a standalone position outside all three). The By-Laws rules live here and only here;
// `Role.bodiesOverride` records exceptions WMC confirms. Pure functions: no data access.
import type { Body, CouncilBody, Role } from "../schemas/index.ts";

/** Display order of the Global Office Bearers. Posts of the same rank keep the data order. */
export const GLOBAL_OFFICE_BEARER_ORDER = [
  "Chairman",
  "Vice Chairman",
  "President",
  "Vice President",
  "General Secretary",
  "Associate Secretary",
  "Treasurer",
  "Associate Treasurer",
] as const;

/**
 * Display order of posts within a region, Kerala Council or province (the CPST order, owner's
 * request 18 November 2026): Chairman, President, Secretary, Treasurer, then Vice Chairmen,
 * Vice Presidents, Associate / Joint Secretaries, Associate / Joint Treasurers. Rank posts with
 * `unitRankOf`. Other posts (forum representatives, coordinators, members) come after, and posts
 * of the same rank keep the data order.
 */
export const UNIT_ROLE_ORDER = [
  "Chairman",
  "President",
  "Secretary",
  "Treasurer",
  "Vice Chairman",
  "Vice President",
  "Associate Secretary",
  "Associate Treasurer",
] as const;

/**
 * The first four ranks of UNIT_ROLE_ORDER (Chairman, President, Secretary, Treasurer): committee
 * cards show these as their own group, on a row of their own, before the other posts.
 */
export const UNIT_LEAD_RANKS = 4;

export type Rank = (typeof GLOBAL_OFFICE_BEARER_ORDER)[number] | (typeof UNIT_ROLE_ORDER)[number];

/**
 * The rank of a post, for ordering and for the rules below. The label shown is never changed:
 * "Region Chairperson" ranks as Chairman, "Vice President – Organisation" as Vice President,
 * "Women's Forum Secretary" as Secretary. Unknown posts (Auditor, Executive Member) are null.
 */
export function rankOf(position: string): Rank | null {
  const p = position
    .replace(/[’']/g, "'")
    .replace(/^(?:Global |Region |Regional )/i, "")
    .replace(/^(?:Global )?(?:Women's|Youth) Forum /i, "")
    .trim()
    .toLowerCase();
  if (/^vice[ -]?chair\s?(?:man|person|woman)?\b/.test(p)) return "Vice Chairman";
  if (/^chair\s?(?:man|person|woman)?$/.test(p)) return "Chairman";
  if (/^vice presidents?\b/.test(p)) return "Vice President";
  if (/^president$/.test(p)) return "President";
  if (/^general secretary$/.test(p)) return "General Secretary";
  if (/^associate secretar(?:y|ies)$/.test(p)) return "Associate Secretary";
  if (/^secretary$/.test(p)) return "Secretary";
  if (/^associate treasurer$/.test(p)) return "Associate Treasurer";
  if (/^treasurer$/.test(p)) return "Treasurer";
  return null;
}

/**
 * The rank of a post inside a region, council or province, for ordering by UNIT_ROLE_ORDER only
 * (the body rules use `rankOf`). Also reads the spellings committees use: "Joint Secretary" and
 * "Joint Treasurer" as Associate, "General Secretary" as Secretary, "Vice-President", "WMC -
 * Vice Chairman", and a note in brackets ("Treasurer (from Jan 2024 …)", "Vice President (Org)").
 */
export function unitRankOf(position: string): Rank | null {
  const rank = rankOf(
    position
      .replace(/\s*\(.*\)\s*$/, "")
      .replace(/^WMC\s*[-–]\s*/i, "")
      .replace(/\bvice-/i, "vice ")
      .replace(/^joint[ -]/i, "associate "),
  );
  return rank === "General Secretary" ? "Secretary" : rank;
}

/**
 * A forum wing's post held in a committee ("Youth Forum Secretary", "Women Forum Chairperson" in
 * a province's list). In a region, Kerala Council or province committee it is an "other post",
 * after the committee posts in data order, never on the CPST row (Philadelphia, 26 November 2026).
 */
export const isForumWingPost = (position: string) =>
  /^(?:women[’']?s?|youth) forum\b/i.test(position.trim());

/** Index in an order list; unknown ranks sort after every known one. */
export function rankIndex(order: readonly string[], rank: Rank | null): number {
  const i = rank ? order.indexOf(rank) : -1;
  return i === -1 ? order.length : i;
}

/** The Global Auditor: a standalone position, not an Office Bearer (WMC, 18 November 2026). */
const isAuditor = (position: string) => /^(?:global )?auditor$/i.test(position.trim());

// Body ids for posts the By-Laws name but the data does not hold yet. When WMC supplies them,
// add the bodies with these ids (or prefixes) and the rules apply.
const SPECIAL_PROJECTS = /^special-projects?(?:-|$)/;
const COORDINATION_COUNCIL = /^coordination-council-/;
const IWCC = "iwcc";
/** The Global forums whose President and Secretary sit on the Executive Council (By-Laws). */
const GLOBAL_EC_FORUMS: ReadonlySet<string> = new Set(["forum-women", "forum-youth"]);

export type DerivedBodies = { bodies: CouncilBody[]; votingRights: boolean };

/**
 * The By-Laws rules (Art. VII, as WMC's chairman summarised them, 16 November 2026):
 *
 * Executive Council: Global Office Bearers; Special Projects / Programmes Chairpersons appointed
 * by the Global EC; Global Women's and Youth Forum President and Secretary; Regional
 * Chairpersons, Presidents, Secretaries and Treasurers; Kerala Council President, Secretary and
 * Chairperson; Chairpersons and Secretaries of other Coordination Councils; Provincial
 * Presidents; IWCC Chairperson, President and Secretary (without voting rights).
 *
 * Cabinet: Global President, Vice Presidents, General Secretary, Associate Secretary, Treasurer;
 * Regional Presidents, Secretaries and Treasurers; Kerala Council President; Secretaries of
 * other Coordination Councils. Never the Global Chairman or Vice Chairmen for their title alone.
 *
 * Standalone positions (WMC, 18 November 2026): the Advisory Board, honorary posts (Goodwill
 * Ambassador) and the Global Auditor are outside the Office Bearers, Executive Council and
 * Cabinet, and are shown in a section of their own. Regional Vice Chairmen,
 * Vice Presidents and Associates, regional forums, and provincial posts other than President
 * count towards no body.
 */
export function deriveBodies(role: Role, body: Body): DerivedBodies {
  const rank = rankOf(role.position.en);
  const set = new Set<CouncilBody>();
  let votingRights = true;
  const is = (...ranks: Rank[]) => rank !== null && ranks.includes(rank);

  if (body.id === "global-council" && isAuditor(role.position.en)) {
    set.add("standalone");
  } else if (body.id === "global-council") {
    // Every other Global Council post of the term is an Office Bearer.
    set.add("office-bearers").add("executive-council");
    if (is("President", "Vice President", "General Secretary", "Associate Secretary", "Treasurer"))
      set.add("cabinet");
  } else if (body.id === "advisory-board" || body.id === "global-honorary") {
    set.add("standalone");
  } else if (GLOBAL_EC_FORUMS.has(body.id)) {
    // The Global Women's and Youth Forums only (By-Laws); regional forum wings and the
    // specialised (International) forums count towards no body.
    if (is("President", "Secretary")) set.add("executive-council");
  } else if (body.id === "kerala-council") {
    if (is("Chairman", "President", "Secretary")) set.add("executive-council");
    if (is("President")) set.add("cabinet");
  } else if (body.type === "region") {
    if (is("Chairman", "President", "Secretary", "Treasurer")) set.add("executive-council");
    if (is("President", "Secretary", "Treasurer")) set.add("cabinet");
  } else if (body.type === "province") {
    if (is("President")) set.add("executive-council");
  } else if (SPECIAL_PROJECTS.test(body.id)) {
    if (is("Chairman")) set.add("executive-council");
  } else if (COORDINATION_COUNCIL.test(body.id)) {
    if (is("Chairman", "Secretary")) set.add("executive-council");
    if (is("Secretary")) set.add("cabinet");
  } else if (body.id === IWCC) {
    if (is("Chairman", "President", "Secretary")) {
      set.add("executive-council");
      votingRights = false;
    }
  }

  for (const b of role.bodiesOverride?.add ?? []) set.add(b);
  for (const b of role.bodiesOverride?.remove ?? []) set.delete(b);
  return { bodies: [...set], votingRights: role.votingRights ?? votingRights };
}
