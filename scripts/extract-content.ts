// Extracts content from reference/ (read-only) into typed, validated JSON in src/content/.
// Batch 1: organisation data. Batch 2 (scripts/extract/records.ts): projects, events,
// news, press coverage, milestones and conferences. Batch 3 (scripts/extract/resources.ts
// and messages.ts): gallery, videos, publications, articles, anniversary archives, FAQ,
// By-Laws, form reference data and the message files. Run with `pnpm extract`.
//
// The only changes made to the content are the ones in docs/content-inventory.md §4.
// Each one is written to docs/extraction-log.md.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { format, resolveConfig } from "prettier";
import { join } from "node:path";
import {
  AboutContent,
  type Affiliate,
  type Body,
  type BodyType,
  type Forum,
  HomeContent,
  type ForumRegionalWing,
  GovernanceContent,
  type LocalizedText,
  Organisation,
  type Person,
  type PersonProfile,
  SiteContent,
  type Province,
  type Region,
  type Role,
  type RoleGroup,
  type Term,
} from "../src/lib/schemas/index.ts";
import {
  alignName,
  cleanText,
  knownOrNull,
  localized,
  localizedOrNull,
  NAME_ALIGN,
  log,
  nameCore,
  note,
  setDictionary,
  slugify,
} from "./extract/clean.ts";
import { type PhotoSlot, type Sighting, writePhotoCheck } from "./extract/photo-check.ts";
import { extractRecords } from "./extract/records.ts";
import { buildMessages, GENERATED_NAMESPACES } from "./extract/messages.ts";
import { ML_CONTENT_DRAFTS, ML_MESSAGE_DRAFTS } from "./extract/ml-drafts.ts";
import { extractResources } from "./extract/resources.ts";
import { extractHome } from "./extract/home.ts";
import { extractAbout, extractGovernance } from "./extract/pages.ts";
import {
  AREA_SEARCH_SPELLINGS,
  EUROPE_ACTIVITIES,
  EUROPE_AREAS,
  EUROPE_INTRO,
  EUROPE_REGION,
} from "./extract/supplied-europe.ts";
import { INACTIVE_REGION_TERMS } from "./extract/supplied-regions.ts";
import { pageLiteral, pageScript, readReference, REFERENCE, runAssets } from "./extract/sources.ts";
import {
  BRAMPTON,
  GLOBAL_AFTER_CPST,
  GLOBAL_STANDALONE_LIST,
  HONORARY_BODY,
  SUPPLIED_ADDITIONAL_ROLES,
  SUPPLIED_APPOINTMENTS,
  SUPPLIED_FORUM_CARDS,
  SUPPLIED_FORUM_MEMBERS,
  SUPPLIED_FORUM_NAMES,
  SUPPLIED_PLACES,
  SUPPLIED_FORUM_WINGS,
  SUPPLIED_GROUPS,
  SUPPLIED_PHOTO_DIR,
  SUPPLIED_PHOTO_ONLY,
  SUPPLIED_PHOTO_FILE,
  SUPPLIED_PROFILES,
} from "./extract/supplied-leadership.ts";
import {
  FORMER_LEADER_PERSON_ID,
  FORMER_LEADERS,
  GENERAL_SECRETARIES_TERM,
  LEGACY_CARDS,
} from "./extract/supplied-legacy.ts";

const ROOT = join(import.meta.dirname, "..");
const CONTENT = join(ROOT, "src", "content");

const GN = "WMC Global Network.dc.html";
const GOV = "WMC Governance.dc.html";
const LP = "WMC Landing Page.dc.html";
const FO = "WMC Forums.dc.html";

type LT = LocalizedText;
type Row2 = [string, string];
type Row3 = [string, string, string];

// ---------------------------------------------------------------- Sources

const mlWindow = runAssets(["assets/wmc-ml-dict.js"]);
const dictionary = new Map<string, string>();
for (const part of (mlWindow.WMC_ML_PENDING ?? []) as Array<Record<string, string>>) {
  for (const [en, ml] of Object.entries(part)) dictionary.set(en.replace(/\s+/g, " ").trim(), ml);
}
setDictionary(dictionary);

type Unit = { ob: string[][]; acts: string[][] };
type NetProvince = {
  short: string;
  name: string;
  region: string;
  country: string;
  council: string;
  status: Province["status"];
  aliases: string;
  prev: string[][];
  acts: string[][];
};
const network = runAssets([
  "assets/wmc-finder.js",
  "assets/wmc-units.js",
  "assets/wmc-network.js",
]) as {
  WMC_UNITS: Record<string, Unit>;
  WMC_FINDER: { territory: Record<string, string> };
  WMC_NETWORK: {
    regions: Array<{ key: string; name: string; territory: string }>;
    provinces: NetProvince[];
  };
};
const UNITS = network.WMC_UNITS;
const NET = network.WMC_NETWORK;

const MP = (f: string) => "assets/opt/members/" + f + ".jpg";
const gn = <T>(marker: string) => pageLiteral<T>(GN, marker, { MP });
const gov = <T>(marker: string) => pageLiteral<T>(GOV, marker);
const P = (role: string, name: string, region: string) => [role, name, region];
const L = (post: string, name: string, region?: string) => ({ post, name, region: region || "" });

const REGION_SLUG: Record<string, string> = {
  America: "america",
  Europe: "europe",
  "Middle East": "middle-east",
  India: "india",
  "Far East & Australia": "far-east-australia",
  Africa: "africa",
};
const regionSlug = (name: string): string => {
  const slug = REGION_SLUG[name];
  if (!slug) throw new Error(`Unknown region ${name}`);
  return slug;
};

// ---------------------------------------------------------------- Photos

const PH_GOV = gov<Record<string, string>>("const PH =");
const PHOTO_MAPS: Array<Record<string, string>> = [
  pageLiteral<Record<string, string>>(LP, "const PHOTOS ="),
  gn<Record<string, string>>("const PHOTOS ="),
  Object.fromEntries(
    Object.entries(PH_GOV).map(([n, f]) => [
      n,
      "assets/opt/leaders/" + (f.includes(".") ? f : f + ".webp"),
    ]),
  ),
];
// The Global Network page also matches photos by a loose key (titles and punctuation dropped).
const PKEY = (s: string) =>
  s
    .toLowerCase()
    .replace(/\b(dr|adv|prof|shri|smt)\.?\s+/g, "")
    .replace(/[^a-z0-9]+/g, "");
const PIDX = Object.fromEntries(Object.entries(PHOTO_MAPS[1]!).map(([k, v]) => [PKEY(k), v]));
const missingPhotos = new Set<string>();
const MAP_LABELS = ["home page photos", "Global Network photos", "Governance photos"];

/** Picks a person's one photo, and says how it was matched (for docs/photo-check.md). */
function photoFor(names: string[], hint?: string): { path: string; via: string } | null {
  const candidates: Array<[string | undefined, string]> = [
    [hint, "photo given in the list"],
    ...names.flatMap((n) =>
      PHOTO_MAPS.map(
        (m, i) => [m[n], `${MAP_LABELS[i]}, name "${n}"`] as [string | undefined, string],
      ),
    ),
    ...names.map(
      (n) =>
        [PIDX[PKEY(n)], `Global Network loose match (titles and punctuation ignored), "${n}"`] as [
          string | undefined,
          string,
        ],
    ),
  ];
  for (const [c, via] of candidates) {
    if (!c) continue;
    if (existsSync(join(REFERENCE, c))) return { path: c, via };
    missingPhotos.add(c);
  }
  return null;
}

// What the reference itself shows in each photo slot, to compare with the one photo per person.
const LANDING_PHOTOS = PHOTO_MAPS[0]!;
const GN_PHOTOS = PHOTO_MAPS[1]!;
const GOV_PHOTOS = PHOTO_MAPS[2]!;
/** The Global Network page's lookup: exact name, then the loose key. */
const gnLookup = (n: string) => GN_PHOTOS[n] ?? PIDX[PKEY(n)] ?? null;
type PhotoSlotSpec = { page: string; ref: (raw: string) => string | null };
const photoSlots: PhotoSlot[] = [];

// ---------------------------------------------------------------- Registries

const people = new Map<string, Person>();
const bodies = new Map<string, Body>();
const roles: Role[] = [];
const profiles: PersonProfile[] = [];
const groups = new Map<string, RoleGroup>();
const seatIndex = new Map<string, Role>();
const roleGroups = new Map<string, Set<string>>();

/** How each person's photo was matched, and every place a name was read (for docs/photo-check.md). */
const photoVia = new Map<string, string>();
const sightings: Sighting[] = [];

/** Two spellings shown for the same person in two 2026–28 places (inventory §2B). */
const SAME_PERSON: Record<string, string> = {};

/** Person ids kept when the displayed name changed (WMC, 19, 21, 22, 23, 24 and 30 November, 2 December 2026). */
const PERSON_ID: Record<string, string> = {
  "Jinu M Jacob": "jinu-jacob",
  "Jose Kumpiluvelil": "jose-kumbiluvelil",
  "Georgy Mohan": "mohan-george",
  "Reshma Puthan": "reshma-puthen",
  "Ancy Thalachelloor": "ancy-thalachalloor",
  "Prof. Sam Luke Mannikarottu": "sam-mannikarottu",
  "A.M. Shareef Anchal": "a-m-shareef",
  "Shabu Mustafa": "shabu-musthafa",
  "Unnikrishnan V A": "unnikrishnan",
  "Dr. Shaiju D. Alfi": "shaiju-david-alfi",
  "Dr. K. Gopinath Menon": "k-gopinath-menon",
  "Dr. Anand R. Nair": "anand-r-nair",
  "Dr. V. S. Jayakumar": "v-s-jayakumar",
  ...FORMER_LEADER_PERSON_ID,
};

/**
 * Photos set by project decision, overriding the reference's lookup. null: no photo (initials).
 * Anil Thalavady: the reference maps him to anil-placheril.jpg, which is probably Anil Placheril,
 * the Ras Al Khaimah president 2024–26 and 2026–28 (docs/follow-ups.md, Done, item 1).
 */
