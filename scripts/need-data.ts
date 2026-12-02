// Lists everything the site still shows as "Need data from WMC", grouped by page, and the
// open questions in docs/follow-ups.md that need WMC's answer → docs/need-data-report.md.
//
//   pnpm need-data
//
// Unknown values are `null` in src/content (rendered with <NeedData />) or a `{needData}`
// token inside a sentence. Not every null is unknown: a missing photo, funding without
// evidence or an optional heading is simply not shown. The fields below are the ones that
// render <NeedData /> (see the schema comments in src/lib/schemas/).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const read = <T>(file: string): T =>
  JSON.parse(readFileSync(join(ROOT, "src", "content", file), "utf8")) as T;

type LT = { en: string; ml?: string };
type Body = {
  id: string;
  type: string;
  name: LT;
  regionSlug: string | null;
  provinceSlug: string | null;
  forumSlug: string | null;
};
type Role = {
  id: string;
  bodyId: string;
  termId: string | null;
  personId: string | null;
  position: LT;
  note?: LT | null;
};
type RoleGroup = {
  id: string;
  title: LT;
  shownOn: string;
  termId: string | null;
  entries: Array<{ roleId: string; position: LT; place: LT | null }>;
};
type Term = { id: string; label: string; current: boolean };
type Province = { slug: string; regionSlug: string; name: LT };
type Region = { slug: string; name: LT; inactiveTerms: string[] };
type Forum = { slug: string; name: LT };

const TOKEN = "{needData}";
/** A sentence with the unknown part marked, for the report. */
const show = (text: string) => `“${text.replaceAll(TOKEN, "[missing]")}”`;

/** page path → { title, items } */
const pages = new Map<string, { title: string; items: string[] }>();
function add(path: string, title: string, item: string) {
  const page = pages.get(path) ?? { title, items: [] };
  if (!page.items.includes(item)) page.items.push(item);
  pages.set(path, page);
}

// ---------------------------------------------------------------- People in posts

const bodies = new Map(read<Body[]>("bodies.json").map((b) => [b.id, b]));
const roles = new Map(read<Role[]>("roles.json").map((r) => [r.id, r]));
const terms = read<Term[]>("terms.json");
const current = terms.find((t) => t.current)?.id;
const provinces = new Map(read<Province[]>("provinces.json").map((p) => [p.slug, p]));
const regions = new Map(read<Region[]>("regions.json").map((r) => [r.slug, r]));
const forums = new Map(read<Forum[]>("forums.json").map((f) => [f.slug, f]));
/** Regions not active in the current term (WMC): their page shows a note, not <NeedData />. */
const inactive = (slug: string) => !!current && !!regions.get(slug)?.inactiveTerms.includes(current);

/** The page that shows a body's lists (docs/route-map.md). */
function pageOf(bodyId: string, termId: string | null): [string, string] {
  if (bodyId === "global-council")
    return termId === current
      ? ["/governance/leadership", "Governance: Current leadership"]
      : ["/governance/past-leadership", "Governance: Past leadership"];
  if (bodyId === "election-commission")
    return ["/governance/election-commission", "Governance: Election Commission"];
  if (bodyId === "advisory-board")
    return ["/governance/advisory-board", "Governance: Advisory Board"];
  // Honorary posts (WMC leadership update, November 2026) appear only on the leadership page.
  if (bodyId === "global-honorary")
    return ["/governance/leadership", "Governance: Current leadership"];
  if (bodyId === "dallas-2026-committee")
    return ["/governance/dallas-2026-committee", "Governance: Dallas 2026 committee"];
  // The Kerala Council is a box on the India region page (no page of its own).
  if (bodyId === "kerala-council") return ["/global-network/india", "Global Network: India Region"];
  const body = bodies.get(bodyId);
  if (!body) throw new Error(`Unknown body ${bodyId}`);
  if (body.type === "province" && body.provinceSlug) {
    const p = provinces.get(body.provinceSlug)!;
    return [`/global-network/${p.regionSlug}/${p.slug}`, `Global Network: ${p.name.en}`];
  }
  if (body.type === "region" && body.regionSlug)
    return [
      `/global-network/${body.regionSlug}`,
      `Global Network: ${regions.get(body.regionSlug)?.name.en ?? body.name.en} Region`,
    ];
  if (body.type === "forum" && body.forumSlug)
    return [
      `/forums/${body.forumSlug}`,
      `Forums: ${forums.get(body.forumSlug)?.name.en ?? body.name.en}`,
    ];
  throw new Error(`No page for body ${bodyId}`);
}

