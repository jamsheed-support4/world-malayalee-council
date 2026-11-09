import { z } from "zod";
import { AssetPath, ListItem, LocalizedText, PartialDate, SafeText, Slug } from "./common.ts";

/*
 * Schemas for content filled in batches 2 and 3. Shapes follow the arrays in
 * reference/*.dc.html (see docs/content-inventory.md §3). Page citations from the
 * Souvenir have no field anywhere: they are removed during extraction.
 */

/** How precisely a date is known. */
export const DatePrecision = z.enum(["day", "day range", "month", "year", "approximate"]);

// ---------------------------------------------------------------- Projects

export const Theme = z
  .object({ slug: Slug, name: LocalizedText, description: LocalizedText })
  .strict();
export type Theme = z.infer<typeof Theme>;

/** A money or count figure. null: unknown, rendered with <NeedData />. */
const Figure = z
  .object({
    amount: z.number().nonnegative(),
    currency: z.string().length(3).nullable(),
    label: LocalizedText,
  })
  .strict()
  .nullable();

/** An outcome is only rendered with its evidence. */
export const Outcome = z.object({ text: LocalizedText, evidence: LocalizedText }).strict();

export const ProjectDetail = z
  .object({
    slug: Slug,
    purpose: z.array(LocalizedText),
    sections: z.array(
      z
        .object({
          title: LocalizedText,
          intro: LocalizedText.nullable(),
          rows: z.array(ListItem),
        })
        .strict(),
    ),
    facts: z.array(z.object({ label: LocalizedText, value: LocalizedText.nullable() }).strict()),
    outcomes: z.array(Outcome),
  })
  .strict();

export const Project = z
  .object({
    id: Slug,
    name: LocalizedText,
    themes: z.array(Slug).min(1),
    region: LocalizedText,
    status: LocalizedText,
    summary: LocalizedText,
    /** Funding is kept as three separate figures (CLAUDE.md rule 6). */
    pledged: Figure,
    paid: Figure,
    delivered: Figure,
    /** Present only for the projects that have a detail page. */
    detail: ProjectDetail.nullable(),
  })
  .strict();
export type Project = z.infer<typeof Project>;

// ---------------------------------------------------------------- Events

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
    report: LocalizedText.nullable(),
    reportSource: LocalizedText.nullable(),
    outcomes: z.array(Outcome),
    sources: LocalizedText.nullable(),
  })
  .strict();
export type Event = z.infer<typeof Event>;

// ---------------------------------------------------------------- News and press

export const NewsItem = z
  .object({
    id: Slug,
    slug: Slug,
    date: PartialDate,
    region: LocalizedText,
    category: LocalizedText,
    image: AssetPath.nullable(),
    title: LocalizedText,
    summary: LocalizedText,
  })
  .strict();
export type NewsItem = z.infer<typeof NewsItem>;

export const PressItem = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("online"),
      outlet: SafeText,
      domain: SafeText,
      language: LocalizedText,
      date: LocalizedText,
      headline: LocalizedText,
      url: z.url(),
    })
    .strict(),
  z
    .object({ kind: z.literal("social"), platform: SafeText, label: LocalizedText, url: z.url() })
    .strict(),
  z
    .object({
      kind: z.literal("print"),
      id: Slug,
      publication: LocalizedText,
      dateline: LocalizedText,
      tag: LocalizedText,
      headline: LocalizedText,
      image: AssetPath.nullable(),
    })
    .strict(),
]);
export type PressItem = z.infer<typeof PressItem>;

// ---------------------------------------------------------------- History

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
    photo: z.object({ src: AssetPath, alt: LocalizedText }).strict().nullable(),
  })
  .strict();
export type Milestone = z.infer<typeof Milestone>;

export const UndatedMilestone = z.object({ title: LocalizedText, category: Slug }).strict();

export const Conference = z
  .object({
    year: z.number().int(),
    place: LocalizedText,
    note: LocalizedText.nullable(),
    image: AssetPath.nullable(),
  })
  .strict();
export type Conference = z.infer<typeof Conference>;

