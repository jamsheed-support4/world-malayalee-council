// Batch 2: projects, events, WMC news, press coverage, milestones and conferences.
// Called from scripts/extract-content.ts after the organisation data is built, so
// people named in these records can be linked to existing person records.
// Batch 2 never creates people. The only changes are those in docs/content-inventory.md §4.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type {
  Conference,
  DatePrecision,
  DetailRow,
  Event,
  FundingLine,
  History,
  LocalizedText,
  Milestone,
  NewsItem,
  Person,
  PressCoverage,
  Project,
  ProjectDetail,
  Records,
  Theme,
} from "../../src/lib/schemas/index.ts";
import { DatePrecision as DatePrecisionSchema } from "../../src/lib/schemas/index.ts";
import {
  alignName,
  cleanText,
  inlineNeedData,
  isUnknown,
  knownOrNull,
  localized,
  markContentText,
  nameCore,
  note,
  slugify,
} from "./clean.ts";
import {
  literalAfter,
  evaluate,
  pageLiteral,
  pageScript,
  readReference,
  REFERENCE,
} from "./sources.ts";

type LT = LocalizedText;

const IMPACT = "WMC Impact.dc.html";
const EVENTS = "WMC Events.dc.html";
const NEWS = "WMC News.dc.html";
const HISTORY = "WMC History.dc.html";
const LP = "WMC Landing Page.dc.html";

/** Text as displayed: cleaned, with Malayalam where the dictionary has it, inline unknowns tokenised. */
export function lt(en: string, where: string): LT {
  const v = localized(inlineNeedData(en, where), where);
  return v.ml ? { en: v.en, ml: inlineNeedData(v.ml, `${where} (ml)`) } : { en: v.en };
}
/** Like `lt`; an empty or wholly unknown value becomes null. */
export function ltOrNull(value: string | null | undefined, where: string): LT | null {
  const known = knownOrNull(value, where);
  return known === null ? null : lt(known, where);
}
/** English and Malayalam given side by side by the reference (home page string tables). */
function pair(en: string, ml: string | undefined, where: string): LT {
  const e = cleanText(en, where);
  if (ml) markContentText(en, e);
  return ml ? { en: e, ml: cleanText(ml, `${where} (ml)`) } : { en: e };
}

export function assetExists(path: string, where: string): string {
  // An original placed in public/images/ (a supplied gallery photo), by its site path. The live
  // host is case-sensitive and Windows is not, so every name must match the disk exactly.
  if (path.startsWith("/images/")) {
    let dir = join(REFERENCE, "..", "public");
    for (const name of path.slice(1).split("/")) {
      if (!existsSync(dir) || !readdirSync(dir).includes(name))
        throw new Error(`${where}: missing file public${path} (names are case-sensitive)`);
      dir = join(dir, name);
    }
    return path;
  }
  if (!existsSync(join(REFERENCE, path))) throw new Error(`${where}: missing asset ${path}`);
  return path;
}

// ---------------------------------------------------------------- People named in records

/** What could not be linked, for docs/follow-ups.md and the report. */
export type LinkReport = {
  links: Array<{ where: string; text: string; personId: string }>;
  ambiguous: Array<{ where: string; text: string; personIds: string[] }>;
  nearMisses: Array<{ where: string; personId: string; name: string }>;
};

/**
 * Finds people named in text. Only exact matches link: the full name as displayed, or the
 * name without titles when it has two words or more and belongs to one person only.
 */
/** Text spelling → person name, for spellings that differ only in spacing. */
const TEXT_ALIASES: Record<string, string> = { "Dr. P.B. Boss": "Dr. P. B. Boss" };

/**
 * "Amount {needData}" / "Date {needData}" in display text is a missing field value:
 * the field is also stored as null in its own property (the token stays in the text).
 */
function missing<F extends "amount" | "date">(
  field: F,
  texts: Array<LT | null | undefined>,
  where: string,
): { [K in F]?: null } {
  const label = field === "amount" ? "Amount" : "Date";
  if (!texts.some((t) => t?.en.includes(`${label} {needData}`))) return {};
  note("missing field → null in its own property", where, `${label} {needData}`, `${field}: null`);
  return { [field]: null } as { [K in F]?: null };
}