const PHOTO_OVERRIDES: Record<string, string | null> = {
  "Anil Thalavady": null,
};

/** Returns the person id and the name the list shows when it differs from the person's name. */
function person(
  raw: string | null | undefined,
  where: string,
  photo?: string,
): { id: string | null; shown?: string; raw?: string } {
  const known = knownOrNull(raw, where);
  if (!known) return { id: null };
  const shownName = alignName(known, where);
  // A bracket after the name stays in the list that shows it. It only joins two names into one
  // person for "(late)"/"(Interim)", or when the name before it is in the inventory's same-person
  // table (e.g. "V Kesavan (Supdt of Police Retd)"). "Joseph Mathew (Sijo)" stays its own person.
  const bracket = known.match(/^(.*?)\s+\(([^)]*)\)$/);
  const joins = bracket && (/^(late|Interim)$/.test(bracket[2]!) || bracket[1]! in NAME_ALIGN);
  const name =
    SAME_PERSON[shownName] ?? (joins ? shownName.replace(/\s+\([^)]*\)$/, "") : shownName);
  let p = people.get(name);
  if (!p) {
    let id = PERSON_ID[name] ?? slugify(nameCore(name));
    for (let n = 2; [...people.values()].some((x) => x.id === id); n++)
      id = `${slugify(nameCore(name))}-${n}`;
    const override = Object.hasOwn(PHOTO_OVERRIDES, name) ? PHOTO_OVERRIDES[name] : undefined;
    const found =
      override === undefined
        ? photoFor([name, known, shownName], photo)
        : override && { path: override, via: "project decision (docs/follow-ups.md item 1)" };
    if (override !== undefined) {
      note(
        "photo: project decision",
        `person ${name}`,
        photoFor([name, known, shownName], photo)?.path ?? "none",
        override ?? "none (initials)",
      );
    }
    p = { id, name, photo: found ? found.path : null };
    if (found) photoVia.set(id, found.via);
    people.set(name, p);
  } else if (!p.photo && photo) {
    const found = photoFor([], photo);
    p.photo = found?.path ?? null;
    if (found) photoVia.set(p.id, found.via);
  }
  sightings.push({ personId: p.id, raw: known, where });
  return { id: p.id, shown: shownName !== name ? shownName : undefined, raw: known };
}

function body(
  id: string,
  type: BodyType,
  name: string,
  parentId: string | null,
  refs: Partial<Pick<Body, "regionSlug" | "provinceSlug" | "forumSlug">> = {},
): string {
  if (!bodies.has(id)) {
    bodies.set(id, {
      id,
      type,
      name: localized(name, `body ${id}`),
      parentId,
      regionSlug: refs.regionSlug ?? null,
      provinceSlug: refs.provinceSlug ?? null,
      forumSlug: refs.forumSlug ?? null,
    });
  }
  return id;
}

function group(id: string, title: string, shownOn: string, termId: string | null): RoleGroup {
  let g = groups.get(id);
  if (!g) {
    g = { id, title: localized(title, `group ${id}`), shownOn, termId, entries: [] };
    groups.set(id, g);
  }
  return g;
}

type ListOptions = {
  bodyId: string;
  termId: string | null;
  name: string | null | undefined;
  position: string;
  place?: string | null;
  period?: string | null;
  note?: LT | null;
  photo?: string;
  /** Position stored on the seat when the list's label is a list-specific one (e.g. an ordinal). */
  seatPosition?: string;
  /** Photo slots the reference shows for this line, with the lookup it uses there. */
  slots?: PhotoSlotSpec[];
  /** Person id, for a supplied line whose name another person also has. */
  personId?: string;
};

/**
 * Adds one line to a list. A person who already holds a seat in the same body and
 * term from another list is the same seat (e.g. Global Council and forum page).
 */
function list(g: RoleGroup, o: ListOptions): void {
  const where = `${g.id} · ${o.position}`;
  const who: ReturnType<typeof person> = o.personId
    ? { id: o.personId }
    : person(o.name, where, o.photo);
  const position = localized(o.position, where);
  const place = localizedOrNull(o.place, where);
  const key = `${o.bodyId}|${o.termId}|${who.id}`;
  // Historical posts have no term, so they are never merged (a chair and a president are two seats).
  const mergeable = !!who.id && o.termId !== null;
  let role = mergeable ? seatIndex.get(key) : undefined;
  if (role && roleGroups.get(role.id)?.has(g.id)) role = undefined;
  if (!role) {
    role = {
      id: `${o.bodyId}-${o.termId ?? "past"}-${roles.filter((r) => r.bodyId === o.bodyId && r.termId === o.termId).length + 1}`,
      bodyId: o.bodyId,
      termId: o.termId,
      personId: who.id,
      position: o.seatPosition ? localized(o.seatPosition, where) : position,
      place,
      period: localizedOrNull(o.period, where),
      ...(o.note !== undefined ? { note: o.note } : {}),
    };
    roles.push(role);
    if (mergeable) seatIndex.set(key, role);
  }
  if (!roleGroups.has(role.id)) roleGroups.set(role.id, new Set());
  roleGroups.get(role.id)!.add(g.id);
  g.entries.push({ roleId: role.id, position, place, ...(who.shown ? { name: who.shown } : {}) });
  if (who.id && who.raw) {
    for (const s of o.slots ?? []) {
      photoSlots.push({
        page: s.page,
        list: g.id,
        personId: who.id,
        raw: who.raw,
        ref: s.ref(who.raw),
      });
    }
  }
}

/** "Biju Joseph, Raju Kunnakkatt" or "A and B": one seat per person, same post. */
function splitNames(names: string): string[] {
  return names
    .split(/,\s*|\s+and\s+/)
    .map((n) => n.trim())
    .filter(Boolean);
}

const termOf = (label: string): string | null => {
  const m = label.match(/(\d{4})[–-](\d{2})/);
  return m ? `${m[1]}-${m[2]}` : null;
};

// ---------------------------------------------------------------- Terms and bodies

const terms: Term[] = [
  { id: "2026-28", label: "2026–28", start: 2026, end: 2028, current: true },
  { id: "2024-26", label: "2024–26", start: 2024, end: 2026, current: false },
];

body("global-council", "global", "Global Council", null);
body("advisory-board", "committee", "Advisory Board", "global-council");
body("election-commission", "committee", "Nomination and Election Commission", "global-council");
body("dallas-2026-committee", "committee", "Dallas 2026 organising committee", "global-council");
for (const r of NET.regions) {
  const slug = regionSlug(r.name);
  body(`region-${slug}`, "region", `${r.name} Regional Council`, "global-council", {
    regionSlug: slug,
  });
}
body("kerala-council", "region", "Kerala Council", "region-india", { regionSlug: "india" });

// ---------------------------------------------------------------- Forums (bodies first; content below)

const FORUM_SLUG: Record<string, string> = { health: "health-medical", arts: "art-culture" };
type RawForum = {
  key: string;
  name: string;
  short: string;
  core?: boolean;
  purpose: string;
  about?: string;
  objectives?: string[];
  motto?: string;
  president: string;
  secretary?: string;
  region: string;
  photo: string;
  lead?: Array<{ term: string; rows: Array<{ post: string; name: string; region: string }> }>;
  acts?: Row2[];
  actsTitle?: string;
  services?: Row2[];
  plans?: string[];
  regional?: Array<{
    name: string;
    lead?: Array<{ post: string; name: string; region: string }>;
    text?: string;
    itemsTitle?: string;
    items?: Row2[];
  }>;
  provincial?: Row2[];
};
const RAW_FORUMS = pageLiteral<RawForum[]>(FO, "const F =", { L });
const forumSlug = (key: string) => FORUM_SLUG[key] ?? key;
for (const f of RAW_FORUMS) {
  const slug = forumSlug(f.key);
  body(`forum-${slug}`, "forum", f.name, "global-council", { forumSlug: slug });
}
const forumWing = (forum: "women" | "youth", region: string, name: string) => {
  const slug = regionSlug(region);
  return body(`forum-${forum}-${slug}`, "forum", name, `region-${slug}`, {
    forumSlug: forum,
    regionSlug: slug,
  });
};
const forumPhoto = (f: string) =>
  f ? "assets/opt/leaders/" + (f.includes(".") ? f : f + ".webp") : undefined;

// ---------------------------------------------------------------- Global Council 2026–28

const principal = pageLiteral<Row3[]>(LP, "const PRINCIPAL =", { P });
const executive = pageLiteral<Row3[]>(LP, "const EXECUTIVE =", { P });
const forumHeads = pageLiteral<Row3[]>(LP, "const FORUM_HEADS =", { P });
const govStatic = gov<Array<[string, Row3[]]>>("const STATIC =");
if (
  JSON.stringify(govStatic.map(([, rows]) => rows)) !==
  JSON.stringify([principal, executive, forumHeads])
) {
  throw new Error("Global Council 2026–28 differs between the home page and Governance");
}
const globalBody = (position: string) =>
  /^Women'?’?s Forum/i.test(position)
    ? "forum-women"
    : /^Youth Forum/i.test(position)
      ? "forum-youth"
      : "global-council";

govStatic.forEach(([title, rows]) => {
  const g = group(`global-council-2026-28-${slugify(title)}`, title, "global-council", "2026-28");
  for (const [position, name, place] of rows)
    list(g, {
      bodyId: globalBody(position),
      termId: "2026-28",
      name,
      position,
      place,
      slots: [
        { page: "Home: Global Council", ref: (n) => LANDING_PHOTOS[n] ?? null },
        { page: "Governance: Current leadership", ref: (n) => GOV_PHOTOS[n] ?? null },
      ],
    });
});

// ---------------------------------------------------------------- Past leadership

