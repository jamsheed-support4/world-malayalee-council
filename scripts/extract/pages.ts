// About and Governance page content → src/content/about.json and governance.json:
// the lists and long texts of WMC About.dc.html and WMC Governance.dc.html, and the
// "Four provisions to know" band of WMC By-Laws.dc.html. Headings and short labels stay
// in the message files. Leadership lists come from the organisation data, not from here.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type {
  AboutContent,
  Founder,
  GlanceFact,
  GovernanceContent,
  LocalizedText,
  Person,
  RoleDuty,
  StatKey,
  StoredStats,
} from "../../src/lib/schemas/index.ts";
import { type LegacyData, resolveLegacyHash } from "../../src/lib/legacy-hash-map.ts";
import { cleanText, dictionaryLookup, knownOrNull, localized, note } from "./clean.ts";
import { evaluate, literalAfter, pageLiteral, pageScript, readReference } from "./sources.ts";

const AB = "WMC About.dc.html";
const GOV = "WMC Governance.dc.html";
const BYLAWS = "WMC By-Laws.dc.html";

const BL = "By-Laws";
const SV = "WMC records";
const UV = "Need data from WMC";

const STATS = JSON.parse(
  readFileSync(join(import.meta.dirname, "..", "..", "src", "content", "stats.json"), "utf8"),
) as StoredStats;

/** Hashes on these pages that are not old page links: where they point on the new site. */
const PAGE_ANCHORS: Record<string, string> = {
  // The story's "Germany, then Austria and London" source links to the founders roll.
  "#founders": "/about/founders",
  // The "Forums" card under "Alongside the Council" pointed at the home section; the
  // Forums pages now exist (follow-up 17, 10 November 2026).
  "#forums": "/forums",
};

const NO_DATA: LegacyData = {
  projects: {},
  news: {},
  events: [],
  milestones: [],
  conferenceYears: [],
  themes: [],
};

/** A reference link (`#art-XXIII`, `#gov-nec`, `#journey`) as a path on the new site. */
function path(hash: string, where: string): string {
  const fixed = PAGE_ANCHORS[hash];
  if (fixed) return fixed;
  const action = resolveLegacyHash(hash, NO_DATA);
  if (action.kind === "redirect") return action.path;
  if (action.kind === "section") return `/#${action.id}`;
  throw new Error(`${where}: no new path for ${hash}`);
}

/** HTML without style attributes, decorative spans and line breaks between tags. */
function bare(html: string): string {
  return html
    .replace(/ style(?:-hover)?="[^"]*"/g, "")
    .replace(/<span aria-hidden="true"><\/span>/g, "")
    .replace(/>\s+</g, "><");
}

const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const items = (ul: string) => [...ul.matchAll(/<li>(.*?)<\/li>/g)].map((m) => textOf(m[1] ?? ""));

/** Long text: stored with its Malayalam here, so the message files leave it out. */
const lt = (text: string, where: string): LocalizedText => localized(text, where);

/**
 * Short labels and titles (tab labels, headings): menus and other pages show the same words,
 * so they stay in the message files as well.
 */
function label(text: string, where: string): LocalizedText {
  const en = cleanText(text, where);
  const ml = dictionaryLookup(text) ?? dictionaryLookup(en);
  return ml ? { en, ml: cleanText(ml, `${where} (ml)`) } : { en };
}

/**
 * Figures WMC has changed since the reference was made: the reference value and the new one.
 * Provinces: Brampton added in November 2026 (scripts/extract/supplied-leadership.ts).
 */
const AGREED_STAT_CHANGES: Partial<
  Record<StatKey, { reference: string; now: string; source?: { reference: string; now: string } }>
> = {
  provinces: {
    reference: "46",
    now: "47",
    source: {
      reference: "45 provinces plus Al Ain",
      now: "45 provinces plus Al Ain and Brampton",
    },
  },
};

/** The stat's source as the reference shows it, or the agreed new one. */
function checkSource(key: StatKey, shown: string, expected: string | null, where: string): void {
  const agreed = AGREED_STAT_CHANGES[key]?.source;
  if (agreed && shown === agreed.reference && expected === agreed.now) {
    note("figure source changed by WMC", where, shown, expected);
    return;
  }
  if (shown !== expected)
    throw new Error(`${where}: source "${shown}" differs from stats.json "${expected}"`);
}