function makeLinker(people: Person[], report: LinkReport) {
  const byKey = new Map<string, Set<string>>();
  const add = (key: string, id: string) => {
    if (!byKey.has(key)) byKey.set(key, new Set());
    byKey.get(key)!.add(id);
  };
  const loose = (s: string) =>
    s
      .toLowerCase()
      .replace(/\b(dr|adv|prof|shri|smt|mr|mrs|hon)\.?\s+/g, "")
      .replace(/[^a-z]+/g, "");
  // Spellings in text that differ only in spacing from a person's name (project decision, 9 Nov 2026).
  // The text keeps its own spelling; only the link is added.
  for (const [alias, name] of Object.entries(TEXT_ALIASES)) {
    const p = people.find((x) => x.name === name);
    if (!p) throw new Error(`Alias ${alias}: no person ${name}`);
    add(alias, p.id);
    add(nameCore(alias), p.id);
  }
  const looseKeys: Array<[string, string, string]> = [];
  for (const p of people) {
    // One-word names ("Denson", "Kumar") would match inside other names, so they never link.
    const core = nameCore(p.name).replace(/\s+\([^)]*\)$/, "");
    if (core.split(/\s+/).length < 2) continue;
    add(p.name, p.id);
    add(core, p.id);
    const l = loose(core);
    if (l.length >= 6) looseKeys.push([l, p.id, p.name]);
  }
  const keys = [...byKey.keys()].sort((a, b) => b.length - a.length);
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = keys.map(
    (k) => [k, new RegExp(`(?<![\\w.])${escape(k)}(?![\\w])`, "g")] as const,
  );

  return (texts: Array<LT | string | null | undefined>, where: string): string[] => {
    const found = new Set<string>();
    for (const t of texts) {
      const text = typeof t === "string" ? t : t?.en;
      if (!text) continue;
      let masked = text;
      for (const [key, re] of patterns) {
        re.lastIndex = 0;
        if (!re.test(masked)) continue;
        const ids = [...byKey.get(key)!];
        if (ids.length === 1) {
          found.add(ids[0]!);
          report.links.push({ where, text: key, personId: ids[0]! });
        } else report.ambiguous.push({ where, text: key, personIds: ids });
        masked = masked.replace(re, (m) => " ".repeat(m.length));
      }
      // Close spellings that are not linked (e.g. "Dr. P.B. Boss" / "Dr. P. B. Boss").
      const flat = loose(text);
      for (const [l, id, name] of looseKeys) {
        if (!found.has(id) && flat.includes(l))
          report.nearMisses.push({ where, personId: id, name });
      }
    }
    return [...found].sort();
  };
}

// ---------------------------------------------------------------- Projects

/**
 * Detail page slugs (docs/route-map.md table E). The reference also gives womens-aid a
 * detail page, which table E leaves out (docs/follow-ups.md).
 */
const PROJECT_SLUG: Record<string, string> = {
  karunya: "karunya-bhavanam",
  mangalyam: "mangalyam-mass-wedding",
  altius: "altius-leadership-programme",
  poonthura: "poonthura-womens-training-centre",
  ihmf: "international-health-and-medical-forum",
  sharjah: "sharjah-province-programme",
  "womens-aid": "global-womens-forum-aid",
};

type RawRow = { a: string; b: string };
type RawDetail = {
  status: string;
  themes: string;
  purpose: string[];
  quote?: string;
  quoteBy?: string;
  src: string;
  sections?: Array<{ title: string; intro?: string; rows?: RawRow[] }>;
  facts: Array<[string, string]>;
  outcomes?: boolean;
};