{
  const g = group("global-council-2024-26", "Global Council 2024–26", "global-council", "2024-26");
  for (const [position, name, place] of gov<Row3[]>("const PAST_2426 =")) {
    const bodyId = /Chief NEC/.test(position)
      ? "election-commission"
      : /Advisory Board/.test(position)
        ? "advisory-board"
        : globalBody(position);
    list(g, { bodyId, termId: "2024-26", name, position, place });
  }
}
// Former Chairpersons, Presidents and General Secretaries: WMC's official list (2 December 2026,
// scripts/extract/supplied-legacy.ts) replaces the reference's CHAIRS and PRESIDENTS lists.
{
  const shown = (rows: string[][]) =>
    rows.map(([, name, place, period]) =>
      [name, place, period].filter((v) => v && v !== "-").join(", "),
    );
  const reference: Record<string, string[]> = {
    "global-chairpersons": shown(gov<string[][]>("const CHAIRS =")),
    "global-presidents": shown(gov<string[][]>("const PRESIDENTS =")),
  };
  for (const { id, title, seat, lines } of FORMER_LEADERS) {
    const g = group(id, title, "global-council", null);
    lines.forEach((line, i) => {
      const options = {
        bodyId: "global-council",
        termId: null,
        position: String(i + 1),
        seatPosition: seat,
        place: line.place,
        period: line.period,
      };
      list(g, { ...options, name: line.name });
      if (line.with) {
        // A second holder on the same line: their own seat, listed with the first.
        list(g, { ...options, name: line.with });
        const co = g.entries.pop()!;
        g.entries.at(-1)!.with = [co.roleId];
      }
    });
    const after = lines.map((l) =>
      [l.with ? `${l.name} / ${l.with}` : l.name, l.place, l.period].filter(Boolean).join(", "),
    );
    note(
      "supplied: former leaders list (WMC, 2 December 2026)",
      `role group ${id}`,
      reference[id]?.join("; ") ?? "",
      after.join("; "),
    );
  }
}

// ---------------------------------------------------------------- Dallas 2026, NEC, Advisory Board

{
  const g = group(
    "dallas-2026-committee",
    "Dallas 2026 organising committee",
    "dallas-2026-committee",
    null,
  );
  for (const [position, name] of gov<Row2[]>("const DALLAS =")) {
    list(g, { bodyId: "dallas-2026-committee", termId: null, name, position });
  }
}

const govScript = pageScript(GOV);
{
  const nec = govScript.match(/\[\['Chief NEC', '([^']+)', '([^']+)'\]\]\.concat\(REGIONS/);
  if (!nec) throw new Error("NEC card not found");
  note("poster note → <NeedData />", "election-commission · Chief NEC", nec[2]!, "null");
  const g = group(
    "election-commission-2026-28",
    "Nomination and Election Commission",
    "election-commission",
    "2026-28",
  );
  list(g, {
    bodyId: "election-commission",
    termId: "2026-28",
    name: nec[1],
    position: "Chief NEC",
    note: null,
    slots: [{ page: "Governance: Election Commission", ref: (n) => GOV_PHOTOS[n] ?? null }],
  });
  for (const region of gov<string[]>("const REGIONS =")) {
    list(g, {
      bodyId: "election-commission",
      termId: "2026-28",
      name: null,
      position: "Regional member",
      place: region,
    });
  }
}

{
  const advisoryPhoto =
    readReference(GOV).match(
      /aria-label="[^"]+" style="[^"]*background-image:url\('([^']+)'\)[^"]*"><\/span>\s*<span><span[^>]*>Chairman, Advisory Board/,
    )?.[1] ?? null;
  const html = readReference(GOV).replace(/ style="[^"]*"/g, "");
  const card = html.match(
    /<span>Chairman, Advisory Board<\/span><span>([^<]+)<\/span><span><span>([^<]+)<\/span>/,
  );
  const para = html.match(/<p>([^<]*is not on the official 2026–28 poster[^<]*)<\/p>/);
  const expected =
    "Gopala Pillai is not on the official 2026–28 poster; the Chairman will be shown as confirmed once the Secretariat approves. Previous term 2024–26: Chairman James John (Middle East – Bahrain). Jolly Thadathil is a former Advisory Board Chairman. Source: WMC records.";
  if (!card || !para || para[1] !== expected)
    throw new Error("Advisory Board text changed; review the extractor");
  note(
    "poster note → <NeedData />",
    "advisory-board · Chairman",
    "Gopala Pillai is not on the official 2026–28 poster;",
    "null",
  );
  note(
    "designer note removed",
    "advisory-board · Chairman",
    "the Chairman will be shown as confirmed once the Secretariat approves.",
    "",
  );

  const now = group("advisory-board-2026-28", "Advisory Board", "advisory-board", "2026-28");
  list(now, {
    bodyId: "advisory-board",
    termId: "2026-28",
    name: card[1],
    position: "Chairman, Advisory Board",
    place: card[2],
    note: null,
    slots: [{ page: "Governance: Advisory Board card", ref: () => advisoryPhoto }],
  });
  const prev = group(
    "advisory-board-2024-26",
    "Previous term 2024–26",
    "advisory-board",
    "2024-26",
  );
  list(prev, {
    bodyId: "advisory-board",
    termId: "2024-26",
    name: "James John",
    position: "Chairman",
    place: "Middle East – Bahrain",
  });
  const former = group(
    "advisory-board-former",
    "Former Advisory Board Chairman",
    "advisory-board",
    null,
  );
  list(former, {
    bodyId: "advisory-board",
    termId: null,
    name: "Jolly Thadathil",
    position: "Chairman",
  });
}

// ---------------------------------------------------------------- Regions

const gnScript = pageScript(GN);
const RG = gn<Record<string, [string, string, string]>>("const RG =");
const REGION_XY = gn<Record<string, [number, number]>>("const REGION_XY =");
const TERR = gn<Record<string, string[]>>("const TERR_COUNTRIES =");
const REGION_UNIT: Record<string, string> = {
  America: "America Region",
  Europe: "Europe Region",
  "Middle East": "Middle East Region",
  India: "India Region",
};
const keralaUnits = gnScript.match(/'(Kerala Council: four provinces[^']+)'/)?.[1];
const indiaElected = gnScript.match(
  /'(Elected at the India Region Biennial Conference[^.]+\.)/,
)?.[1];
if (!keralaUnits || !indiaElected) throw new Error("India region text not found");

// The India page's report of the conference that elected the 2026–28 committee.
const indiaReport =
  /<article[^>]*><p[^>]*>([^<]+)<\/p><h3[^>]*>([^<]+)<\/h3><p[^>]*>([^<]+)<\/p><\/article>/.exec(
    readReference(GN).replace(/>\s+</g, "><"),
  );
if (!indiaReport) throw new Error("India region conference report not found");

// Kerala Council Provincial Units, listed by province in the India region text
// ("South Kerala (6): Thiruvananthapuram, …."). The units count is computed from these
// records (project decision, 10 November 2026), not taken from a fixed figure.
const KERALA_UNITS = new Map<string, string[]>();
for (const m of keralaUnits.matchAll(/([A-Z][A-Za-z ]*?Kerala) \((\d+)\): ([^.]+)\./g)) {
  const units = m[3]!.split(/,\s*/).map((u) => u.trim());
  if (units.length !== Number(m[2]))
    throw new Error(`${m[1]}: ${m[2]} units listed as ${units.length}`);
  KERALA_UNITS.set(m[1]!, units);
}
const keralaUnitCount = [...KERALA_UNITS.values()].reduce((n, u) => n + u.length, 0);
const statedUnits = /(\d+) named units/.exec(keralaUnits)?.[1];
if (KERALA_UNITS.size !== 4 || Number(statedUnits) !== keralaUnitCount)
  throw new Error(`Kerala units: text says ${statedUnits}, records give ${keralaUnitCount}`);
/** "20 named units" → "{unitsInKerala} named units": the page fills in the computed count. */
const unitsToken = (text: string, where: string) => {
  const out = text.replace(`${keralaUnitCount} named units`, "{unitsInKerala} named units");
  note("figure computed from the unit records", where, text, out);
  return out;
};

const activities = (acts: string[][] | undefined, where: string) =>
  (acts ?? []).map((a, i) => ({
    text: localized(a[0]!, `${where} activity ${i + 1}`),
    attribution: a[1] ? cleanText(a[1], `${where} activity ${i + 1} attribution`) : null,
  }));

const regions: Region[] = NET.regions.map((r) => {
  const slug = regionSlug(r.name);
  const where = `region ${slug}`;
  const territory = r.territory.replace(/\s*\[[^\]]*\]\s*$/, "");
  note("designer note removed", `${where} territory`, r.territory, territory);
  const rg = RG[r.name];
  const xy = REGION_XY[r.name];
  if (!xy) throw new Error(`No map position for ${r.name}`);
  for (const t of INACTIVE_REGION_TERMS[slug] ?? [])
    note(
      "supplied: region not active in the term (WMC)",
      `${where} status`,
      "Active",
      `not active ${t}`,
    );
  return {
    slug,
    name: localized(r.name, where),
    title: rg ? localized(rg[0], where) : null,
    territory: localized(territory, where),
    territoryShort: rg ? localized(rg[1], where) : null,
    intro: rg ? localized(rg[2], where) : null,
    countries: (TERR[r.name] ?? []).map((c) => localized(c, where)),
    places: (network.WMC_FINDER.territory[r.name] ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    mapPosition: { x: xy[0], y: xy[1] },
    councils: slug === "india" ? { en: unitsToken(keralaUnits, `${where} councils`) } : null,
    committeeElected: slug === "india" ? localized(indiaElected, where) : null,
    report:
      slug === "india"
        ? {
            label: localized(indiaReport[1]!, `${where} report`),
            title: localized(indiaReport[2]!, `${where} report`),
            text: localized(indiaReport[3]!, `${where} report`),
          }
        : null,
    activities: activities(REGION_UNIT[r.name] ? UNITS[REGION_UNIT[r.name]!]?.acts : [], where),
    inactiveTerms: [...(INACTIVE_REGION_TERMS[slug] ?? [])],
  };
});