/** The value is shown as the reference displays it; fails if it no longer matches stats.json. */
function checkStat(key: StatKey, shown: string, expected: string, where: string): void {
  const agreed = AGREED_STAT_CHANGES[key];
  if (agreed && shown === agreed.reference && expected === agreed.now) {
    note("figure changed by WMC", where, shown, expected);
    return;
  }
  if (shown !== expected)
    throw new Error(`${where}: reference shows "${shown}", stats.json gives "${expected}"`);
}

// ---------------------------------------------------------------- About

type RawPage = { key: string; href: string; label: string; title: string; lede: string };
type RawStory = {
  when: string;
  title: string;
  body: string;
  source: string;
  href: string;
  flag: string;
};
type RawFact = { label: string; value: string; source: string };
type RawFounder = { role: string; years: string; name: string; note: string; source: string };

const ABOUT_PATHS: Record<string, string> = {
  story: "/about/our-story",
  objectives: "/about/objectives-and-values",
  founders: "/about/founders",
  identity: "/about/who-we-are",
};

/**
 * Founder names that match a person record but may be a different person (decided
 * 10 November 2026): shown as plain text until WMC confirms (docs/follow-ups.md item 17).
 */
const NOT_LINKED = new Set(["Joseph Mathew", "Antony Thevarpadam"]);

/**
 * Founder names linked to a person shown with a longer name (confirmed by the project owner,
 * 17 November 2026). The roll keeps its own spelling.
 */
const FOUNDER_ALIASES: Record<string, string> = {
  "George Choorapoykayil": "George Joseph Choorapoykayil",
};

/** Words the About page uses for a figure ("Six" Regional Councils). */
const NUMBER_WORDS: Record<string, string> = { "6": "Six" };

