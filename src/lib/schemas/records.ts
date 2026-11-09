import { z } from "zod";
import { AssetPath, LocalizedText, PartialDate, SafeText, Slug } from "./common.ts";

/*
 * Batch 2 records: projects, events, news, press coverage, milestones and conferences.
 * Shapes follow the arrays in reference/*.dc.html (docs/content-inventory.md §3).
 * Souvenir page citations have no field anywhere: they are removed during extraction.
 * `people` lists existing person ids named in a record's text (exact matches only).
 */

/** How precisely a date is known, as the reference labels it. */
export const DatePrecision = z.enum([
  "day",
  "day range",
  "month",
  "month range",
  "year",
  "period",
  "approximate",
]);
export type DatePrecision = z.infer<typeof DatePrecision>;

const People = z.array(Slug);

/** An image with its alternative text. */
export const Picture = z.object({ src: AssetPath, alt: LocalizedText }).strict();
export type Picture = z.infer<typeof Picture>;

// ---------------------------------------------------------------- Projects

export const Theme = z
  .object({ slug: Slug, name: LocalizedText, description: LocalizedText })
  .strict();
export type Theme = z.infer<typeof Theme>;

/**
 * One funding line, shown only with its evidence (CLAUDE.md rule 6).
 * null: no evidence, so nothing is rendered (the reference hides it too).
 */
export const FundingLine = z.object({ what: LocalizedText, evidence: LocalizedText }).strict();
export type FundingLine = z.infer<typeof FundingLine>;

/**
 * A field the display text shows as unknown ("Amount {needData}", "Date {needData}").
 * Present and null only on those records, so an admin form can show it as an empty field.
 */
const MissingDate = PartialDate.nullable().optional();
const MissingAmount = LocalizedText.nullable().optional();

/** A row in a project section. `personId` is set when the row is a person's name. */
export const DetailRow = z
  .object({
    text: LocalizedText,
    meta: LocalizedText.nullable(),
    personId: Slug.nullable(),
    date: MissingDate,
  })
  .strict();
export type DetailRow = z.infer<typeof DetailRow>;

export const TimelineEntry = z
  .object({
    text: LocalizedText,
    /** null: date unknown, rendered with <NeedData />. */
    when: LocalizedText.nullable(),
    precision: DatePrecision.nullable(),
    date: MissingDate,
  })
  .strict();

export const ProjectDetail = z
  .object({
    status: LocalizedText,
    /** The theme linked from the detail page's badge. */
    primaryTheme: Slug,
    purpose: z.array(LocalizedText).min(1),
    quote: LocalizedText.nullable(),
    quoteBy: LocalizedText.nullable(),
    source: LocalizedText,
    sections: z.array(
      z
        .object({
          title: LocalizedText,
          intro: LocalizedText.nullable(),
          rows: z.array(DetailRow),
        })
        .strict(),
    ),
    facts: z.array(z.object({ label: LocalizedText, value: LocalizedText }).strict()),
    timeline: z.array(TimelineEntry),
  })
  .strict();
export type ProjectDetail = z.infer<typeof ProjectDetail>;

/** Status used by the status filter; `status` holds the label as displayed. */
export const ProjectStatusKey = z.enum(["planned", "ongoing", "completed", "other"]);

export const Project = z
  .object({
    id: Slug,
    /** Detail page slug (/impact/[slug]); null for projects shown as cards only. */
    slug: Slug.nullable(),
    name: LocalizedText,
    themes: z.array(Slug).min(1),
    region: LocalizedText,
    status: LocalizedText,
    statusKey: ProjectStatusKey,
    summary: LocalizedText,
    source: LocalizedText,
    /** Funding kept as three separate lines (CLAUDE.md rule 6). */
    pledged: FundingLine.nullable(),
    paid: FundingLine.nullable(),
    delivered: FundingLine.nullable(),
    amount: MissingAmount,
    detail: ProjectDetail.nullable(),
    people: People,
  })
  .strict();
export type Project = z.infer<typeof Project>;

// ---------------------------------------------------------------- Events

/** An outcome is only stored with its evidence. */
export const Outcome = z.object({ text: LocalizedText, evidence: LocalizedText }).strict();
export type Outcome = z.infer<typeof Outcome>;