const termLabel = (id: string | null) => terms.find((t) => t.id === id)?.label;

for (const group of read<RoleGroup[]>("role-groups.json")) {
  const [path, title] = pageOf(group.shownOn, group.termId);
  for (const entry of group.entries) {
    const role = roles.get(entry.roleId);
    if (!role) continue;
    const post = [entry.position.en, entry.place?.en, termLabel(role.termId ?? group.termId)]
      .filter(Boolean)
      .join(", ");
    if (role.personId === null) add(path, title, `${post}: the name of the person in this post.`);
    if (role.note === null)
      add(
        path,
        title,
        `${post}: confirmation that this appointment is official (the card shows a note).`,
      );
  }
}

// Regions with no 2026–28 regional committee in the data: the page shows <NeedData />, unless
// the region is not active in the term.
const listed = read<RoleGroup[]>("role-groups.json");
for (const region of regions.values())
  if (!inactive(region.slug) && !listed.some((g) => g.id === `region-${region.slug}-${current}`))
    add(
      `/global-network/${region.slug}`,
      `Global Network: ${region.name.en} Region`,
      `Regional committee ${termLabel(current ?? null)}: the regional office bearers.`,
    );

// Forum regional wings with no office bearers, text or items: the card shows <NeedData />. Such a
// wing of a region not active in the term is not shown (src/lib/data/forums.ts).
type Wing = {
  name: LT;
  regionSlug: string;
  bodyId: string | null;
  text: LT | null;
  items: unknown[];
};
for (const forum of read<Array<Forum & { regional: Wing[] | null }>>("forums.json"))
  for (const wing of forum.regional ?? [])
    if (
      !(inactive(wing.regionSlug) && !wing.bodyId) &&
      !wing.text &&
      !wing.items.length &&
      !listed.some((g) => g.entries.some((e) => roles.get(e.roleId)?.bodyId === wing.bodyId))
    )
      add(
        `/forums/${forum.slug}`,
        `Forums: ${forum.name.en}`,
        `${wing.name.en}: its office bearers or activities.`,
      );

// Forum Members sections: a card without a title, or a profile not supplied, shows <NeedData />.
const profiles = new Map(
  read<Array<{ personId: string; bio: LT | null }>>("profiles.json").map((p) => [p.personId, p]),
);
const names = new Map(
  read<Array<{ id: string; name: string }>>("people.json").map((p) => [p.id, p.name]),
);
for (const forum of read<Array<Forum & { membersGroupId: string | null }>>("forums.json")) {
  const group = listed.find((g) => g.id === forum.membersGroupId);
  for (const entry of group?.entries ?? []) {
    const personId = roles.get(entry.roleId)?.personId ?? null;
    const who = `Member ${termLabel(group!.termId) ?? ""}, ${(personId && names.get(personId)) ?? "unknown"}`;
    const page = [`/forums/${forum.slug}`, `Forums: ${forum.name.en}`] as const;
    if (!entry.place) add(...page, `${who}: the one-line title on the member card.`);
    if (!personId || !profiles.get(personId)?.bio)
      add(...page, `${who}: the short profile shown when the card opens.`);
  }
}

// ---------------------------------------------------------------- About

type Founder = {
  role: LT;
  years: string;
  names: unknown[] | null;
  note?: LT | null;
  source: LT | null;
};
const about = read<{ founders: Founder[] }>("about.json");
for (const f of about.founders) {
  const missing = [
    f.names === null && "the name",
    f.note === null && "a short note about the person",
    f.source === null && "the source record",
  ].filter(Boolean);
  if (missing.length)
    add(
      "/about/founders",
      "About: Founders and pioneers",
      `${f.role.en} (${f.years}): ${missing.join(", ")}.`,
    );
}