export function extractAbout(
  people: Person[],
  conferenceYears: number[],
  keralaUnitCount: number,
): AboutContent {
  const scope = { BL, SV, UV, icon: () => null };
  const lit = <T>(marker: string) => pageLiteral<T>(AB, marker, scope);
  const byName = new Map(people.map((p) => [p.name, p.id]));

  const pages = lit<RawPage[]>("const PAGES =").map((p) => {
    const where = `about page ${p.key}`;
    const target = ABOUT_PATHS[p.key];
    if (!target || path(p.href, where) !== target) throw new Error(`${where}: unexpected path`);
    return {
      key: p.key,
      path: target,
      label: label(p.label, where),
      title: label(p.title, where),
      lede: label(p.lede, where),
    };
  });

  const timeline = lit<RawStory[]>("const STORY =").map((s, i) => {
    const where = `about story ${i + 1}`;
    if (s.flag) throw new Error(`${where}: unexpected flag ${s.flag}`);
    return {
      when: label(s.when, where),
      title: label(s.title, where),
      body: lt(s.body, where),
      source: label(s.source, where),
      href: path(s.href, where),
    };
  });

  // The "Who we are" card is written into the page HTML.
  const html = bare(readReference(AB));
  const card =
    /<section><h2>(Who we are)<\/h2><p>(.*?)<\/p><h3>(.*?)<\/h3><ul>(.*?)<\/ul><h3>(.*?)<\/h3><p>(.*?)<\/p><h3>(.*?)<\/h3><ul>(.*?)<\/ul><blockquote>(.*?)<\/blockquote><p>Source: (.*?)<\/p><\/section>/.exec(
      html,
    );
  if (!card) throw new Error("About: Who we are card not found");
  const c = (i: number) => textOf(card[i] ?? "");
  const organised = items(card[4] ?? "").map((t, i) => {
    const where = `about who we are organised ${i + 1}`;
    const provinces = STATS.provinces.value;
    if (!provinces) throw new Error("stats.json: provinces has no value");
    // The provinces figure comes from stats.json.
    // Kerala units: computed from the unit records (provinces.json `units`).
    const tokened = t
      .replace(`${provinces} provinces`, "{provinces} provinces")
      .replace(`${keralaUnitCount} named units`, "{unitsInKerala} named units");
    if (tokened !== t) note("figure from stats.json or computed", where, t, tokened);
    return { en: tokened };
  });
  const whoWeAre = {
    title: label(c(1), "about who we are"),
    text: lt(c(2), "about who we are"),
    organisedTitle: label(c(3), "about who we are"),
    organised,
    forumsTitle: label(c(5), "about who we are"),
    forums: lt(c(6), "about who we are"),
    highlightsTitle: label(c(7), "about who we are"),
    highlights: items(card[8] ?? "").map((t, i) => lt(t, `about highlight ${i + 1}`)),
    quote: lt(c(9), "about who we are quote"),
    source: lt(c(10), "about who we are source"),
  };

  const first = Math.min(...conferenceYears);
  const last = Math.max(...conferenceYears);
  const FACT_STAT: Record<string, { stat: keyof StoredStats; format: GlanceFact["format"] }> = {
    Founded: { stat: "founded", format: null },
    "Regional Councils": { stat: "regionalCouncils", format: "words" },
    "Global conferences": { stat: "globalConferences", format: "withYears" },
    Provinces: { stat: "provinces", format: null },
    Countries: { stat: "countries", format: null },
  };
  const facts: GlanceFact[] = lit<RawFact[]>("const FACTS =").map((f) => {
    const where = `about fact ${f.label}`;
    const figure = FACT_STAT[f.label];
    if (!figure) {
      return {
        label: label(f.label, where),
        stat: null,
        format: null,
        value: label(f.value, where),
        source: label(f.source, where),
      };
    }
    const stat = STATS[figure.stat];
    const value = stat.value ?? "";
    const shown =
      figure.format === "words"
        ? (NUMBER_WORDS[value] ?? value)
        : figure.format === "withYears"
          ? `${value} (${first}–${last})`
          : value;
    checkStat(figure.stat, f.value, shown, where);
    checkSource(figure.stat, f.source, stat.source, where);
    return { label: label(f.label, where), ...figure, value: null, source: null };
  });

  const objectives = lit<Array<{ title: string; text: string }>>("const OBJECTIVES =").map(
    (o, i) => ({
      title: label(o.title, `about objective ${i + 1}`),
      text: lt(o.text, `about objective ${i + 1}`),
    }),
  );
  const values = lit<Array<{ title: string; hint: string }>>("const VALUES =").map((v, i) => ({
    title: label(v.title, `about value ${i + 1}`),
    hint: lt(v.hint, `about value ${i + 1}`),
  }));

  const founders: Founder[] = lit<RawFounder[]>("const FOUNDERS =").map((f) => {
    const where = `about founder ${f.role}`;
    const known = knownOrNull(f.name, where);
    const names =
      known === null
        ? null
        : known.split(/,\s*/).map((name) => {
            const match = byName.get(FOUNDER_ALIASES[name] ?? name) ?? null;
            if (match && NOT_LINKED.has(name)) {
              note("founder not linked (same person not confirmed)", where, name, "plain text");
              return { name, personId: null };
            }
            const personId = match;
            if (personId) note("founder linked to person", where, name, personId);
            return { name, personId };
          });
    let source = f.source;
    if (source.endsWith("; name pending")) {
      source = source.replace(/; name pending$/, "");
      note("designer note removed", where, f.source, source);
    }
    const knownSource = knownOrNull(source, `${where} source`);
    const founder: Founder = {
      role: label(f.role, where),
      years: f.years,
      names,
      source: knownSource === null ? null : label(knownSource, where),
    };
    if (f.note) {
      const n = knownOrNull(f.note, `${where} note`);
      founder.note = n === null ? null : lt(n, where);
    }
    return founder;
  });

  const foundingBodies = lit<Array<{ title: string; text: string }>>("const BODIES =").map((b) => ({
    title: label(b.title, "about founding body"),
    text: lt(b.text, "about founding body"),
  }));
  const pillars = lit<Array<{ title: string; text: string; source: string }>>(
    "const PILLARS =",
  ).map((p) => ({
    title: label(p.title, "about pillar"),
    text: lt(p.text, "about pillar"),
    source: label(p.source, "about pillar"),
  }));
  const tiers = lit<Array<{ title: string; text: string }>>("const TIERS =").map((t) => ({
    title: label(t.title, "about tier"),
    text: lt(t.text, "about tier"),
  }));
  const rules = lit<Array<{ text: string; source: string }>>("const RULES =").map((r) => ({
    text: lt(r.text, "about rule"),
    source: label(r.source, "about rule"),
  }));

  // The Vision box's "Pending approval" label is a status note (and a banned word).
  if (!readReference(AB).includes("Pending approval</span>"))
    throw new Error("About: Vision label changed; review the extractor");
  note("status note removed", "about vision", "Pending approval", "");

  return {
    pages,
    story: { timeline, whoWeAre, facts },
    objectives,
    values,
    founders,
    foundingBodies,
    pillars,
    tiers,
    rules,
    // Not approved yet: the page shows <NeedData /> until WMC supplies the wording.
    vision: null,
  };
}

