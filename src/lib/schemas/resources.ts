import { z } from "zod";
import { AssetPath, LocalizedText, SafeText, Slug } from "./common.ts";
import { Picture } from "./records.ts";

/*
 * Batch 3: gallery, videos, publications, articles, anniversary archives, FAQ, By-Laws and
 * form reference data. Shapes follow reference/WMC Resources.dc.html, WMC History.dc.html,
 * WMC Contact.dc.html and the assets they load (docs/content-inventory.md §3).
 *
 * `null` always means "unknown" and renders <NeedData />. A field that the reference simply
 * doesn't show (an FAQ answer with no source, a By-Laws section with no heading) is left out.
 */

/**
 * Authors' and legal text (articles, By-Laws), kept in its own words. Only punctuation
 * changes (em-dashes), so the placeholder-word checks in SafeText don't apply: the By-Laws
 * say "pending payment of the Global dues". Em-dashes, the literal "Need data from WMC" and
 * page citations are still refused.
 */
export const AuthoredText = z
  .string()
  .min(1)
  .superRefine((value, ctx) => {
    const banned: Array<[RegExp, string]> = [
      [/—/, "em-dash"],
      [/need data from wmc/i, '"Need data from WMC"'],
      [/souvenir\s+p\.?\s*\d/i, "Souvenir page citation"],
      [/\bPDF p\.?\s*\d/i, "PDF page citation"],
    ];
    for (const [pattern, label] of banned)
      if (pattern.test(value))
        ctx.addIssue({ code: "custom", message: `Banned text (${label}) in: ${value}` });
  });

/** Authored text with the Malayalam the reference shows for it, if any. */
export const AuthoredLocalized = z
  .object({ en: AuthoredText, ml: AuthoredText.optional() })
  .strict();

// ---------------------------------------------------------------- Gallery

export const PhotoRights = z.enum(["Cleared", "Credit only", "Restricted"]);

export const Photo = z
  .object({
    src: AssetPath,
    /** The full caption, as the enlarged view shows it. */
    caption: LocalizedText,
    credit: SafeText,
    /** Shown only where the reference gives it with the photo. */
    rights: PhotoRights.optional(),
  })
  .strict();
export type Photo = z.infer<typeof Photo>;

export const Album = z
  .object({
    id: Slug,
    title: LocalizedText,
    /** The province a sub-album belongs to (e.g. a Philadelphia Province event). */
    sub: LocalizedText.optional(),
    /** Region name as the reference stores it; "Global" for the Global Council. */
    region: SafeText,
    /** As displayed: "2026", "2024–26", "1995–2014". */
    year: SafeText,
    place: LocalizedText.optional(),
    group: z.enum(["region", "prov", "forum"]).optional(),
    photos: z.array(Photo).min(1),
  })
  .strict();
export type Album = z.infer<typeof Album>;

// ---------------------------------------------------------------- Videos

export const Video = z
  .object({ youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/), label: LocalizedText })
  .strict();
export type Video = z.infer<typeof Video>;

// ---------------------------------------------------------------- Publications

/** Large files hosted outside the site (Cloudflare R2); URLs live in src/lib/config/files.ts. */
export const FileKey = z.enum(["souvenir2026Pdf"]);
export type FileKey = z.infer<typeof FileKey>;

export const Souvenir = z
  .object({
    title: LocalizedText,
    edition: LocalizedText,
    date: LocalizedText,
    /** "PDF · about 61 MB · WMC-Souvenir-2026.pdf", as displayed. */
    fileLine: LocalizedText,
    file: FileKey,
    cover: Picture,
    summary: LocalizedText,
    contents: z.array(LocalizedText).min(1),
    editorialBoard: LocalizedText,
    quote: z.object({ text: LocalizedText, attribution: LocalizedText }).strict(),
  })
  .strict();

export const BiennialReport = z
  .object({
    kicker: LocalizedText,
    title: LocalizedText,
    presentedBy: LocalizedText,
    intro: LocalizedText,
    sections: z
      .array(
        z
          .object({
            title: LocalizedText,
            intro: LocalizedText.optional(),
            open: z.boolean(),
            rows: z
              .array(z.object({ text: LocalizedText, meta: LocalizedText.optional() }).strict())
              .min(1),
          })
          .strict(),
      )
      .min(1),
    closingQuote: LocalizedText,
  })
  .strict();

export const PublicationGroup = z
  .object({
    title: LocalizedText,
    items: z
      .array(
        z
          .object({ title: LocalizedText, meta: LocalizedText, action: LocalizedText.nullable() })
          .strict(),
      )
      .min(1),
  })
  .strict();

export const Publications = z
  .object({
    souvenir: Souvenir,
    biennialReport: BiennialReport,
    groups: z.array(PublicationGroup).min(1),
  })
  .strict();
export type Publications = z.infer<typeof Publications>;

// ---------------------------------------------------------------- Articles

export const ArticleBlock = z
  .object({ type: z.enum(["p", "h", "quote"]), text: AuthoredText })
  .strict();

/** Authored articles from the 2026 Souvenir, in their own words and language. */
export const Article = z
  .object({
    id: z.string().regex(/^art-\d+$/),
    slug: Slug,
    lang: z.enum(["en", "ml"]),
    kind: z.enum(["Article", "Memoir", "Message", "Story", "Poem"]),
    title: AuthoredText,
    author: AuthoredText,
    /** Word count from the reference, for the reading time. */
    words: z.number().int().positive(),
    blocks: z.array(ArticleBlock).min(1),
  })
  .strict();
export type Article = z.infer<typeof Article>;

// ---------------------------------------------------------------- Anniversary archives