// Regional committee 2026–28
const REG2628 = gn<Record<string, Row3[]>>("const REG2628 =");
for (const [name, rows] of Object.entries(REG2628)) {
  const slug = regionSlug(name);
  const g = group(`region-${slug}-2026-28`, "Regional committee", `region-${slug}`, "2026-28");
  for (const [position, person, place] of rows) {
    list(g, {
      bodyId: `region-${slug}`,
      termId: "2026-28",
      name: person,
      position,
      place: place || null,
      slots: [{ page: "Global Network: Regional committee cards", ref: gnLookup }],
    });
  }
}
{
  // The India page shows rows 5–8 of the full committee as "Other office bearers";
  // rows 1–4 are the same seats as the regional committee cards.
  const IND2628 = gn<Row2[]>("const IND2628 =");
  const others = group(
    "region-india-2026-28-other",
    "Other office bearers",
    "region-india",
    "2026-28",
  );
  for (const [position, names] of IND2628.slice(4)) {
    const bodyId = /^Women’s Forum/.test(position)
      ? forumWing("women", "India", "India Region Women’s Forum")
      : /^Youth Forum/.test(position)
        ? forumWing("youth", "India", "India Region Youth Forum")
        : "region-india";
    for (const name of splitNames(names))
      list(others, { bodyId, termId: "2026-28", name, position });
  }
  const ec = group(
    "region-india-2026-28-executive",
    "Executive Committee members",
    "region-india",
    "2026-28",
  );
  for (const name of gn<string[]>("const IND_EC =")) {
    list(ec, {
      bodyId: "region-india",
      termId: "2026-28",
      name,
      position: "Executive Committee member",
    });
  }
  const kc = group(
    "kerala-council-2026-28",
    "Kerala Council committee",
    "kerala-council",
    "2026-28",
  );
  for (const [position, name, photo] of gn<Row3[]>("kcCards:")) {
    list(kc, {
      bodyId: "kerala-council",
      termId: "2026-28",
      name,
      position,
      photo: photo || undefined,
      slots: [{ page: "Global Network: Kerala Council cards", ref: (n) => photo || gnLookup(n) }],
    });
  }
}

// Former committees 2024–26
const FORMER2426 = gn<Record<string, Array<[string, Row2[]]>>>("const FORMER2426 =");
for (const [regionName, regionGroups] of Object.entries(FORMER2426)) {
  const slug = regionSlug(regionName);
  for (const [title, rows] of regionGroups) {
    const g = group(`region-${slug}-2024-26-${slugify(title)}`, title, `region-${slug}`, "2024-26");
    for (const [position, names] of rows) {
      const bodyId =
        title === "Kerala Council"
          ? "kerala-council"
          : /Women’s Forum/.test(title) || /^Women’s Forum/.test(position)
            ? forumWing("women", regionName, `${regionName} Region Women’s Forum`)
            : /^Youth Forum/.test(position)
              ? forumWing("youth", regionName, `${regionName} Region Youth Forum`)
              : `region-${slug}`;
      for (const name of splitNames(names)) list(g, { bodyId, termId: "2024-26", name, position });
    }
  }
}

// ---------------------------------------------------------------- Provinces

const rawCoords = JSON.parse(readReference("assets/province-coords.json")) as Record<
  string,
  [number, number]
>;
// province-coords.json names 8 of its 43 provinces differently from the province list,
// so the reference's lookup by short name misses them. The inventory counts 43 pins.
const COORD_NAMES: Record<string, string> = {
  "Southern Alberta": "Alberta",
  Germany: "German",
  "Baden-Württemberg": "Baden Württemberg",
  "United Kingdom": "UK",
  "Northwest UK": "UK North West",
  Cork: "Cork Ireland",
  "North Central": "North Central Kerala",
  Mysore: "Mysuru",
};
const coords: Record<string, [number, number]> = {};
for (const [name, xy] of Object.entries(rawCoords)) {
  const short = COORD_NAMES[name] ?? name;
  if (short !== name) note("map pin name matched to province", "province-coords.json", name, short);
  if (coords[short]) throw new Error(`Two pins for ${short}`);
  coords[short] = xy;
}
const homePins = new Map<string, { x: number; y: number }>();
for (const m of readReference(LP).matchAll(
  /data-cdot="" title="([^"]+)" style="[^"]*left:([\d.]+)%;top:([\d.]+)%/g,
)) {
  homePins.set(m[1]!.replace(/&amp;/g, "&"), { x: Number(m[2]), y: Number(m[3]) });
}
const PRES2628 = gn<Record<string, string>>("const PRES2628 =");
const FULL2628 = gn<Record<string, Row2[]>>("const FULL2628 =");
const NEW2026 = gn<Record<string, number>>("const NEW2026 =");
const abuDhabiElected = gnScript.match(
  /PV\.short === 'Abu Dhabi' \? ' \(elected (\d+) February 2026\)'/,
)?.[1];
if (!abuDhabiElected) throw new Error("Abu Dhabi election date not found");

for (const name of KERALA_UNITS.keys())
  if (!NET.provinces.some((p) => p.short === name))
    throw new Error(`Kerala units: no province "${name}"`);

const provinces: Province[] = NET.provinces.map((p) => {
  const slug = slugify(p.short);
  const rSlug = regionSlug(p.region);
  const where = `province ${slug}`;
  const councilId = p.council === "Kerala Council" ? "kerala-council" : null;
  const bodyId = body(`province-${slug}`, "province", p.name, councilId ?? `region-${rSlug}`, {
    regionSlug: rSlug,
    provinceSlug: slug,
  });
  const main = p.prev.filter((r) => r[0] === "Main");
  const pres = PRES2628[p.short];
  const full = FULL2628[p.short];
  const isNew = !!NEW2026[p.short];

  // Provincial committee 2026–28, built the way the province page builds it.
  const g = group(`province-${slug}-2026-28`, "Provincial committee", bodyId, "2026-28");
  let rows: Row2[];
  if (full) rows = full;
  else if (isNew && main.length) {
    rows = main.map((r) => [r[1]!, r[2]!]);
    if (pres) {
      const i = rows.findIndex(([role]) => /^president$/i.test(role.trim()));
      if (i > -1) {
        note("province page: 2026–28 president replaces 2024–26 name", where, rows[i]![1], pres);
        rows[i] = [rows[i]![0], pres];
      } else rows.unshift(["President", pres]);
    }
  } else
    rows = [
      ["President", pres ?? ""],
      ["Secretary", ""],
      ["Treasurer", ""],
      ["Chairperson", ""],
    ];
  // The page shows the president's photo with the loose lookup, and other photos by exact name only.
  const lead = Math.max(
    0,
    rows.findIndex(([role]) => /^president$/i.test(role.trim())),
  );
  rows.forEach(([position, name], i) =>
    list(g, {
      bodyId,
      termId: "2026-28",
      name,
      position,
      slots: [
        {
          page: "Global Network: Provincial committee",
          ref: i === lead ? gnLookup : (n) => GN_PHOTOS[n] ?? null,
        },
      ],
    }),
  );

  // Previous term 2024–26, shown on the province page when it isn't the current committee.
  if (!full && !isNew && main.length) {
    const prev = group(`province-${slug}-2024-26`, "Previous term 2024–26", bodyId, "2024-26");
    for (const r of main) list(prev, { bodyId, termId: "2024-26", name: r[2], position: r[1]! });
  }

  return {
    slug,
    name: localized(p.name, where),
    short: localized(p.short, where),
    regionSlug: rSlug,
    councilId,
    country: localized(p.country, where),
    status: p.status,
    aliases: p.aliases
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean),
    areas: [],
    activities: activities(p.acts, where),
    units: KERALA_UNITS.get(p.short) ?? [],
    formedIn2026: isNew,
    committeeSource: full ? "supplied" : isNew ? "first" : "presidents",
    electedOn:
      full && p.short === "Abu Dhabi" ? `2026-02-${abuDhabiElected.padStart(2, "0")}` : null,
    networkPin: coords[p.short] ? { x: coords[p.short]![0], y: coords[p.short]![1] } : null,
    homePin: homePins.get(p.name) ?? null,
  };
});

// ---------------------------------------------------------------- Forums

