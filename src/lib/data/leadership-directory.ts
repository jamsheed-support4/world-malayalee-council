// The Global Leadership page's data: every post of a term, sorted into the page's sections.
// A pure function of the organisation data, so scripts/leadership-bodies-report.ts builds
// exactly what the page shows. Only type imports from the schemas (Node type stripping).
import type {
  Body,
  CouncilBody,
  LocalizedText,
  Organisation,
  Person,
  Role,
  Term,
} from "../schemas/index.ts";
import {
  deriveBodies,
  GLOBAL_OFFICE_BEARER_ORDER,
  rankIndex,
  rankOf,
  UNIT_LEAD_RANKS,
  isForumWingPost,
  UNIT_ROLE_ORDER,
  unitRankOf,
} from "./leadership-bodies.ts";

export type LeadershipLevel = "global" | "regional" | "provincial";

/** One post in a term, with the body it belongs to and the leadership bodies it counts towards. */
export type Appointment = {
  roleId: string;
  /** null: the post is shown but the holder is unknown (<NeedData />). */
  personId: string | null;
  designation: LocalizedText;
  level: LeadershipLevel;
  /** The body that holds the post (a province, region, council or forum). */
  unit: LocalizedText;
  /** Region (or Kerala Council) and province of the post. */
  region: LocalizedText | null;
  province: LocalizedText | null;
  /** Place of the holder, as the Global Council list shows it. */
  place: LocalizedText | null;
  bodies: CouncilBody[];
  votingRights: boolean;
  note: LocalizedText | null;
  /** Another role of the holder, shown on the Global Office Bearer card only. */
  additionalRole: LocalizedText | null;
};

/** One card: a person (or an unknown holder) and their posts that belong in the section. */
export type DirectoryCard = { key: string; personId: string | null; appointments: Appointment[] };

/** `lead`: how many cards at the start hold a Chairman, President, Secretary or Treasurer post. */
export type DirectoryProvince = {
  id: string;
  name: LocalizedText;
  cards: DirectoryCard[];
  lead: number;
};
export type DirectoryRegion = {
  id: string;
  name: LocalizedText;
  /** The region's (or Kerala Council's) committee, other office bearers and forum wings. */
  regional: DirectoryCard[];
  /** How many `regional` cards at the start are the committee's CPST posts. */
  regionalLead: number;
  provinces: DirectoryProvince[];
};

export type LeadershipDirectory = {
  term: Term;
  /** Every person on the page, once; cards refer to them by id. */
  people: Record<string, Person>;
  officeBearers: DirectoryCard[];
  executiveCouncil: DirectoryCard[];
  cabinet: DirectoryCard[];
  /** Posts outside the three bodies: Advisory Board Chairman, Goodwill Ambassador, Auditor. */
  standalone: DirectoryCard[];
  regions: DirectoryRegion[];
};

type OrganisationData = Pick<
  Organisation,
  "people" | "terms" | "bodies" | "roles" | "roleGroups" | "provinces"
>;

/** Groups appointments into cards, one per person, in the order of each person's first post. */
function toCards(list: Appointment[]): DirectoryCard[] {
  const out: DirectoryCard[] = [];
  const byPerson = new Map<string, DirectoryCard>();
  for (const a of list) {
    const existing = a.personId ? byPerson.get(a.personId) : undefined;
    if (existing) {
      existing.appointments.push(a);
      continue;
    }
    const card = { key: a.personId ?? a.roleId, personId: a.personId, appointments: [a] };
    if (a.personId) byPerson.set(a.personId, card);
    out.push(card);
  }
  return out;
}