export const AnniversaryYear = z
  .object({
    year: z.number().int(),
    items: z
      .array(
        z
          .object({
            kind: LocalizedText,
            title: LocalizedText,
            wording: LocalizedText.nullable(),
            note: LocalizedText.nullable(),
          })
          .strict(),
      )
      .min(1),
  })
  .strict();
export type AnniversaryYear = z.infer<typeof AnniversaryYear>;

// ---------------------------------------------------------------- FAQ

export const FaqGroup = z
  .object({
    slug: Slug,
    title: LocalizedText,
    items: z
      .array(
        z
          .object({
            question: LocalizedText,
            answer: LocalizedText,
            source: LocalizedText.optional(),
          })
          .strict(),
      )
      .min(1),
  })
  .strict();
export type FaqGroup = z.infer<typeof FaqGroup>;

// ---------------------------------------------------------------- By-Laws

const Roman = z.string().regex(/^[IVXL]+$/);

export const ByLawsBlock = z
  .object({
    kind: z.enum(["p", "clause", "bullet", "mark"]),
    text: AuthoredText,
    /** Clause or bullet marker as printed, e.g. "a)". */
    mark: z.string().min(1).optional(),
  })
  .strict();

export const ByLawsSection = z
  .object({
    /** Anchor id, e.g. "art-iv-s-ii"; an article's unnumbered opening text is "art-iii-intro". */
    id: Slug,
    /** Left out for the unnumbered opening text, which has no heading. */
    num: Roman.optional(),
    title: AuthoredLocalized.optional(),
    /** "Left blank in the adopted text." */
    empty: z.boolean(),
    blocks: z.array(ByLawsBlock),
  })
  .strict();

export const ByLawsArticle = z
  .object({
    /** Anchor id, e.g. "art-xvii". */
    id: Slug,
    num: Roman,
    n: z.number().int().positive(),
    title: AuthoredLocalized,
    sections: z.array(ByLawsSection).min(1),
  })
  .strict();
export type ByLawsArticle = z.infer<typeof ByLawsArticle>;

export const ByLaws = z
  .object({ pdf: AssetPath, articles: z.array(ByLawsArticle).min(1) })
  .strict()
  .superRefine((data, ctx) => {
    const ids = new Set<string>();
    for (const a of data.articles)
      for (const id of [a.id, ...a.sections.map((s) => s.id)]) {
        if (ids.has(id))
          ctx.addIssue({ code: "custom", message: `Duplicate By-Laws anchor ${id}` });
        ids.add(id);
      }
  });
export type ByLaws = z.infer<typeof ByLaws>;

// ---------------------------------------------------------------- Form reference data

export const FormReference = z
  .object({
    countries: z
      .array(z.object({ name: SafeText, dial: z.string().regex(/^\+\d+$/) }).strict())
      .min(1),
    dialCodes: z.array(z.string().regex(/^\+\d+$/)).min(1),
    /** Country → its first-level divisions and what they're called. */
    states: z.record(
      SafeText,
      z.object({ label: SafeText, list: z.array(SafeText).min(1) }).strict(),
    ),
    defaultStateLabel: SafeText,
    enquiryTopics: z.array(z.object({ key: Slug, label: LocalizedText }).strict()).min(1),
    contactCategories: z
      .array(
        z
          .object({ key: Slug, label: LocalizedText, office: LocalizedText, hint: LocalizedText })
          .strict(),
      )
      .min(1),
    contactRegions: z.array(LocalizedText).min(1),
    /** Designation emails only (CLAUDE.md: no personal emails). */
    offices: z
      .array(
        z.object({ office: LocalizedText, for: LocalizedText, email: z.string().email() }).strict(),
      )
      .min(1),
    routing: z
      .object({
        topicOffice: z.record(Slug, SafeText),
        regionOffice: z.record(SafeText, SafeText),
        fallback: SafeText,
        owners: z.array(SafeText).min(1),
      })
      .strict(),
    supportProjects: z.array(LocalizedText).min(1),
  })
  .strict()
  .superRefine((data, ctx) => {
    const names = new Set(data.countries.map((c) => c.name));
    for (const c of Object.keys(data.states))
      if (!names.has(c))
        ctx.addIssue({ code: "custom", message: `States for unknown country ${c}` });
    for (const c of data.countries)
      if (!data.dialCodes.includes(c.dial))
        ctx.addIssue({ code: "custom", message: `${c.name}: dial code ${c.dial} not listed` });
  });
export type FormReference = z.infer<typeof FormReference>;

// ---------------------------------------------------------------- All

export const Resources = z
  .object({
    gallery: z.array(Album).min(1),
    videos: z.array(Video).min(1),
    publications: Publications,
    articles: z.array(Article).min(1),
    anniversaries: z.array(AnniversaryYear).min(1),
    faq: z.array(FaqGroup).min(1),
    bylaws: ByLaws,
    forms: FormReference,
  })
  .strict()
  .superRefine((data, ctx) => {
    const unique = (label: string, ids: string[]) => {
      const seen = new Set<string>();
      for (const id of ids) {
        if (seen.has(id)) ctx.addIssue({ code: "custom", message: `Duplicate ${label} ${id}` });
        seen.add(id);
      }
    };
    unique(
      "album",
      data.gallery.map((a) => a.id),
    );
    unique(
      "article slug",
      data.articles.map((a) => a.slug),
    );
    unique(
      "article id",
      data.articles.map((a) => a.id),
    );
    unique(
      "FAQ group",
      data.faq.map((g) => g.slug),
    );
  });
export type Resources = z.infer<typeof Resources>;