export const AnniversaryItem = z
  .object({
    year: z.number().int(),
    kind: LocalizedText,
    title: LocalizedText,
    wording: LocalizedText.nullable(),
    note: LocalizedText.nullable(),
  })
  .strict();

// ---------------------------------------------------------------- Media

export const Photo = z
  .object({ src: AssetPath, caption: LocalizedText, credit: LocalizedText.nullable() })
  .strict();
export type Photo = z.infer<typeof Photo>;

export const Album = z
  .object({
    id: Slug,
    title: LocalizedText,
    region: LocalizedText,
    year: z.number().int(),
    place: LocalizedText.nullable(),
    photos: z.array(Photo).min(1),
  })
  .strict();
export type Album = z.infer<typeof Album>;

export const Video = z
  .object({ youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/), title: LocalizedText.nullable() })
  .strict();
export type Video = z.infer<typeof Video>;

export const Publication = z
  .object({
    slug: Slug,
    title: LocalizedText,
    category: LocalizedText,
    year: z.number().int().nullable(),
    description: LocalizedText.nullable(),
    cover: AssetPath.nullable(),
    /** Large files (the Souvenir) are hosted on Cloudflare R2 and referenced by URL. */
    file: AssetPath.nullable(),
  })
  .strict();
export type Publication = z.infer<typeof Publication>;

// ---------------------------------------------------------------- Articles

export const ArticleBlock = z.discriminatedUnion("type", [
  z.object({ type: z.literal("p"), text: SafeText }).strict(),
  z.object({ type: z.literal("h"), text: SafeText }).strict(),
  z.object({ type: z.literal("quote"), text: SafeText }).strict(),
  z.object({ type: z.literal("li"), text: SafeText }).strict(),
]);

/** Authored articles are kept in their own words and language. */
export const Article = z
  .object({
    id: Slug,
    slug: Slug,
    lang: z.enum(["en", "ml"]),
    title: SafeText,
    byline: SafeText,
    blocks: z.array(ArticleBlock).min(1),
  })
  .strict();
export type Article = z.infer<typeof Article>;

// ---------------------------------------------------------------- FAQ

export const FaqGroup = z
  .object({
    slug: Slug,
    title: LocalizedText,
    items: z.array(z.object({ question: LocalizedText, answer: LocalizedText }).strict()).min(1),
  })
  .strict();
export type FaqGroup = z.infer<typeof FaqGroup>;

// ---------------------------------------------------------------- By-Laws

export const ByLawsBlock = z
  .object({
    kind: z.enum(["p", "clause", "bullet", "mark"]),
    text: SafeText,
    /** Clause or bullet marker as printed, e.g. "a)". */
    mark: z.string().nullable(),
  })
  .strict();

export const ByLawsSection = z
  .object({
    /** Anchor id, e.g. "art-iv-s-ii". */
    id: Slug,
    num: z.string().regex(/^[IVXL]+$/),
    title: LocalizedText.nullable(),
    blocks: z.array(ByLawsBlock),
  })
  .strict();

export const ByLawsArticle = z
  .object({
    /** Anchor id, e.g. "art-xvii". */
    id: Slug,
    num: z.string().regex(/^[IVXL]+$/),
    n: z.number().int().positive(),
    title: LocalizedText,
    sections: z.array(ByLawsSection),
  })
  .strict();
export type ByLawsArticle = z.infer<typeof ByLawsArticle>;

// ---------------------------------------------------------------- Stats

/** A figure shown exactly as the reference displays it. null value: <NeedData />. */
export const Stat = z.object({ value: SafeText.nullable(), source: SafeText.nullable() }).strict();
export type Stat = z.infer<typeof Stat>;

export const StatKey = z.enum([
  "yearsOfService",
  "founded",
  "regionalCouncils",
  "provinces",
  "countries",
  "unitsInKerala",
  "members",
  "globalConferences",
]);
export type StatKey = z.infer<typeof StatKey>;

export const Stats = z.record(StatKey, Stat);
export type Stats = z.infer<typeof Stats>;