const provinceByShort = new Map(provinces.map((p) => [p.short.en, p.slug]));
const forums: Forum[] = RAW_FORUMS.map((f) => {
  const slug = forumSlug(f.key);
  const bodyId = `forum-${slug}`;
  const where = `forum ${slug}`;
  const president = person(f.president || null, `${where} card`, forumPhoto(f.photo));
  if (president.id && president.raw) {
    const pages = f.core
      ? ["Forums: index card", "Forum page: president photo"]
      : ["Forum page: president photo"];
    for (const page of pages) {
      photoSlots.push({
        page,
        list: `forum-${slug}`,
        personId: president.id,
        raw: president.raw,
        ref: forumPhoto(f.photo) ?? null,
      });
    }
  }
  const secretary = person(f.secretary || null, `${where} card`);

  for (const lead of f.lead ?? []) {
    const termId = termOf(lead.term);
    const g = group(`forum-${slug}-${termId ?? slugify(lead.term)}`, lead.term, bodyId, termId);
    for (const row of lead.rows) {
      for (const name of splitNames(row.name))
        list(g, { bodyId, termId, name, position: row.post, place: row.region || null });
    }
  }

  const regional: ForumRegionalWing[] | null = f.regional
    ? f.regional.map((w) => {
        const regionName = Object.keys(REGION_SLUG).find((r) => w.name.startsWith(r + " "));
        if (!regionName) throw new Error(`No region for ${w.name}`);
        let wingBody: string | null = null;
        if (w.lead?.length) {
          wingBody = forumWing(f.key as "women" | "youth", regionName, w.name);
          // A wing lists no term; it is the 2026–28 committee when the post says so, and
          // the 2024–26 committee when the region's former committees show the same people.
          const explicit = w.lead.map((r) => termOf(r.post)).find(Boolean) ?? null;
          const known2426 = w.lead.every((r) =>
            splitNames(r.name).every((n) => {
              const id = [...people.values()].find((p) => p.name === alignName(n, "lookup"))?.id;
              return !!id && seatIndex.has(`${wingBody}|2024-26|${id}`);
            }),
          );
          const termId = explicit ?? (known2426 ? "2024-26" : null);
          if (!termId) note("term not shown → null", `${where} ${w.name}`, "(no term)", "null");
          const g = group(`forum-${slug}-${regionSlug(regionName)}`, w.name, bodyId, termId);
          for (const r of w.lead) {
            for (const name of splitNames(r.name)) {
              list(g, {
                bodyId: wingBody,
                termId,
                name,
                position: r.post,
                place: r.region || null,
              });
            }
          }
        }
        return {
          name: localized(w.name, where),
          regionSlug: regionSlug(regionName),
          bodyId: wingBody,
          text: w.text ? localized(w.text, `${where} ${w.name}`) : null,
          itemsTitle: w.itemsTitle ? localized(w.itemsTitle, where) : null,
          items: (w.items ?? []).map(([t, m]) => ({
            text: localized(t, where),
            meta: localizedOrNull(m, where),
          })),
        };
      })
    : null;

  return {
    slug,
    legacyKey: f.key,
    bodyId,
    name: localized(f.name, where),
    short: localized(f.short, where),
    core: !!f.core,
    purpose: localized(f.purpose, where),
    about: localized(f.about || f.purpose, where),
    objectives: (f.objectives ?? [f.purpose]).map((o) => localized(o, where)),
    motto: f.motto ? localized(f.motto, where) : null,
    card: {
      presidentId: president.id,
      secretaryId: secretary.id,
      detail: localizedOrNull(f.region || null, `${where} card`),
    },
    activitiesTitle: f.actsTitle ? localized(f.actsTitle, where) : null,
    activities: (f.acts ?? []).map(([t, m], i) => ({
      text: localized(t, `${where} activity ${i + 1}`),
      meta: localizedOrNull(m, `${where} activity ${i + 1}`),
    })),
    services: (f.services ?? []).map(([t, m]) => ({
      text: localized(t, where),
      meta: localizedOrNull(m, where),
    })),
    plans: (f.plans ?? []).map((t) => localized(t, where)),
    // Set by the supplied forum members (scripts/extract/supplied-leadership.ts).
    membersGroupId: null,
    regional,
    provincial: f.provincial
      ? f.provincial.map(([name, text]) => {
          const provinceSlug = provinceByShort.get(name);
          if (!provinceSlug) throw new Error(`${where}: unknown province ${name}`);
          return { provinceSlug, text: localized(text, where) };
        })
      : null,
  };
});

const affiliates: Affiliate[] = (() => {
  const html = readReference(FO).replace(/ style="[^"]*"/g, "");
  const m = html.match(
    /<section>\s*<p>(Affiliate organisation)<\/p>\s*<h2>([^<]+)<\/h2>\s*<p>([^<]+)<\/p>\s*<p>Source: <a[^>]*>([^<]+)<\/a><\/p>/,
  );
  if (!m) throw new Error("IWCC affiliate not found");
  return [
    {
      slug: "iwcc",
      eyebrow: localized(m[1]!, "affiliate iwcc"),
      name: localized(m[2]!, "affiliate iwcc"),
      text: localized(m[3]!, "affiliate iwcc"),
      source: localized(m[4]!, "affiliate iwcc"),
    },
  ];
})();

// ---------------------------------------------------------------- Supplied leadership

// The WMC leadership update of November 2026 (scripts/extract/supplied-leadership.ts),
// applied on top of the reference's lists. Every change is logged.
{
  body(HONORARY_BODY.id, "committee", HONORARY_BODY.name, HONORARY_BODY.parentId);

  // Brampton Province, after Ontario; Brampton is no longer one of Ontario's search terms.
  const slug = slugify(BRAMPTON.short);
  const where = `province ${slug}`;
  body(`province-${slug}`, "province", BRAMPTON.name, `region-${BRAMPTON.region}`, {
    regionSlug: BRAMPTON.region,
    provinceSlug: slug,
  });
  const ontario = provinces.find((p) => p.slug === BRAMPTON.after);
  if (!ontario) throw new Error(`Brampton: no province ${BRAMPTON.after}`);
  const before = ontario.aliases.join(", ");
  ontario.aliases = ontario.aliases.filter((a) => a !== "brampton");
  note(
    "supplied: Brampton is its own province",
    "province ontario aliases",
    before,
    ontario.aliases.join(", "),
  );
  provinces.splice(provinces.indexOf(ontario) + 1, 0, {
    slug,
    name: localized(BRAMPTON.name, where),
    short: localized(BRAMPTON.short, where),
    regionSlug: BRAMPTON.region,
    councilId: null,
    country: localized(BRAMPTON.country, where),
    status: "Active",
    aliases: [...BRAMPTON.aliases],
    areas: [],
    activities: [],
    units: [],
    formedIn2026: false,
    committeeSource: "supplied",
    electedOn: null,
    networkPin: null,
    homePin: null,
  });
  note("supplied: new province", where, "", BRAMPTON.name);

  for (const s of SUPPLIED_GROUPS) group(s.id, s.title, s.shownOn, s.termId);
  // A list with `before` is shown before that list on the body's page (2026–28 before 2024–26).
  for (const s of SUPPLIED_GROUPS) {
    if (!("before" in s)) continue;
    const order = [...groups.entries()].filter(([id]) => id !== s.id);
    const at = order.findIndex(([id]) => id === s.before);
    if (at < 0) throw new Error(`supplied list ${s.id}: no list ${s.before}`);
    order.splice(at, 0, [s.id, groups.get(s.id)!]);
    groups.clear();
    for (const [id, x] of order) groups.set(id, x);
  }

  const supplied = new Set<string>();
  /** The post counts towards fewer leadership bodies than the derived rule gives. */
  const override = (role: Role, a: (typeof SUPPLIED_APPOINTMENTS)[number], at: string) => {
    if (!a.bodiesOverride) return;
    role.bodiesOverride = { remove: [...a.bodiesOverride.remove] };
    note("supplied: not on the council", `${role.id} · ${a.position}`, "", at);
  };
  for (const a of SUPPLIED_APPOINTMENTS) {
    const at = `supplied · ${a.groupId} · ${a.position}`;
    const g = groups.get(a.groupId);
    if (!g) throw new Error(`${at}: unknown list`);
    if (a.personId && ![...people.values()].some((p) => p.id === a.personId)) {
      // Another person has this name: registered under the name and id.
      people.set(`${a.name} [${a.personId}]`, { id: a.personId, name: a.name, photo: null });
    }
    const label = a.seat ?? a.replaces;
    if (label) {
      const id = a.personId ?? person(a.name, at).id!;
      const entry = g.entries.find((e) => {
        const r = roles.find((x) => x.id === e.roleId)!;
        return r.position.en === label && (a.replaces || r.personId === null || r.personId === id);
      });
      if (!entry) throw new Error(`${at}: no ${a.seat ? "empty " : ""}seat "${label}"`);
      const role = roles.find((x) => x.id === entry.roleId)!;
      const previous = role.personId;
      if (previous !== id) {
        role.personId = id;
        delete entry.name;
        // The place belongs to the previous holder.
        if (a.place !== undefined) {
          const place = a.place === null ? null : localized(a.place, at);
          role.place = place;
          entry.place = place;
        }
        note(
          a.replaces ? "supplied: seat holder replaced" : "supplied: empty seat filled",
          `${g.id} · ${label}`,
          previous ?? "(empty)",
          id,
        );
      }
      if (a.note) role.note = localized(a.note, at);
      override(role, a, at);
      supplied.add(id);
    } else {
      list(g, {
        bodyId: a.bodyId,
        termId: g.termId,
        name: a.name,
        position: a.position,
        place: a.place ?? null,
        ...(a.personId ? { personId: a.personId } : {}),
        ...(a.note ? { note: localized(a.note, at) } : {}),
      });
      const role = roles.find((x) => x.id === g.entries.at(-1)!.roleId)!;
      note("supplied: post added", `${g.id} · ${a.position}`, "", role.personId!);
      override(role, a, at);
      supplied.add(role.personId!);
    }
  }

  // Place corrections: the post's place in every list that shows it.
  for (const s of SUPPLIED_PLACES) {
    const at = `supplied · place · ${s.personId}`;
    const seats = roles.filter(
      (r) =>
        r.personId === s.personId &&
        r.bodyId === s.bodyId &&
        r.termId === s.termId &&
        r.position.en === s.position,
    );
    if (seats.length !== 1) throw new Error(`${at}: ${seats.length} "${s.position}" posts`);
    const role = seats[0]!;
    const place = localized(s.place, at);
    note("supplied: place", `${role.id} · ${s.position}`, role.place?.en ?? "(none)", s.place);
    role.place = place;
    if ("confirmed" in s && role.note === null) {
      delete role.note;
      note("supplied: appointment confirmed", `${role.id} · ${s.position}`, "<NeedData />", "");
    }
    for (const g of groups.values())
      for (const e of g.entries) if (e.roleId === role.id) e.place = place;
  }

  // Forum display names ("International" prefix); the slugs stay.
  for (const [slug, name] of Object.entries(SUPPLIED_FORUM_NAMES)) {
    const forum = forums.find((f) => f.slug === slug);
    const b = bodies.get(`forum-${slug}`);
    if (!forum || !b) throw new Error(`supplied forum name: no forum "${slug}"`);
    note("supplied: forum name", `forum ${slug}`, forum.name.en, name);
    forum.name = localized(name, `forum ${slug}`);
    b.name = localized(name, `body forum-${slug}`);
  }

  // Forum cards show the 2026–28 president and their place.
  for (const c of SUPPLIED_FORUM_CARDS) {
    const forum = forums.find((f) => f.slug === c.forumSlug);
    if (!forum) throw new Error(`supplied forum card: no forum "${c.forumSlug}"`);
    const holds = roles.some(
      (r) =>
        r.bodyId === forum.bodyId &&
        r.termId === "2026-28" &&
        r.personId === c.personId &&
        r.position.en === "President",
    );
    if (!holds) throw new Error(`supplied forum card ${c.forumSlug}: ${c.personId} not President`);
    note(
      "supplied: forum card president",
      `forum ${c.forumSlug}`,
      `${forum.card.presidentId ?? "(none)"} · ${forum.card.detail?.en ?? ""}`,
      `${c.personId} · ${c.detail}`,
    );
    forum.card = {
      ...forum.card,
      presidentId: c.personId,
      detail: localized(c.detail, `forum ${c.forumSlug} card`),
    };
  }

  // Provinces whose president-only list the update made a full committee: their page says so.
  for (const a of SUPPLIED_APPOINTMENTS) {
    const p = provinces.find((x) => `province-${x.slug}` === a.bodyId);
    if (p?.committeeSource !== "presidents") continue;
    p.committeeSource = "completed";
    note("supplied: committee completed", `province ${p.slug}`, "presidents", "completed");
  }

  // The regional forum wings' 2026–28 office bearers, also listed on the forum's page with
  // the plain title ("President"), as the forum page lists its wings' 2024–26 office bearers.
  for (const w of SUPPLIED_FORUM_WINGS) {
    const g = group(w.id, w.title, w.shownOn, "2026-28");
    for (const a of SUPPLIED_APPOINTMENTS.filter((x) => x.bodyId === w.bodyId)) {
      const role = roles.find(
        (r) => r.bodyId === a.bodyId && r.termId === "2026-28" && r.position.en === a.position,
      );
      if (!role) throw new Error(`supplied · ${w.id}: no post "${a.position}"`);
      const title = a.position.replace(w.prefix, "");
      g.entries.push({ roleId: role.id, position: localized(title, `group ${w.id}`), place: null });
    }
  }

  // Forum Members sections: the list is shown as member cards, not in the forum's sidebar.
  for (const m of SUPPLIED_FORUM_MEMBERS) {
    const forum = forums.find((f) => f.slug === m.forumSlug);
    if (!forum) throw new Error(`supplied members: no forum "${m.forumSlug}"`);
    if (!groups.has(m.groupId)) throw new Error(`supplied members: no list "${m.groupId}"`);
    forum.membersGroupId = m.groupId;
    note("supplied: forum members", `forum ${forum.slug}`, "", m.groupId);
  }
  for (const [id, bio] of Object.entries(SUPPLIED_PROFILES)) {
    if (![...people.values()].some((p) => p.id === id))
      throw new Error(`supplied profile: no person "${id}"`);
    profiles.push({ personId: id, bio: bio ? localized(bio, `profile ${id}`) : null });
    note("supplied: profile", `person ${id}`, "", bio ?? "none (<NeedData />)");
  }

  // Additional roles shown on a Global Office Bearer card: text on the post, never a post of its own.
  for (const r of SUPPLIED_ADDITIONAL_ROLES) {
    const at = `supplied · additional role · ${r.personId}`;
    const seats = roles.filter(
      (x) =>
        x.personId === r.personId &&
        x.bodyId === "global-council" &&
        x.termId === "2026-28" &&
        x.position.en === r.position,
    );
    if (seats.length !== 1) throw new Error(`${at}: ${seats.length} "${r.position}" posts`);
    seats[0]!.additionalRole = localized(r.text, at);
    note("supplied: additional role", `${seats[0]!.id} · ${r.position}`, "", r.text);
  }

  // Photos supplied with the update replace any earlier photo of the same person.
  for (const id of SUPPLIED_PHOTO_ONLY) {
    if (![...people.values()].some((x) => x.id === id))
      throw new Error(`supplied photo: no person "${id}"`);
    supplied.add(id);
  }
  for (const id of supplied) {
    const p = [...people.values()].find((x) => x.id === id)!;
    const file = [".jpg", ".png"]
      .map((ext) => `${SUPPLIED_PHOTO_DIR}/${SUPPLIED_PHOTO_FILE[id] ?? id}${ext}`)
      .find((f) => existsSync(join(ROOT, f)));
    if (!file) {
      note("supplied: no photo", `person ${id}`, p.photo ?? "none", p.photo ?? "none");
      continue;
    }
    note("supplied: photo", `person ${id}`, p.photo ?? "none", file);
    p.photo = file;
    photoVia.set(id, "supplied by WMC (November 2026)");
  }
}