function extractProjects(link: ReturnType<typeof makeLinker>, personByName: Map<string, string>) {
  const THEMES = pageLiteral<Array<[string, string, string]>>(IMPACT, "const THEMES =");
  const P = pageLiteral<Array<[string, string, string[], string, string, string, string]>>(
    IMPACT,
    "const P =",
  );
  const RW = (a: string, b?: string): RawRow => ({ a, b: b || "" });
  const DETAIL = pageLiteral<Record<string, RawDetail>>(IMPACT, "const DETAIL =", { RW });
  const script = pageScript(IMPACT);
  const OUTCOMES = evaluate<Array<{ label: string; what: string; ev: string }>>(
    literalAfter(script, "outcomes:", script.indexOf("outcomes: [")),
  );
  const TIMELINE = evaluate<Array<{ what: string; when: string; precision: string }>>(
    literalAfter(script, "timeline:", script.indexOf("timeline: [")),
  );

  const themes: Theme[] = THEMES.map(([slug, name, description]) => ({
    slug,
    name: lt(name, `theme ${slug}`),
    description: lt(description, `theme ${slug}`),
  }));

  const row = (r: RawRow, where: string): DetailRow => {
    // A row that is a person's name is a name field: the 2026–28 spelling applies.
    const aligned = alignName(r.a, where);
    const personId = personByName.get(aligned) ?? null;
    const text = lt(personId ? aligned : r.a, where);
    const meta = r.b ? lt(r.b, `${where} meta`) : null;
    return { text, meta, personId, ...missing("date", [text, meta], where) };
  };

  const funding = (label: string, where: string): FundingLine | null => {
    const o = OUTCOMES.find((x) => x.label === label);
    if (!o) throw new Error(`Karunya outcome ${label} not found`);
    if (isUnknown(o.ev)) {
      note("outcome without evidence → not stored", `${where} ${label}`, `${o.what}: ${o.ev}`, "");
      return null;
    }
    return { what: lt(o.what, `${where} ${label}`), evidence: lt(o.ev, `${where} ${label}`) };
  };

  const projects: Project[] = P.map(([id, name, themeKeys, region, status, desc, src]) => {
    const where = `project ${id}`;
    note(
      "remove Souvenir page citation",
      `${where} source`,
      `Source: WMC project details${src}`,
      "Source: WMC project details",
    );
    const label = /^Completed/.test(status) ? "Completed" : status;
    const statusKey =
      label === "Completed"
        ? "completed"
        : label === "Ongoing"
          ? "ongoing"
          : label === "Planned"
            ? "planned"
            : "other";
    const D = DETAIL[id];
    let detail: ProjectDetail | null = null;
    if (D) {
      const timeline = D.outcomes
        ? TIMELINE.map((t, i) => {
            const w = `${where} timeline ${i + 1}`;
            const precision = DatePrecisionSchema.safeParse(t.precision);
            if (!precision.success)
              note("unknown value → <NeedData />", `${w} precision`, t.precision, "null");
            const when = ltOrNull(t.when, w);
            return {
              text: lt(t.what, w),
              when,
              precision: precision.success ? (precision.data as DatePrecision) : null,
              ...missing("date", [when], w),
            };
          })
        : [];
      detail = {
        status: lt(D.status, where),
        primaryTheme: D.themes,
        purpose: D.purpose.map((p) => lt(p, `${where} purpose`)),
        quote: D.quote ? lt(D.quote, `${where} quote`) : null,
        quoteBy: D.quoteBy ? lt(D.quoteBy, `${where} quote`) : null,
        source: lt(D.src, `${where} detail source`),
        sections: (D.sections ?? []).map((s) => ({
          title: lt(s.title, `${where} section`),
          intro: s.intro ? lt(s.intro, `${where} section ${s.title}`) : null,
          rows: (s.rows ?? []).map((r) => row(r, `${where} · ${s.title}`)),
        })),
        facts: D.facts.map(([k, v]) => ({
          label: lt(k, `${where} fact`),
          value: lt(v, `${where} fact ${k}`),
        })),
        timeline,
      };
    }
    const nameLt = lt(name, where);
    const summary = lt(desc, where);
    const people = link(
      [
        nameLt,
        summary,
        ...(detail?.purpose ?? []),
        detail?.quoteBy,
        ...(detail?.sections ?? []).flatMap((s) => [
          s.intro,
          ...s.rows.flatMap((r) => [r.text, r.meta]),
        ]),
        ...(detail?.facts ?? []).map((f) => f.value),
        ...(detail?.timeline ?? []).map((t) => t.text),
      ],
      where,
    );
    return {
      id,
      slug: D ? (PROJECT_SLUG[id] ?? null) : null,
      name: nameLt,
      themes: themeKeys,
      region: lt(region, where),
      status: lt(status, where),
      statusKey,
      summary,
      source: lt("WMC project details", where),
      pledged: D?.outcomes ? funding("Pledged", where) : null,
      paid: D?.outcomes ? funding("Paid", where) : null,
      delivered: D?.outcomes ? funding("Delivered", where) : null,
      ...missing("amount", [summary], where),
      detail,
      people,
    };
  });
  for (const id of Object.keys(DETAIL)) {
    if (!PROJECT_SLUG[id]) throw new Error(`No detail slug for project ${id}`);
  }
  return { themes, projects };
}

// ---------------------------------------------------------------- Events

type RawEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  precision: string;
  region: string;
  type: string;
  venue: string;
  host: string;
  coorg: string;
  summary: string;
  objectives: string[];
  activities: string[];
  report: string;
  reportSource: string;
  outcomes: Array<[string, string]>;
  sources: string;
};