export const Event = z
  .object({
    slug: Slug,
    title: LocalizedText,
    start: PartialDate.nullable(),
    end: PartialDate.nullable(),
    precision: DatePrecision,
    region: LocalizedText,
    type: LocalizedText,
    venue: LocalizedText.nullable(),
    host: LocalizedText.nullable(),
    coOrganisers: LocalizedText.nullable(),
    summary: LocalizedText,
    objectives: z.array(LocalizedText),
    activities: z.array(LocalizedText),
    /** Shown only when it differs from the summary; null otherwise. */
    report: LocalizedText.nullable(),
    reportSource: LocalizedText.nullable(),
    outcomes: z.array(Outcome),
    sources: LocalizedText.nullable(),
    people: People,
  })
  .strict();
export type Event = z.infer<typeof Event>;

// ---------------------------------------------------------------- News

export const NewsItem = z
  .object({
    /** URL: /news/[year]/[slug]. */
    year: z.number().int(),
    slug: Slug,
    /** Sort date as the reference stores it. */
    date: PartialDate,
    /** Date as displayed, e.g. "21–24 August 2026". */
    dateLabel: LocalizedText,
    precision: DatePrecision,
    region: LocalizedText,
    type: LocalizedText,
    forum: LocalizedText.nullable(),
    title: LocalizedText,
    summary: LocalizedText,
    source: LocalizedText,
    /** The old mockup id (#media-article-nX) that pointed at this item, if any. */
    legacyId: z
      .string()
      .regex(/^n\d+$/)
      .nullable(),
    people: People,
  })
  .strict();
export type NewsItem = z.infer<typeof NewsItem>;

// ---------------------------------------------------------------- Press coverage (kept separate from news)

export const PressTopic = z.object({ slug: Slug, name: LocalizedText }).strict();

export const PressOnline = z
  .object({
    outlet: SafeText,
    domain: SafeText,
    language: LocalizedText,
    date: LocalizedText,
    headline: LocalizedText,
    url: z.url(),
    people: People,
  })
  .strict();

export const PressSocial = z
  .object({ platform: SafeText, label: LocalizedText, url: z.url() })
  .strict();

export const PressPrint = z
  .object({
    id: Slug,
    publication: LocalizedText,
    /** Date, edition and page as displayed on the clipping card. */
    dateline: LocalizedText,
    topic: Slug,
    headline: LocalizedText,
    image: AssetPath,
    people: People,
  })
  .strict();

export const PressCoverage = z
  .object({
    online: z.array(PressOnline),
    social: z.array(PressSocial),
    print: z.array(PressPrint),
    topics: z.array(PressTopic),
  })
  .strict();
export type PressCoverage = z.infer<typeof PressCoverage>;

// ---------------------------------------------------------------- History

export const MilestoneCategory = z.object({ slug: Slug, name: LocalizedText }).strict();
export type MilestoneCategory = z.infer<typeof MilestoneCategory>;

export const Milestone = z
  .object({
    id: Slug,
    /** Date as displayed, e.g. "3 July 1995" or "1995 onward". */
    date: LocalizedText,
    precision: DatePrecision,
    category: Slug,
    title: LocalizedText,
    text: LocalizedText,
    source: LocalizedText.nullable(),
    photo: Picture.nullable(),
    people: People,
  })
  .strict();
export type Milestone = z.infer<typeof Milestone>;

export const UndatedMilestone = z.object({ title: LocalizedText, category: Slug }).strict();
export type UndatedMilestone = z.infer<typeof UndatedMilestone>;

export const History = z
  .object({
    categories: z.array(MilestoneCategory),
    milestones: z.array(Milestone),
    undated: z.array(UndatedMilestone),
  })
  .strict();
export type History = z.infer<typeof History>;

export const Conference = z
  .object({
    year: z.number().int(),
    /** Edition as displayed, e.g. "1st". */
    edition: LocalizedText,
    place: LocalizedText,
    /** The other parts of the History card line, in order. */
    details: z.array(LocalizedText),
    /** The History page marks the latest conference "Current". */
    current: z.boolean(),
    /** Landmark photograph. */
    image: Picture.nullable(),
    /** The home page journey card for this conference. */
    journey: z
      .object({
        caption: LocalizedText,
        city: LocalizedText,
        line: LocalizedText.nullable(),
        tag: LocalizedText.nullable(),
      })
      .strict(),
  })
  .strict();
export type Conference = z.infer<typeof Conference>;

// ---------------------------------------------------------------- All records

/** Expected record counts, as the reference displays them. */
export const RECORD_COUNTS = {
  themes: 8,
  projects: 28,
  projectDetails: 7,
  events: 15,
  news: 25,
  milestones: 15,
  conferences: 15,
} as const;

function duplicates(values: string[]): string[] {
  const seen = new Set<string>();
  return [...new Set(values.filter((v) => (seen.has(v) ? true : (seen.add(v), false))))];
}