// ---------------------------------------------------------------- Global Council standalone list

// The Auditor is not an Office Bearer (WMC, 3 December 2026): the home page's Global Council
// shows the standalone positions as their own list after the Executive
// (scripts/extract/supplied-leadership.ts).
{
  const s = GLOBAL_STANDALONE_LIST;
  if (groups.has(s.id)) throw new Error(`${s.id}: list exists`);
  const g: RoleGroup = {
    id: s.id,
    title: localized(s.title, `group ${s.id}`),
    shownOn: "global-council",
    termId: "2026-28",
    entries: [],
  };
  for (const e of s.entries) {
    const from = groups.get(e.from);
    const i = from?.entries.findIndex((x) => x.position.en === e.position) ?? -1;
    if (!from || i < 0) throw new Error(`${s.id}: no "${e.position}" in ${e.from}`);
    const entry = from.entries[i]!;
    if (e.move) from.entries.splice(i, 1);
    g.entries.push({ ...entry });
    roleGroups.get(entry.roleId)?.add(s.id);
    note(
      e.move ? "supplied: moved to standalone list" : "supplied: added to standalone list",
      `${s.id} · ${e.position}`,
      e.from,
      s.id,
    );
  }
  // Insert the list right after the Executive, so pages list it in that order.
  const order = [...groups.entries()];
  const at = order.findIndex(([id]) => id === s.after);
  if (at < 0) throw new Error(`${s.id}: no list ${s.after}`);
  order.splice(at + 1, 0, [s.id, g]);
  groups.clear();
  for (const [id, x] of order) groups.set(id, x);
}

// The Advisory Board Chairman and the Goodwill Ambassador on the home page's Global Council,
// right after the CPST cards (WMC, 3 December 2026). Display only: the posts stay standalone.
{
  const s = GLOBAL_AFTER_CPST;
  const into = groups.get(s.into);
  if (!into) throw new Error(`after CPST: no list ${s.into}`);
  for (const e of s.entries) {
    const entry = groups.get(e.from)?.entries.find((x) => x.position.en === e.position);
    if (!entry) throw new Error(`after CPST: no "${e.position}" in ${e.from}`);
    into.entries.push({ ...entry });
    roleGroups.get(entry.roleId)?.add(s.into);
    note("supplied: shown after the CPST cards", `${s.into} · ${e.position}`, e.from, s.into);
  }
}

// ---------------------------------------------------------------- Supplied Europe Region

// WMC corrections and updates for the Europe Region, 21 November 2026
// (scripts/extract/supplied-europe.ts). Every change is logged.
{
  const region = regions.find((r) => r.slug === EUROPE_REGION);
  if (!region?.intro) throw new Error("Europe region: no intro");
  if (region.intro.en !== EUROPE_INTRO.before)
    throw new Error(`Europe region intro changed in the reference: ${region.intro.en}`);
  note(
    "supplied: Europe Region description",
    `region ${EUROPE_REGION} intro`,
    region.intro.en,
    EUROPE_INTRO.en,
  );
  region.intro = localized(EUROPE_INTRO.en, `region ${EUROPE_REGION} intro`);

  for (const [slug, areas] of Object.entries(EUROPE_AREAS)) {
    const p = provinces.find((x) => x.slug === slug);
    if (!p || p.regionSlug !== EUROPE_REGION) throw new Error(`Europe areas: no province ${slug}`);
    note(
      "supplied: area covered",
      `province ${slug} areas`,
      p.aliases.slice(0, 5).join(", "),
      areas.join(", "),
    );
    p.areas = [...areas];
  }
  // The areas are search terms of their province only.
  const terms = (area: string) => [area.toLowerCase(), ...(AREA_SEARCH_SPELLINGS[area] ?? [])];
  for (const p of provinces.filter((x) => x.regionSlug === EUROPE_REGION)) {
    const before = p.aliases.join(", ");
    const elsewhere = new Set(
      Object.entries(EUROPE_AREAS)
        .filter(([slug]) => slug !== p.slug)
        .flatMap(([, areas]) => areas.flatMap(terms)),
    );
    const own = p.areas.flatMap(terms);
    p.aliases = [
      ...new Set([...p.aliases.filter((a) => !elsewhere.has(a) || own.includes(a)), ...own]),
    ];
    note("supplied: area search terms", `province ${p.slug} aliases`, before, p.aliases.join(", "));
  }

  for (const text of EUROPE_ACTIVITIES) {
    const where = `region ${EUROPE_REGION} activity ${region.activities.length + 1}`;
    region.activities.push({ text: localized(text, where), attribution: null });
    note("supplied: region activity", where, "", text);
  }
}

// ---------------------------------------------------------------- Validate and write

const parsed = Organisation.safeParse({
  people: [...people.values()],
  terms,
  bodies: [...bodies.values()],
  roles,
  roleGroups: [...groups.values()],
  regions,
  provinces,
  forums,
  affiliates,
  profiles,
});
if (!parsed.success) {
  for (const issue of parsed.error.issues)
    console.error(`${issue.path.join(".")}: ${issue.message}`);
  throw new Error(
    `Validation failed with ${parsed.error.issues.length} issues; nothing was written.`,
  );
}
const organisation = parsed.data;