function extractEvents(link: ReturnType<typeof makeLinker>): Event[] {
  const SAMPLES = pageLiteral<RawEvent[]>(EVENTS, "const SAMPLES =");
  return SAMPLES.map((e) => {
    const where = `event ${e.id}`;
    // The event page shows the report (and its source) only when it differs from the summary.
    const sameReport = !e.report || e.report === e.summary;
    if (sameReport && e.report)
      note("not displayed → not stored", `${where} report`, "report identical to summary", "null");
    const precision = DatePrecisionSchema.parse(e.precision);
    const title = lt(e.title, where);
    const host = ltOrNull(e.host, `${where} host`);
    const coOrganisers = ltOrNull(e.coorg, `${where} co-organisers`);
    const summary = lt(e.summary, where);
    const report = sameReport ? null : lt(e.report, `${where} report`);
    const outcomes = e.outcomes
      .filter(([, v]) => !!v)
      .map(([text, evidence]) => ({
        text: lt(text, `${where} outcome`),
        evidence: lt(evidence, `${where} outcome`),
      }));
    return {
      slug: e.id,
      title,
      start: e.start || null,
      end: e.end || null,
      precision,
      region: lt(e.region, where),
      type: lt(e.type, where),
      venue: ltOrNull(e.venue, `${where} venue`),
      host,
      coOrganisers,
      summary,
      objectives: e.objectives.map((o) => lt(o, `${where} objective`)),
      activities: e.activities.map((a) => lt(a, `${where} activity`)),
      report,
      reportSource: sameReport ? null : ltOrNull(e.reportSource, `${where} report source`),
      outcomes,
      sources: ltOrNull(e.sources, `${where} sources`),
      people: link(
        [title, host, coOrganisers, summary, report, ...outcomes.map((o) => o.text)],
        where,
      ),
    };
  });
}

// ---------------------------------------------------------------- News (the 25 items the News page shows)

/**
 * The News page shows the home page's NEWS list (loaded into the CMS store by the home page)
 * and hides its own SAMPLE_NEWS. Old mockup ids n1…n15 pointed at SAMPLE_NEWS items; these are
 * the displayed items with the same story (by sort date). n12, n10, n5, n4 and n3 have none.
 */
const LEGACY_NEWS: Record<string, string> = {
  "2026-08-24": "n15",
  "2026-05-14": "n14",
  "2026-02-27": "n13",
  "2025-12": "n11",
  "2025-10-02": "n9",
  "2025-08-09": "n8",
  "2025-07-25": "n7",
  "2025-06-08": "n6",
  "2024-08-02": "n2",
  "2024-05-26": "n1",
};

function precisionOf(label: string, where: string): DatePrecision {
  const M =
    "(?:January|February|March|April|May|June|July|August|September|October|November|December)";
  if (new RegExp(`^\\d{1,2}–\\d{1,2} ${M} \\d{4}$`).test(label)) return "day range";
  if (new RegExp(`^\\d{1,2} ${M} \\d{4}$`).test(label)) return "day";
  if (new RegExp(`^${M}–${M} \\d{4}$`).test(label)) return "month range";
  if (new RegExp(`^${M} \\d{4}$`).test(label)) return "month";
  throw new Error(`${where}: date label not understood: ${label}`);
}