export function buildLeadershipDirectory(
  org: OrganisationData,
  termId: string,
): LeadershipDirectory {
  const term = org.terms.find((t) => t.id === termId);
  if (!term) throw new Error(`Unknown term ${termId}`);
  const bodies = new Map(org.bodies.map((b) => [b.id, b]));
  const persons = new Map(org.people.map((p) => [p.id, p]));
  const body = (id: string) => bodies.get(id) as Body;

  /** The region-level body above a body: a region, or the Kerala Council. */
  const regionOf = (b: Body): Body | null => {
    for (let cur: Body | undefined = b; cur; cur = cur.parentId ? body(cur.parentId) : undefined)
      if (cur.type === "region") return cur;
    return null;
  };
  const levelOf = (b: Body): LeadershipLevel =>
    b.type === "province"
      ? "provincial"
      : b.type === "region" || (b.type === "forum" && b.regionSlug !== null)
        ? "regional"
        : "global";

  // Data order: the order of the lists that show the posts (the order WMC gives them).
  const dataOrder = new Map<string, number>();
  for (const g of org.roleGroups)
    for (const e of g.entries)
      if (!dataOrder.has(e.roleId)) dataOrder.set(e.roleId, dataOrder.size);
  // Regions in the order of the bodies, the Kerala Council right after India.
  const regionBodies = org.bodies.filter((b) => b.type === "region");
  const regionOrder = regionBodies.flatMap((r) => (r.parentId === "global-council" ? [r.id] : []));
  for (const k of regionBodies.filter((r) => r.parentId !== "global-council"))
    regionOrder.splice(regionOrder.indexOf(k.parentId!) + 1, 0, k.id);
  const provinceOrder = org.provinces.map((p) => `province-${p.slug}`);

  type Entry = { a: Appointment; role: Role; body: Body; region: Body | null };
  const entries: Entry[] = org.roles
    .filter((r) => r.termId === termId)
    .map((role) => {
      const b = body(role.bodyId);
      const region = regionOf(b);
      const derived = deriveBodies(role, b);
      return {
        role,
        body: b,
        region,
        a: {
          roleId: role.id,
          personId: role.personId,
          designation: role.position,
          level: levelOf(b),
          unit: b.name,
          region: region?.name ?? null,
          province: b.type === "province" ? b.name : null,
          place: role.place,
          bodies: derived.bodies,
          votingRights: derived.votingRights,
          note: role.note ?? null,
          additionalRole: role.additionalRole ?? null,
        },
      };
    });

  const data = (e: Entry) => dataOrder.get(e.role.id) ?? Number.MAX_SAFE_INTEGER;
  const rank = (e: Entry, order: readonly string[]) => rankIndex(order, rankOf(e.role.position.en));
  const officeBearerSort = (x: Entry, y: Entry) =>
    rank(x, GLOBAL_OFFICE_BEARER_ORDER) - rank(y, GLOBAL_OFFICE_BEARER_ORDER) || data(x) - data(y);
  // Regions, Kerala Council and provinces: the CPST order (unitRankOf reads Joint, General
  // Secretary and the other committee spellings). Posts in a forum wing (Women's Forum
  // President, Youth Forum Secretary) are "other posts": after the committee, in data order.
  const unitRank = (e: Entry) =>
    e.body.type === "forum" || isForumWingPost(e.role.position.en)
      ? UNIT_ROLE_ORDER.length
      : rankIndex(UNIT_ROLE_ORDER, unitRankOf(e.role.position.en));
  const unitSort = (x: Entry, y: Entry) => unitRank(x) - unitRank(y) || data(x) - data(y);
  /** Cards from sorted committee entries, and how many CPST cards come first. */
  const unitCards = (list: Entry[]) => {
    const cards = toCards(list.map((e) => e.a));
    const lead = new Set(list.filter((e) => unitRank(e) < UNIT_LEAD_RANKS).map((e) => e.a.roleId));
    return { cards, lead: cards.filter((c) => lead.has(c.appointments[0]!.roleId)).length };
  };

  /** Global posts first (office bearers, then forum heads), then regions and provinces in page order. */
  const position = (e: Entry) =>
    [
      e.a.level === "global" ? (e.a.bodies.includes("office-bearers") ? 0 : 1) : 2,
      e.region ? regionOrder.indexOf(e.region.id) : -1,
      e.body.type === "province" ? provinceOrder.indexOf(e.body.id) : -1,
    ] as const;
  const sectionSort = (x: Entry, y: Entry) => {
    const [lx, rx, px] = position(x);
    const [ly, ry, py] = position(y);
    if (lx !== ly) return lx - ly;
    if (lx === 0) return officeBearerSort(x, y);
    // Global forum heads as the Global Council lists them (Women's Forum, then Youth Forum).
    if (lx === 1) return data(x) - data(y);
    return rx - ry || px - py || unitSort(x, y);
  };
  // Standalone positions in WMC's order: Advisory Board, honorary posts, then the Auditor.
  const STANDALONE_ORDER = ["advisory-board", "global-honorary", "global-council"];
  const standaloneSort = (x: Entry, y: Entry) =>
    STANDALONE_ORDER.indexOf(x.body.id) - STANDALONE_ORDER.indexOf(y.body.id) || data(x) - data(y);
  const section = (name: CouncilBody) =>
    toCards(
      entries
        .filter((e) => e.a.bodies.includes(name))
        .sort(name === "standalone" ? standaloneSort : sectionSort)
        .map((e) => e.a),
    );

  const regions: DirectoryRegion[] = regionOrder.flatMap((id) => {
    const regional = entries
      .filter(
        (e) =>
          e.a.level === "regional" &&
          e.region?.id === id &&
          (e.body.id === id || e.body.type === "forum"),
      )
      .sort(unitSort);
    const provinces = provinceOrder.flatMap((pid) => {
      const p = body(pid);
      if (regionOf(p)?.id !== id) return [];
      const list = entries.filter((e) => e.body.id === pid).sort(unitSort);
      return list.length ? [{ id: pid, name: p.name, ...unitCards(list) }] : [];
    });
    if (!regional.length && !provinces.length) return [];
    const { cards, lead } = unitCards(regional);
    return [{ id, name: body(id).name, regional: cards, regionalLead: lead, provinces }];
  });

  const sections = {
    officeBearers: section("office-bearers"),
    executiveCouncil: section("executive-council"),
    cabinet: section("cabinet"),
    standalone: section("standalone"),
  };
  const people: Record<string, Person> = {};
  const all = [
    ...Object.values(sections).flat(),
    ...regions.flatMap((r) => [...r.regional, ...r.provinces.flatMap((p) => p.cards)]),
  ];
  for (const c of all) if (c.personId) people[c.personId] = persons.get(c.personId) as Person;

  return { term, people, ...sections, regions };
}