// Batch 2, linked to the people above.
const { records: rawRecords, links } = extractRecords(organisation.people);
// Batch 3.
const { resources: rawResources, report: resourcesReport } = extractResources();
const site = SiteContent.safeParse({ organisation, records: rawRecords, resources: rawResources });
if (!site.success) {
  for (const issue of site.error.issues) console.error(`${issue.path.join(".")}: ${issue.message}`);
  throw new Error(
    `Validation failed with ${site.error.issues.length} issues; nothing was written.`,
  );
}
const records = site.data.records;
const resources = site.data.resources;
// Home-page-only data (map, flagship project).
const home = HomeContent.parse({
  ...extractHome(records.projects),
  // "Honouring Our Legacy" (WMC, 2 December 2026; scripts/extract/supplied-legacy.ts).
  legacy: LEGACY_CARDS.map((c) => {
    if (!organisation.people.some((p) => p.id === c.personId))
      throw new Error(`legacy card: no person "${c.personId}"`);
    return {
      personId: c.personId,
      name: c.name,
      position: { en: c.position },
      period: { en: c.period },
      photo: c.photo,
    };
  }),
});
// About and Governance page lists and texts.
const about = AboutContent.parse(
  extractAbout(
    organisation.people,
    records.conferences.map((c) => c.year),
    keralaUnitCount,
  ),
);
const governanceRaw = extractGovernance();
governanceRaw.pastTerms.push({
  groupId: GENERAL_SECRETARIES_TERM.groupId,
  ended: { ...GENERAL_SECRETARIES_TERM.ended },
  source: { ...GENERAL_SECRETARIES_TERM.source },
});
const governance = GovernanceContent.parse(governanceRaw);

mkdirSync(CONTENT, { recursive: true });
const prettierConfig = (await resolveConfig(join(CONTENT, "people.json"))) ?? {};
const files: Record<string, unknown> = {
  "people.json": organisation.people,
  "terms.json": organisation.terms,
  "bodies.json": organisation.bodies,
  "roles.json": organisation.roles,
  "role-groups.json": organisation.roleGroups,
  "regions.json": organisation.regions,
  "provinces.json": organisation.provinces,
  "forums.json": organisation.forums,
  "affiliates.json": organisation.affiliates,
  "profiles.json": organisation.profiles,
  "themes.json": records.themes,
  "projects.json": records.projects,
  "events.json": records.events,
  "news.json": records.news,
  "press.json": records.press,
  "history.json": records.history,
  "conferences.json": records.conferences,
  "gallery.json": resources.gallery,
  "videos.json": resources.videos,
  "publications.json": resources.publications,
  "articles.json": resources.articles,
  "anniversaries.json": resources.anniversaries,
  "faq.json": resources.faq,
  "bylaws.json": resources.bylaws,
  "forms.json": resources.forms,
  "legal.json": resources.legal,
  "home.json": home,
  "about.json": about,
  "governance.json": governance,
};
/** Fields with the reference's Malayalam, counted before the drafts below are added. */
const mlCount = JSON.stringify([organisation, records, resources]).match(/"ml":/g)?.length ?? 0;
// Draft Malayalam for label-like content the reference shows only in English
// (scripts/extract/ml-drafts.ts, awaiting native review).
for (const [file, drafts] of Object.entries(ML_CONTENT_DRAFTS)) {
  if (!(file in files)) throw new Error(`ML_CONTENT_DRAFTS: unknown file ${file}`);
  const used = new Set<string>();
  const visit = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object") return;
    const o = node as Record<string, unknown>;
    if (typeof o.en === "string" && Object.keys(o).every((k) => k === "en" || k === "ml")) {
      const ml = drafts[o.en];
      if (ml !== undefined && !o.ml) {
        o.ml = ml;
        if (!used.has(o.en)) note("Malayalam draft (awaiting native review)", file, o.en, ml);
        used.add(o.en);
      }
      return;
    }
    Object.values(o).forEach(visit);
  };
  visit(files[file]);
  const unused = Object.keys(drafts).filter((en) => !used.has(en));
  if (unused.length)
    throw new Error(`ML_CONTENT_DRAFTS ${file}: no field for ${unused.join(" | ")}`);
}
for (const [file, data] of Object.entries(files)) {
  const json = await format(JSON.stringify(data), { ...prettierConfig, filepath: file });
  writeFileSync(join(CONTENT, file), json);
}

// ---------------------------------------------------------------- Messages (batch 3)

// Runs last: strings whose Malayalam is stored with the content above are left out.
const messages = buildMessages();
const MESSAGES = join(ROOT, "src", "messages");
const generated = new Set<string>(GENERATED_NAMESPACES);
for (const locale of ["en", "ml"] as const) {
  const file = join(MESSAGES, `${locale}.json`);
  const current = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  // Hand-written namespaces (Metadata, NotFound, …) are kept; generated ones are replaced.
  const kept = Object.fromEntries(Object.entries(current).filter(([ns]) => !generated.has(ns)));
  const tree = messages[locale];
  if (locale === "ml") {
    // Draft Malayalam where the reference's Malayalam table repeats the English.
    for (const [key, ml] of Object.entries(ML_MESSAGE_DRAFTS)) {
      const path = key.split(".");
      const parentOf = (t: Record<string, unknown>) =>
        path
          .slice(0, -1)
          .reduce<Record<string, unknown> | undefined>(
            (node, p) => node?.[p] as Record<string, unknown> | undefined,
            t,
          );
      const mlNode = parentOf(tree);
      const enValue = parentOf(messages.en)?.[path.at(-1)!];
      if (!mlNode || typeof enValue !== "string")
        throw new Error(`ML_MESSAGE_DRAFTS: no generated message ${key}`);
      if (mlNode[path.at(-1)!] !== enValue) continue; // the reference has Malayalam now
      mlNode[path.at(-1)!] = ml;
      note("Malayalam draft (awaiting native review)", `message ${key}`, enValue, ml);
    }
  }
  for (const ns of Object.keys(tree))
    if (ns in kept) throw new Error(`Generated namespace ${ns} collides with a hand-written one`);
  // Keep every namespace where it is in the current file so a re-run gives a value-only diff;
  // new generated namespaces go at the end, in GENERATED_NAMESPACES order.
  const merged: Record<string, unknown> = {};
  for (const ns of Object.keys(current)) {
    if (ns in kept) merged[ns] = kept[ns];
    else if (ns in tree) merged[ns] = tree[ns];
  }
  for (const ns of GENERATED_NAMESPACES) if (ns in tree && !(ns in merged)) merged[ns] = tree[ns];
  // Indented input: Prettier keeps objects expanded, as in the hand-edited namespaces.
  const json = await format(JSON.stringify(merged, null, 2), {
    ...prettierConfig,
    filepath: file,
  });
  writeFileSync(file, json);
}

// ---------------------------------------------------------------- Report

const entriesOf = (prefix: string | RegExp) =>
  organisation.roleGroups
    .filter((g) => (typeof prefix === "string" ? g.id.startsWith(prefix) : prefix.test(g.id)))
    .flatMap((g) => g.entries);
const unknownIn = (entries: Array<{ roleId: string }>) =>
  entries.filter((e) => organisation.roles.find((r) => r.id === e.roleId)?.personId === null)
    .length;
const count = (label: string, entries: Array<{ roleId: string }>, shown: string) =>
  [label, String(entries.length), String(unknownIn(entries)), shown] as const;