const aboutPage = read<{ vision: LT | null }>("about.json");
if (aboutPage.vision === null)
  add(
    "/about/objectives-and-values",
    "About: Objectives and values",
    "The Council's approved vision statement.",
  );

const byLaws = read<{
  byLaws: { amendments: unknown[] | null; archive: Array<{ title: LT; file: string | null }> };
}>("governance.json").byLaws;
if (byLaws.amendments === null)
  add(
    "/governance/by-laws-versions",
    "Governance: By-Laws overview",
    "The list of By-Laws amendments, with dates and the articles changed.",
  );
for (const item of byLaws.archive)
  if (item.file === null)
    add(
      "/governance/by-laws-versions",
      "Governance: By-Laws overview",
      `${item.title.en}: a copy of this version.`,
    );

// ---------------------------------------------------------------- Figures and site details

const stats = read<Record<string, { value: string | null }>>("stats.json");
const STAT_LABELS: Record<string, string> = {
  members: "Members",
  yearsOfService: "Years of service",
};
for (const [key, stat] of Object.entries(stats))
  if (stat.value === null)
    add("/", "Home: WMC in numbers", `The “${STAT_LABELS[key] ?? key}” figure.`);

const site = read<{ social: Record<string, string | null> }>("site.json");
for (const [network, url] of Object.entries(site.social))
  if (url === null)
    add(
      "(every page)",
      "Site footer",
      `The official ${network[0]!.toUpperCase()}${network.slice(1)} page address.`,
    );

// ---------------------------------------------------------------- Projects

type Row = { text: LT; meta: LT | null; date?: string | null };
type Project = {
  id: string;
  slug: string | null;
  name: LT;
  summary: LT;
  amount?: LT | null;
  detail: null | {
    sections: Array<{ title: LT; rows: Row[] }>;
    timeline: Array<{ text: LT; when: LT | null; date?: string | null }>;
  };
};
for (const p of read<Project[]>("projects.json")) {
  const [path, title] = p.slug
    ? [`/impact/${p.slug}`, `Impact: ${p.name.en}`]
    : ["/impact", "Impact: all projects"];
  if (p.summary.en.includes(TOKEN)) add(path, title, `${p.name.en}: ${show(p.summary.en)}`);
  if (p.amount === null && !p.summary.en.includes(TOKEN))
    add(path, title, `${p.name.en}: the amount.`);
  for (const s of p.detail?.sections ?? [])
    for (const r of s.rows) {
      if (r.meta?.en.includes(TOKEN))
        add(path, title, `“${s.title.en}”, ${r.text.en}: ${show(r.meta.en)}`);
      else if (r.date === null) add(path, title, `“${s.title.en}”, ${r.text.en}: the date.`);
    }
  for (const t of p.detail?.timeline ?? []) {
    if (t.when?.en.includes(TOKEN)) add(path, title, `Timeline, ${t.text.en}: ${show(t.when.en)}`);
    else if (t.when === null || t.date === null)
      add(path, title, `Timeline, ${t.text.en}: when it happened.`);
  }
}

// ---------------------------------------------------------------- History and resources

type Anniversary = {
  year: number;
  items: Array<{ title: LT; wording: LT | null; note: LT | null }>;
};
for (const y of read<Anniversary[]>("anniversaries.json"))
  for (const i of y.items) {
    const where = `${i.title.en} (${y.year})`;
    const title = "History: Anniversary archives";
    if (i.wording === null)
      add(
        "/history/anniversary-archives",
        title,
        `${where}: the wording, transcribed from the original.`,
      );
    if (i.note?.en.includes(TOKEN))
      add("/history/anniversary-archives", title, `${where}: ${show(i.note.en)}`);
  }

type Publications = {
  groups: Array<{ title: LT; items: Array<{ title: LT; action: LT | null }> }>;
};
for (const g of read<Publications>("publications.json").groups)
  for (const i of g.items) {
    const title = "Resources: Publications and reports";
    if (i.action === null)
      add(
        "/resources/publications",
        title,
        `${i.title.en} (“${g.title.en}”): a copy or link to the publication.`,
      );
    else if (i.action.en.includes(TOKEN))
      add("/resources/publications", title, `${i.title.en}: ${show(i.action.en)}`);
  }

