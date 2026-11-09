import { z } from "zod";
import { AssetPath, LocalizedText, SafeText, Slug } from "./common.ts";

/*
 * Schemas for content filled in batch 3 (batch 2 is in records.ts). Shapes follow the arrays in
 * reference/*.dc.html (see docs/content-inventory.md §3). Page citations from the
 * Souvenir have no field anywhere: they are removed during extraction.
 */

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