const table: Array<readonly [string, string, string, string]> = [
  ["People (unique)", String(organisation.people.length), "", "not shown as a total"],
  [
    "Roles (seats)",
    String(organisation.roles.length),
    String(organisation.roles.filter((r) => !r.personId).length),
    "not shown as a total",
  ],
  ["Role lists", String(organisation.roleGroups.length), "", ""],
  count(
    "Global Council 2026–28 (home)",
    entriesOf("global-council-2026-28-"),
    "19 (4 + 8 + 3 standalone + 4)",
  ),
  count("Global Council 2024–26", entriesOf("global-council-2024-26"), "17"),
  count("Global Chairpersons", entriesOf("global-chairpersons"), "11 lines (WMC list)"),
  count("Global Presidents", entriesOf("global-presidents"), "10 lines (WMC list)"),
  count(
    "Global General Secretaries",
    entriesOf("global-general-secretaries"),
    "11 lines (WMC list)",
  ),
  count(
    "Dallas 2026 committee",
    entriesOf("dallas-2026-committee"),
    "23 rows (inventory: 22 roles)",
  ),
  count("Election Commission", entriesOf("election-commission-"), "7 (1 + 6 regional)"),
  count("Advisory Board", entriesOf("advisory-board-"), "1 card + 2 in text"),
  count("Regional committees 2026–28", entriesOf(/^region-[a-z-]+-2026-28$/), "4 regions × 4"),
  count("India other office bearers", entriesOf("region-india-2026-28-other"), "4 rows (5 people)"),
  count("India Executive Committee", entriesOf("region-india-2026-28-executive"), "6"),
  count("Kerala Council 2026–28", entriesOf("kerala-council-2026-28"), "4"),
  count("Former regional committees 2024–26", entriesOf(/^region-.*-2024-26-/), "4 regions"),
  count("Province committees 2026–28", entriesOf(/^province-.*-2026-28$/), "46 provinces"),
  count("Province previous term 2024–26", entriesOf(/^province-.*-2024-26$/), ""),
  count("Forum leadership lists", entriesOf(/^forum-/), ""),
  ["Regions", String(organisation.regions.length), "", "6"],
  ["Provinces", String(organisation.provinces.length), "", "46"],
  [
    "Provinces with Global Network pin",
    String(organisation.provinces.filter((p) => p.networkPin).length),
    "",
    "43 pins in province-coords.json",
  ],
  [
    "Provinces with home map pin",
    String(organisation.provinces.filter((p) => p.homePin).length),
    "",
    "",
  ],
  [
    "Province activities",
    String(organisation.provinces.reduce((n, p) => n + p.activities.length, 0)),
    "",
    "",
  ],
  ["Forums", String(organisation.forums.length), "", "9 + IWCC affiliate"],
  ["Affiliates", String(organisation.affiliates.length), "", "1 (IWCC)"],
  ["Bodies", String(organisation.bodies.length), "", ""],
  ["People with photo", String(organisation.people.filter((p) => p.photo).length), "", ""],
  ["Impact themes", String(records.themes.length), "", "8"],
  ["Projects", String(records.projects.length), "", "28 (All projects 28)"],
  [
    "Project detail pages",
    String(records.projects.filter((p) => p.detail).length),
    "",
    "7 (route-map table E lists 6)",
  ],
  [
    "Project funding lines (pledged / paid / delivered)",
    String(
      records.projects.reduce(
        (n, p) => n + [p.pledged, p.paid, p.delivered].filter(Boolean).length,
        0,
      ),
    ),
    "",
    "1 (Karunya: Delivered; Pledged and Paid hidden)",
  ],
  ["Events", String(records.events.length), "", "15 (0 upcoming, 15 past on 9 Nov 2026)"],
  ["WMC news", String(records.news.length), "", "25"],
  ["Press: online", String(records.press.online.length), "", "4"],
  ["Press: social", String(records.press.social.length), "", "5"],
  ["Press: print clippings", String(records.press.print.length), "", "11"],
  ["Press: clipping topics", String(records.press.topics.length), "", "5"],
  ["Milestones (dated)", String(records.history.milestones.length), "", "15"],
  ["Milestones (undated)", String(records.history.undated.length), "", "5"],
  ["Milestone categories", String(records.history.categories.length), "", "5 (+ All)"],
  ["Global conferences", String(records.conferences.length), "", "15"],
  [
    "Conferences with landmark image",
    String(records.conferences.filter((c) => c.image).length),
    "",
    "15",
  ],
  ["Gallery albums", String(resources.gallery.length), "", "28"],
  [
    "Gallery photos",
    String(resources.gallery.reduce((n, a) => n + a.photos.length, 0)),
    "",
    `${resourcesReport.referencePhotos} ("All albums (${resourcesReport.referencePhotos} photos)")`,
  ],
  [
    "Gallery photos with Malayalam caption",
    String(resources.gallery.flatMap((a) => a.photos).filter((p) => p.caption.ml).length),
    "",
    "",
  ],
  ["YouTube videos", String(resources.videos.length), "", "2 (+ 3 demo items, not used)"],
  ["Souvenir 2026", "1", "", "1"],
  [
    "Biennial report sections",
    String(resources.publications.biennialReport.sections.length),
    "",
    "8",
  ],
  [
    "Publication list items",
    String(resources.publications.groups.reduce((n, g) => n + g.items.length, 0)),
    String(
      resources.publications.groups
        .flatMap((g) => g.items)
        .filter((i) => i.action === null || i.action.en.includes("{needData}")).length,
    ),
    "6 in 4 groups",
  ],
  [
    "Articles (English / Malayalam)",
    `${resources.articles.length} (${resources.articles.filter((a) => a.lang === "en").length} / ${resources.articles.filter((a) => a.lang === "ml").length})`,
    "",
    "23 (8 / 15)",
  ],
  [
    "Anniversary archive items",
    String(resources.anniversaries.reduce((n, y) => n + y.items.length, 0)),
    String(
      resources.anniversaries
        .flatMap((y) => y.items)
        .reduce(
          (n, i) => n + (i.wording === null ? 1 : 0) + (i.note?.en.includes("{needData}") ? 1 : 0),
          0,
        ),
    ),
    "3 (2026, 2025, 1995)",
  ],
  [
    "FAQ (questions / groups)",
    `${resources.faq.reduce((n, g) => n + g.items.length, 0)} / ${resources.faq.length}`,
    "",
    "16 / 6",
  ],
  [
    "By-Laws (articles / sections / blocks)",
    `${resources.bylaws.articles.length} / ${resources.bylaws.articles.reduce((n, a) => n + a.sections.length, 0)} / ${resources.bylaws.articles.reduce((n, a) => n + a.sections.reduce((m, x) => m + x.blocks.length, 0), 0)}`,
    "",
    "23 / 81 / 431",
  ],
  [
    "Countries / dial codes / countries with states",
    `${resources.forms.countries.length} / ${resources.forms.dialCodes.length} / ${Object.keys(resources.forms.states).length}`,
    "",
    "185 / 173 / 182",
  ],
  [
    "Enquiry topics / contact categories / offices / routing owners",
    `${resources.forms.enquiryTopics.length} / ${resources.forms.contactCategories.length} / ${resources.forms.offices.length} / ${resources.forms.routing.owners.length}`,
    "",
    "7 / 5 / 2 / 13",
  ],
  ["Messages (per language)", String(messages.report.written), "", ""],
  [
    "Person links in batch 2 records",
    String(new Set(links.links.map((l) => l.where + l.personId)).size),
    "",
    "",
  ],
];

// Spellings that may be the same person but are not in the inventory's list (kept as displayed).
const byCore = new Map<string, string[]>();
for (const p of organisation.people) {
  const key = nameCore(p.name)
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  byCore.set(key, [...(byCore.get(key) ?? []), p.name]);
}
const nearDuplicates = [...byCore.values()].filter((names) => names.length > 1);

const lines = [
  "# Extraction log",
  "",
  "Generated by `pnpm extract` (scripts/extract-content.ts). Do not edit by hand.",
  "Every change made to reference content, grouped by rule (docs/content-inventory.md §4).",
  "",
  "## Counts",
  "",
  "| Data | Extracted | Of which unknown (NeedData) | Reference shows |",
  "|---|---|---|---|",
  ...table.map((r) => `| ${r.join(" | ")} |`),
  "",
  `Malayalam: ${mlCount} text fields have Malayalam from the reference dictionary.`,
  "",
];
const byRule = new Map<string, typeof log>();
for (const e of log) byRule.set(e.rule, [...(byRule.get(e.rule) ?? []), e]);
for (const [rule, entries] of byRule) {
  lines.push(`## ${rule} (${entries.length})`, "", "| Where | Before | After |", "|---|---|---|");
  const esc = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
  for (const e of entries) lines.push(`| ${esc(e.where)} | ${esc(e.before)} | ${esc(e.after)} |`);
  lines.push("");
}
if (nearDuplicates.length) {
  lines.push(
    "## Similar names kept as displayed",
    "",
    "Not in the inventory's same-person list, so each keeps its own spelling.",
    "",
  );
  for (const names of nearDuplicates) lines.push(`- ${names.join(" / ")}`);
  lines.push("");
}
{
  const esc = (s: string) => s.replace(/\|/g, "\\|");
  const unique = <T>(xs: T[], key: (x: T) => string) => [
    ...new Map(xs.map((x) => [key(x), x])).values(),
  ];
  lines.push(
    "## person link: exact name in text (batch 2)",
    "",
    "People named in batch 2 records, linked to existing person records. Exact matches only.",
    "",
    "| Where | Name in text | Person |",
    "|---|---|---|",
    ...unique(links.links, (l) => l.where + l.personId).map(
      (l) => `| ${esc(l.where)} | ${esc(l.text)} | ${l.personId} |`,
    ),
    "",
  );
  if (links.ambiguous.length || links.nearMisses.length) {
    lines.push("## Not linked (batch 2)", "", "| Where | Name | Why |", "|---|---|---|");
    for (const a of unique(links.ambiguous, (x) => x.where + x.text))
      lines.push(
        `| ${esc(a.where)} | ${esc(a.text)} | more than one person: ${a.personIds.join(", ")} |`,
      );
    for (const n of unique(links.nearMisses, (x) => x.where + x.personId))
      lines.push(`| ${esc(n.where)} | ${esc(n.name)} | close spelling only, not exact |`);
    lines.push("");
  }
}
{
  const r = messages.report;
  lines.push(
    "## Messages (src/messages, batch 3)",
    "",
    "The reference's Malayalam UI strings, keyed by message id. Strings whose Malayalam is stored",
    "with the content in src/content are left out, so each translation lives in one place.",
    "",
    "| Source | Strings | Written |",
    "|---|---|---|",
    ...r.bySource.map((b) => `| ${b.source} | ${b.total} | ${b.written} |`),
    "",
    `Written: ${r.written} messages per language. Same English as an earlier message: ${r.duplicates}. Left out because the Malayalam is stored with the content: ${r.inContent.length}. Not used (placeholder, demo, citation, unknown or staff-only): ${r.dropped.length}, listed under "message not used" above.`,
    "",
    "<details><summary>English texts left out because they are stored with the content</summary>",
    "",
    ...r.inContent.map((t) => `- ${t.replace(/\|/g, "\\|")}`),
    "",
    "</details>",
    "",
  );
}
if (missingPhotos.size) {
  lines.push("## Photo paths that don't exist in reference/", "");
  for (const p of missingPhotos) lines.push(`- ${p}`);
  lines.push("");
}
writeFileSync(join(ROOT, "docs", "extraction-log.md"), lines.join("\n"));
const photoCheck = writePhotoCheck(
  join(ROOT, "docs", "photo-check.md"),
  organisation,
  photoSlots,
  sightings,
  photoVia,
);

console.table(
  table.map(([data, extracted, unknown, shown]) => ({ data, extracted, unknown, shown })),
);
console.log(
  `Malayalam fields: ${mlCount}. Changes logged: ${log.length}. Unknown values: ${log.filter((e) => e.after === "null").length}.`,
);
if (nearDuplicates.length)
  console.log(
    "Similar names kept as displayed:",
    nearDuplicates.map((n) => n.join(" / ")).join("; "),
  );
if (missingPhotos.size) console.log("Missing photo files:", [...missingPhotos].join(", "));
console.log(
  `Photo check: ${photoCheck.newPhotos} new photos, ${photoCheck.differentFile} different files, ${photoCheck.merged} merged spellings.`,
);
console.log(
  `Wrote ${Object.keys(files).length} files to src/content/, src/messages/{en,ml}.json, docs/extraction-log.md and docs/photo-check.md.`,
);