// Any other {needData} token, so a new one is never missed.
const COVERED = new Set(["projects.json", "anniversaries.json", "publications.json"]);
const others: string[] = [];
for (const file of [
  "about.json",
  "governance.json",
  "events.json",
  "news.json",
  "history.json",
  "conferences.json",
  "forums.json",
  "regions.json",
  "provinces.json",
  "gallery.json",
  "videos.json",
  "articles.json",
  "faq.json",
  "press.json",
  "home.json",
])
  if (!COVERED.has(file))
    JSON.stringify(read<unknown>(file), (_key, value: unknown) => {
      if (typeof value === "string" && value.includes(TOKEN))
        others.push(`${file}: ${show(value)}`);
      return value;
    });
for (const o of others) add("(other content)", "Other content", o);

// ---------------------------------------------------------------- Open questions (follow-ups)

const followUps = readFileSync(join(ROOT, "docs", "follow-ups.md"), "utf8").replace(/\r\n/g, "\n");
const open = followUps.split("\n## Done")[0] ?? "";
const questions: string[] = [];
for (const section of open.split(/\n(?=## \d+\. )/).slice(1)) {
  const heading = /^## (\d+)\. (.+)$/m.exec(section);
  const status = /Status: \*\*(.+?)\*\*/.exec(section)?.[1] ?? "";
  if (!heading || !/WMC/i.test(section)) continue;
  const bullets = section
    .split("\n")
    .filter((l) => /^\s*-\s/.test(l))
    .map((l) => l.replace(/^\s*-\s*/, "").trim());
  // Bullets that ask WMC something; when none are phrased that way, the whole item is open.
  const asks = bullets.filter((l) =>
    /question for wmc|ask wmc|confirm with wmc|check with wmc|requested from wmc|wmc supplies|wmc confirms|send to wmc/i.test(
      l,
    ),
  );
  // Only items whose status waits on WMC, or that ask WMC something directly.
  if (!asks.length && !/wmc/i.test(status)) continue;
  const listed = asks.length ? asks : bullets;
  questions.push(
    `### ${heading[1]}. ${heading[2]}\n\nStatus: ${status}\n\n${listed.map((a) => `- ${a}`).join("\n")}`,
  );
}

// ---------------------------------------------------------------- Report

const ordered = [...pages.entries()].sort(([a], [b]) => {
  const rank = (p: string) => (p.startsWith("/") ? 0 : 1);
  return rank(a) - rank(b) || a.localeCompare(b);
});
const total = ordered.reduce((n, [, p]) => n + p.items.length, 0);

const lines = [
  "# Still needed from WMC",
  "",
  "Generated by `pnpm need-data` from the site content and `docs/follow-ups.md`. Do not edit by hand; run the script again after content changes.",
  "",
  `Every item below shows on the site as “Need data from WMC” until WMC supplies it. ${total} items on ${ordered.length} pages, and ${questions.length} open questions.`,
  "",
  "Pages marked “not built yet” will show these items once the page is built.",
  "",
  "## By page",
  "",
];
const BUILT = /^\/$|^\/about\/|^\/governance\/|^\/global-network|^\/forums|^\(every page\)$/;
for (const [path, page] of ordered) {
  const built = BUILT.test(path) ? "" : " (not built yet)";
  lines.push(`### ${page.title}`, "", `Where: \`${path}\`${built}`, "");
  for (const item of page.items) lines.push(`- ${item}`);
  lines.push("");
}
lines.push(
  "## Open questions for WMC",
  "",
  "From `docs/follow-ups.md`.",
  "",
  questions.join("\n\n"),
  "",
);

writeFileSync(join(ROOT, "docs", "need-data-report.md"), lines.join("\n"));
console.log(
  `need-data: ${total} items on ${ordered.length} pages, ${questions.length} open questions → docs/need-data-report.md`,
);