// ---------------------------------------------------------------- Governance

const GOV_PATHS: Record<string, string> = {
  chart: "/governance/structure",
  leaders: "/governance/leadership",
  past: "/governance/past-leadership",
  dallas: "/governance/dallas-2026-committee",
  elections: "/governance/elections",
  nec: "/governance/election-commission",
  advisory: "/governance/advisory-board",
  bylaws: "/governance/by-laws-versions",
};

/** Past-leadership panels in the reference → their role groups. */
const PAST_GROUPS: Record<string, string> = {
  "2024–26": "global-council-2024-26",
  chairs: "global-chairpersons",
  presidents: "global-presidents",
};

const REGION_SLUG: Record<string, string> = {
  America: "america",
  Europe: "europe",
  "Middle East": "middle-east",
  India: "india",
  "Far East & Australia": "far-east-australia",
  Africa: "africa",
};

type Sourced = { title: string; text: string; source: string };

export function extractGovernance(): GovernanceContent {
  const script = pageScript(GOV);
  const inRender = <T>(marker: string, scope: Record<string, unknown> = {}) =>
    evaluate<T>(literalAfter(script, marker, script.indexOf("renderVals()")), scope);

  const pages = pageLiteral<Array<[string, string, string, string]>>(GOV, "const PAGES =").map(
    ([key, name, title, lede]) => {
      const where = `governance page ${key}`;
      const target = GOV_PATHS[key];
      if (!target || path(`#gov-${key}`, where) !== target)
        throw new Error(`${where}: unexpected path`);
      return {
        key,
        path: target,
        label: label(name, where),
        title: label(title, where),
        lede: label(lede, where),
      };
    },
  );

  const regionSlugs = pageLiteral<string[]>(GOV, "const REGIONS =").map((r) => {
    const slug = REGION_SLUG[r];
    if (!slug) throw new Error(`Governance chart: unknown region ${r}`);
    return slug;
  });

  type RawAlongside = Sourced & { tag: string; href: string; line: string };
  const alongside = inRender<RawAlongside[]>("alongside:").map((a) => {
    const where = `governance alongside ${a.title}`;
    return {
      title: label(a.title, where),
      tag: label(a.tag, where),
      affiliate: a.line === "dashed",
      text: lt(a.text, where),
      source: label(a.source, where),
      href: path(a.href, where),
    };
  });

  const bodyNames = ["General Council", "Executive Council", "Cabinet"];
  const levels = inRender<Array<{ level: string; texts: string[] }>>("levels:", {
    lvl: (level: string, ...texts: string[]) => ({ level, texts }),
  }).map(({ level, texts }) => ({
    level: label(level, `governance level ${level}`),
    bodies: texts.map((text, i) => ({
      name: label(bodyNames[i]!, `governance level ${level}`),
      text: lt(text, `governance level ${level}`),
    })),
  }));

  const duties: RoleDuty[] = pageLiteral<Array<[RegExp, string, string]>>(GOV, "const DUTY =").map(
    ([re, text, source]) => {
      if (re.flags !== "i") throw new Error(`Governance duty ${re.source}: unexpected flags`);
      return {
        pattern: re.source,
        text: lt(text, "governance duty"),
        source: label(source, "governance duty"),
      };
    },
  );
  const fallback =
    /DUTY\.find\(\(\[re\]\) => re\.test\(role\)\) \|\| \[null, '([^']+)', '([^']+)'\]/.exec(script);
  if (!fallback) throw new Error("Governance: duty fallback not found");
  const dutyFallback = {
    text: lt(fallback[1]!, "governance duty fallback"),
    source: lt(fallback[2]!, "governance duty fallback"),
  };

  const pastTerms = inRender<Array<{ term: string; ended: string; source: string }>>("pastTerms:", {
    PAST_2426: [],
    CHAIRS: [],
    PRESIDENTS: [],
  }).map((t) => {
    const groupId = PAST_GROUPS[t.term];
    if (!groupId) throw new Error(`Governance past term ${t.term}: no role group`);
    return {
      groupId,
      ended: label(t.ended, `governance past ${t.term}`),
      source: label(t.source, `governance past ${t.term}`),
    };
  });

  const html = bare(readReference(GOV));
  const dallasLine = /<h2>Host Committee, Dallas 2026<\/h2><p>([^<]+)<\/p>/.exec(html)?.[1];
  const dallasParts = dallasLine?.split(" · ") ?? [];
  if (dallasParts.length !== 3 || !dallasParts[2]?.startsWith("Source: "))
    throw new Error("Governance: Dallas committee line changed");
  const dallas = {
    when: lt(dallasParts[0]!, "governance dallas"),
    venue: lt(dallasParts[1]!, "governance dallas"),
    source: lt(dallasParts[2]!.replace(/^Source: /, ""), "governance dallas"),
  };

  const steps = inRender<Sourced[]>("steps:").map((s) => ({
    title: label(s.title, "governance step"),
    text: lt(s.text, "governance step"),
    source: label(s.source, "governance step"),
  }));
  const electionRules = inRender<Sourced[]>("electionRules:").map((r) => ({
    title: label(r.title, "governance election rule"),
    text: lt(r.text, "governance election rule"),
    source: label(r.source, "governance election rule"),
  }));

  // NEC previous term: the closing status sentence is left out (decided 9 November 2026).
  // English only: the reference's Malayalam transliterates the names, which are never translated.
  const necLine = /<p>(Previous term 2024–26: Chief NEC [^<]+)<\/p>/.exec(html)?.[1];
  const STATUS = " 2026–28 members are not published until authenticated.";
  if (!necLine?.endsWith(STATUS)) throw new Error("Governance: NEC previous-term line changed");
  const necPrevious = necLine.slice(0, -STATUS.length);
  note("status note removed", "governance nec previous term", necLine, necPrevious);

  // The amendments note and the "Earlier terms" sentence are status notes too (pages render
  // <NeedData /> or leave them out); checked here so a change in the reference is noticed.
  for (const status of [
    "The list of amendments, with dates and articles changed, will be published once confirmed by the Secretariat.",
    "Earlier terms, back to 1995, will be added as the archive is authenticated.",
  ]) {
    if (!html.includes(status)) throw new Error(`Governance: status note changed: ${status}`);
    note("status note removed", "governance", status, "");
  }

  const band = bare(readReference(BYLAWS));
  const provisions = [
    ...band.matchAll(
      /<a href="(#art-[^"]+)"><span>([^<]+)<\/span><span>([^<]+)<\/span><span>([^<]+)<\/span><\/a>/g,
    ),
  ].map((m) => {
    const where = `by-laws provision ${m[1]}`;
    return {
      label: label(m[2]!, where),
      title: label(m[3]!, where),
      text: lt(m[4]!, where),
      href: path(m[1]!, where),
    };
  });

  return {
    pages,
    chart: { regionSlugs, alongside, levels },
    duties,
    dutyFallback,
    pastTerms,
    dallas,
    steps,
    electionRules,
    necPrevious: { en: necPrevious },
    provisions,
    // The amendments list and the archived copies are not published yet (<NeedData />).
    byLaws: {
      amendments: null,
      archive: ["Founding By-Laws, 1995", "Earlier amended versions"].map((title) => {
        if (!html.includes(title)) throw new Error(`Governance: archive row changed: ${title}`);
        return { title: lt(title, "governance by-laws archive"), file: null };
      }),
    },
  };
}