function extractNews(link: ReturnType<typeof makeLinker>): NewsItem[] {
  const RAW = pageLiteral<
    Array<{
      iso: string;
      date: string;
      tag: string;
      headline: string;
      summary: string;
      src: string;
    }>
  >(LP, "const NEWS =");
  const used = new Set<string>();
  const items = RAW.map((n): NewsItem => {
    const year = Number(n.iso.slice(0, 4));
    const slug = slugify(n.headline.replace(/[’'“”]/g, ""));
    const where = `news ${year}/${slug}`;
    const legacyId = LEGACY_NEWS[n.iso] ?? null;
    if (legacyId) used.add(n.iso);
    const title = lt(n.headline, where);
    // The News page shows the CMS copy: type "Announcement", no forum, source without "Source: ".
    const summary = lt(n.summary || `${n.headline}.`, where);
    return {
      year,
      slug,
      date: n.iso,
      dateLabel: lt(n.date, `${where} date`),
      precision: precisionOf(n.date, where),
      region: lt(n.tag, where),
      type: lt("Announcement", where),
      forum: null,
      title,
      summary,
      source: lt(n.src.replace(/^Source:\s*/, ""), `${where} source`),
      legacyId,
      people: link([title, summary], where),
    };
  });
  for (const iso of Object.keys(LEGACY_NEWS)) {
    if (!used.has(iso)) throw new Error(`Legacy news id ${LEGACY_NEWS[iso]}: no item dated ${iso}`);
  }
  return items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

// ---------------------------------------------------------------- Press coverage

/**
 * Print rows of the reference the site leaves out. p14 is a photo of the Kottayam Press Club press
 * conference, shown as the gallery album "Kottayam Press Conference", not a clipping (project
 * owner, 9 December 2026; scripts/extract/supplied-gallery.ts).
 */
const PRINT_LEFT_OUT = new Set(["p14"]);

function extractPress(link: ReturnType<typeof makeLinker>): PressCoverage {
  const ONLINE = pageLiteral<string[][]>(NEWS, "const PRESS_ONLINE =");
  const SOCIAL = pageLiteral<string[][]>(NEWS, "const PRESS_SOCIAL =");
  const PRINT = pageLiteral<string[][]>(NEWS, "const PRESS_PRINT =").filter(
    ([id, , , , headline]) => {
      if (!PRINT_LEFT_OUT.has(id!)) return true;
      note("left out: press print row (gallery photo)", `press print ${id}`, headline!, "");
      return false;
    },
  );
  const TOPICS = pageLiteral<string[]>(NEWS, "const PRESS_TOPICS =");
  const topicSlug = (t: string) => slugify(t);
  return {
    online: ONLINE.map(([outlet, domain, language, date, headline, url]) => {
      const where = `press online ${domain}`;
      const h = lt(headline!, where);
      return {
        outlet: cleanText(outlet!, where),
        domain: domain!,
        language: lt(language!, where),
        date: lt(date!, where),
        headline: h,
        url: url!,
        people: link([h], where),
      };
    }),
    social: SOCIAL.map(([platform, label, url]) => ({
      platform: platform!,
      label: lt(label!, `press social ${url}`),
      url: url!,
    })),
    print: PRINT.map(([id, publication, dateline, topic, headline]) => {
      const where = `press print ${id}`;
      if (!TOPICS.includes(topic!)) throw new Error(`${where}: unknown topic ${topic}`);
      const h = lt(headline!, where);
      return {
        id: id!,
        publication: lt(publication!, where),
        dateline: lt(dateline!, where),
        topic: topicSlug(topic!),
        headline: h,
        image: assetExists(`assets/press/${id}.jpg`, where),
        people: link([h], where),
      };
    }),
    topics: TOPICS.map((t) => ({ slug: topicSlug(t), name: lt(t, "press topic") })),
  };
}

// ---------------------------------------------------------------- History: milestones

type RawMilestone = {
  id: string;
  date: string;
  precision: string;
  cat: string;
  title: string;
  text: string;
  source: string;
};

/** Designer notes in milestone text, removed (inventory §4.7). */
const MILESTONE_NOTES: Record<string, string> = {
  founding: " (The Chairman’s letter on p17 says 5 July, treated as a typo.)",
};

function extractHistory(link: ReturnType<typeof makeLinker>): History {
  const CATS = pageLiteral<Array<[string, string]>>(HISTORY, "const CATS =");
  const M = pageLiteral<RawMilestone[]>(HISTORY, "const M =");
  const UNDATED = pageLiteral<Array<[string, string]>>(HISTORY, "const UNDATED =");
  const MPH = pageLiteral<Record<string, [string, string]>>(HISTORY, "const MPH =");

  const milestones: Milestone[] = M.map((m) => {
    const where = `milestone ${m.id}`;
    let text = m.text;
    const designerNote = MILESTONE_NOTES[m.id];
    if (designerNote) {
      if (!text.endsWith(designerNote)) throw new Error(`${where}: designer note changed`);
      text = text.slice(0, -designerNote.length);
      note("designer note removed", where, m.text, text);
    }
    const ph = MPH[m.id];
    const photo =
      ph && ph[0] ? { src: assetExists(ph[0], where), alt: lt(ph[1], `${where} photo`) } : null;
    const title = lt(m.title, where);
    const body = lt(text, where);
    return {
      id: m.id,
      date: lt(m.date, `${where} date`),
      precision: DatePrecisionSchema.parse(m.precision),
      category: m.cat,
      title,
      text: body,
      source: m.source ? lt(m.source, `${where} source`) : null,
      photo,
      people: link([title, body], where),
    };
  });
  return {
    categories: CATS.filter(([k]) => k !== "all").map(([slug, name]) => ({
      slug,
      name: lt(name, "milestone category"),
    })),
    milestones,
    undated: UNDATED.map(([title, category]) => ({
      title: lt(title, "undated milestone"),
      category,
    })),
  };
}

// ---------------------------------------------------------------- History: conferences

type JourneyCard = { src: string; alt: string; parts: string[] };

/** The home page journey section: one card per conference, text from the L_EN / L_ML tables. */
function journeyCards(): Map<number, JourneyCard> {
  const html = readReference(LP);
  const start = html.indexOf("<!-- S9 journey -->");
  const end = html.indexOf("<!-- S10", start);
  if (start < 0 || end < 0) throw new Error("Journey section not found");
  const section = html.slice(start, end);
  const cards = new Map<number, JourneyCard>();
  for (const chunk of section.split("<div data-jstop").slice(1)) {
    const img = chunk.match(/<img src="([^"]+)"[^>]*alt="([^"]*)"/);
    const parts = [...chunk.matchAll(/<p[^>]*>(.*?)<\/p>/g)].map((m) => m[1]!.trim());
    if (!img || parts.length < 3) throw new Error("Journey card not understood");
    cards.set(Number(parts[0]), { src: img[1]!, alt: img[2]!, parts: parts.slice(1) });
  }
  return cards;
}

function extractConferences(): Conference[] {
  const CONF = pageLiteral<Array<[number, string, string]>>(HISTORY, "const CONF =");
  const IMG = pageLiteral<Record<string, string>>(HISTORY, "const IMG =");
  const IMG2 = evaluate<Record<string, string>>(literalAfter(pageScript(HISTORY), "const IMG2 ="));
  const L_EN = pageLiteral<Record<string, string>>(LP, "const L_EN =");
  const L_ML = pageLiteral<Record<string, string>>(LP, "const L_ML =");
  const cards = journeyCards();
  const latest = Math.max(...CONF.map(([y]) => y));

  return CONF.map(([year, place, ed]) => {
    const where = `conference ${year}`;
    const [edition, ...details] = ed.split(" · ");
    if (!edition || !/^\d+(st|nd|rd|th)$/.test(edition)) throw new Error(`${where}: edition ${ed}`);
    const src = IMG[year] ? `assets/opt/journey/${IMG[year]}.webp` : (IMG2[year] ?? null);
    const card = cards.get(year);
    if (!card) throw new Error(`${where}: no journey card`);
    if (src && card.src !== src) throw new Error(`${where}: History and home use different images`);
    // A card line is "{{ L.key }}" or empty.
    const text = (part: string | undefined, label: string): LT | null => {
      if (!part) return null;
      const key = part.match(/^\{\{\s*L\.(\w+)\s*\}\}$/)?.[1];
      if (!key || !L_EN[key]) throw new Error(`${where}: journey ${label} not understood: ${part}`);
      return pair(L_EN[key]!, L_ML[key], `${where} journey ${label}`);
    };
    const [caption, city, line, tag] = card.parts;
    return {
      year,
      edition: lt(edition, where),
      place: lt(place, where),
      details: details.map((d) => lt(d, where)),
      current: year === latest,
      image: src ? { src: assetExists(src, where), alt: lt(card.alt, `${where} image`) } : null,
      journey: {
        caption: text(caption, "caption")!,
        city: text(city, "city")!,
        line: text(line, "line"),
        tag: text(tag, "tag"),
      },
    };
  });
}

// ---------------------------------------------------------------- All

export function extractRecords(people: Person[]): { records: Records; links: LinkReport } {
  const report: LinkReport = { links: [], ambiguous: [], nearMisses: [] };
  const link = makeLinker(people, report);
  const personByName = new Map(people.map((p) => [p.name, p.id]));
  const { themes, projects } = extractProjects(link, personByName);
  const records: Records = {
    themes,
    projects,
    events: extractEvents(link),
    news: extractNews(link),
    press: extractPress(link),
    history: extractHistory(link),
    conferences: extractConferences(),
  };
  // Drop near misses for people who were linked in the same record.
  report.nearMisses = report.nearMisses.filter(
    (n) => !report.links.some((l) => l.where === n.where && l.personId === n.personId),
  );
  return { records, links: report };
}