/** All batch 2 records, with internal cross-references checked. */
export const Records = z
  .object({
    themes: z.array(Theme),
    projects: z.array(Project),
    events: z.array(Event),
    news: z.array(NewsItem),
    press: PressCoverage,
    history: History,
    conferences: z.array(Conference),
  })
  .strict()
  .superRefine((data, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    const themes = new Set(data.themes.map((t) => t.slug));
    const categories = new Set(data.history.categories.map((c) => c.slug));
    const topics = new Set(data.press.topics.map((t) => t.slug));

    const unique: Array<[string, string[]]> = [
      ["theme slug", data.themes.map((t) => t.slug)],
      ["project id", data.projects.map((p) => p.id)],
      ["project slug", data.projects.flatMap((p) => (p.slug ? [p.slug] : []))],
      ["event slug", data.events.map((e) => e.slug)],
      ["news path", data.news.map((n) => `${n.year}/${n.slug}`)],
      ["news legacy id", data.news.flatMap((n) => (n.legacyId ? [n.legacyId] : []))],
      ["press print id", data.press.print.map((p) => p.id)],
      ["milestone id", data.history.milestones.map((m) => m.id)],
      ["conference year", data.conferences.map((c) => String(c.year))],
    ];
    for (const [label, values] of unique) {
      for (const d of duplicates(values)) fail(`Duplicate ${label}: ${d}`);
    }

    const counts: Record<keyof typeof RECORD_COUNTS, number> = {
      themes: data.themes.length,
      projects: data.projects.length,
      projectDetails: data.projects.filter((p) => p.detail).length,
      events: data.events.length,
      news: data.news.length,
      milestones: data.history.milestones.length,
      conferences: data.conferences.length,
    };
    for (const [key, expected] of Object.entries(RECORD_COUNTS)) {
      const actual = counts[key as keyof typeof RECORD_COUNTS];
      if (actual !== expected) fail(`Expected ${expected} ${key}, found ${actual}`);
    }

    // Display text that shows a field as unknown must have that field stored as null.
    const shows = (field: "Amount" | "Date", texts: Array<{ en: string } | null>) =>
      texts.some((t) => t?.en.includes(`${field} {needData}`));
    for (const p of data.projects) {
      if (shows("Amount", [p.summary]) && p.amount !== null)
        fail(`Project ${p.id}: amount shown as unknown but not stored as null`);
      for (const r of p.detail?.sections.flatMap((s) => s.rows) ?? [])
        if (shows("Date", [r.text, r.meta]) && r.date !== null)
          fail(`Project ${p.id}: row date shown as unknown but not stored as null`);
      for (const t of p.detail?.timeline ?? [])
        if (shows("Date", [t.when]) && t.date !== null)
          fail(`Project ${p.id}: timeline date shown as unknown but not stored as null`);
    }
    for (const p of data.projects) {
      for (const t of p.themes) if (!themes.has(t)) fail(`Project ${p.id}: unknown theme ${t}`);
      if (p.detail && !themes.has(p.detail.primaryTheme))
        fail(`Project ${p.id}: unknown theme ${p.detail.primaryTheme}`);
      if (!!p.detail !== !!p.slug) fail(`Project ${p.id}: a slug needs a detail page`);
    }
    for (const n of data.news) {
      if (!n.date.startsWith(String(n.year))) fail(`News ${n.slug}: year ${n.year} ≠ ${n.date}`);
    }
    for (const p of data.press.print) {
      if (!topics.has(p.topic)) fail(`Press ${p.id}: unknown topic ${p.topic}`);
    }
    for (const m of [...data.history.milestones, ...data.history.undated]) {
      if (!categories.has(m.category)) fail(`Milestone: unknown category ${m.category}`);
    }
  });
export type Records = z.infer<typeof Records>;

/** Person ids named anywhere in the records, for checking against people.json. */
export function personIdsIn(records: Records): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const add = (where: string, ids: string[]) => ids.forEach((id) => out.push([where, id]));
  for (const p of records.projects) {
    add(`project ${p.id}`, p.people);
    for (const s of p.detail?.sections ?? [])
      add(
        `project ${p.id}`,
        s.rows.flatMap((r) => (r.personId ? [r.personId] : [])),
      );
  }
  for (const e of records.events) add(`event ${e.slug}`, e.people);
  for (const n of records.news) add(`news ${n.slug}`, n.people);
  for (const p of records.press.online) add(`press ${p.url}`, p.people);
  for (const p of records.press.print) add(`press ${p.id}`, p.people);
  for (const m of records.history.milestones) add(`milestone ${m.id}`, m.people);
  return out;
}
