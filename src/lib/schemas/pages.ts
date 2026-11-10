import { z } from "zod";
import { LocalizedText, SafeText, Slug } from "./common.ts";
import { StatKey } from "./content.ts";

/** A path on this site (English, without the /ml prefix), optionally with a #hash or ?query. */
export const SitePath = z.string().regex(/^\/[^\s]*$/, "Invalid site path");

/** One tab of a section (About, Governance): its URL, tab label, page title and lede. */
export const SectionPage = z
  .object({
    key: Slug,
    path: SitePath,
    label: LocalizedText,
    title: LocalizedText,
    lede: LocalizedText,
  })
  .strict();
export type SectionPage = z.infer<typeof SectionPage>;

/** Text with the source label the reference shows under it. */
const Sourced = z.object({ text: LocalizedText, source: LocalizedText }).strict();

const TitledText = z.object({ title: LocalizedText, text: LocalizedText }).strict();

// ---------------------------------------------------------------- About

/** A row of the "At a glance" box: a figure from stats.json, or a plain value. */
export const GlanceFact = z
  .object({
    label: LocalizedText,
    /** Figure from stats.json (value and source come from there). */
    stat: StatKey.nullable(),
    /** How About displays the figure: "Six" (words) or "15 (1995–2026)" (withYears). */
    format: z.enum(["words", "withYears"]).nullable(),
    /** Value when the row is not a figure (Place, Legal name). */
    value: LocalizedText.nullable(),
    source: LocalizedText.nullable(),
  })
  .strict()
  .refine((f) => (f.stat === null) !== (f.value === null), "A fact has a stat or a value");
export type GlanceFact = z.infer<typeof GlanceFact>;

/** A name on the founders roll, linked to people.json when the same person is there. */
const FounderName = z.object({ name: SafeText, personId: Slug.nullable() }).strict();

export const Founder = z
  .object({
    role: LocalizedText,
    years: SafeText,
    /** null: the name is not known yet (<NeedData />). */
    names: z.array(FounderName).min(1).nullable(),
    /** Absent: no note. null: the reference shows a note here that becomes <NeedData />. */
    note: LocalizedText.nullable().optional(),
    source: LocalizedText.nullable(),
  })
  .strict();
export type Founder = z.infer<typeof Founder>;

export const AboutContent = z
  .object({
    pages: z.array(SectionPage).length(4),
    story: z
      .object({
        timeline: z.array(
          z
            .object({
              when: LocalizedText,
              title: LocalizedText,
              body: LocalizedText,
              source: LocalizedText,
              href: SitePath,
            })
            .strict(),
        ),
        /** The "Who we are" card under the timeline. `{provinces}` is filled from stats.json. */
        whoWeAre: z
          .object({
            title: LocalizedText,
            text: LocalizedText,
            organisedTitle: LocalizedText,
            organised: z.array(LocalizedText).min(1),
            forumsTitle: LocalizedText,
            forums: LocalizedText,
            highlightsTitle: LocalizedText,
            highlights: z.array(LocalizedText).min(1),
            quote: LocalizedText,
            source: LocalizedText,
          })
          .strict(),
        facts: z.array(GlanceFact).min(1),
      })
      .strict(),
    objectives: z.array(TitledText).min(1),
    values: z.array(z.object({ title: LocalizedText, hint: LocalizedText }).strict()).min(1),
    founders: z.array(Founder).min(1),
    foundingBodies: z.array(TitledText).min(1),
    pillars: z
      .array(
        z.object({ title: LocalizedText, text: LocalizedText, source: LocalizedText }).strict(),
      )
      .min(1),
    tiers: z.array(TitledText).length(3),
    rules: z.array(Sourced).min(1),
    /** The Council's approved vision statement. null: not approved yet (<NeedData />). */
    vision: LocalizedText.nullable(),
  })
  .strict();
export type AboutContent = z.infer<typeof AboutContent>;

// ---------------------------------------------------------------- Governance

/** A By-Laws duty, matched to a role's position with a case-insensitive pattern. */
export const RoleDuty = z
  .object({
    /** Regular expression source, tested case-insensitively against the English position. */
    pattern: z.string().min(1),
    text: LocalizedText,
    source: LocalizedText,
  })
  .strict();
export type RoleDuty = z.infer<typeof RoleDuty>;

export const GovernanceContent = z
  .object({
    pages: z.array(SectionPage).length(8),
    chart: z
      .object({
        /** Region columns of the organisation chart, in reference order. */
        regionSlugs: z.array(Slug).length(6),
        alongside: z
          .array(
            z
              .object({
                title: LocalizedText,
                tag: LocalizedText,
                /** Affiliates have a dashed border and an amber tag. */
                affiliate: z.boolean(),
                text: LocalizedText,
                source: LocalizedText,
                href: SitePath,
              })
              .strict(),
          )
          .min(1),
        levels: z
          .array(
            z
              .object({
                level: LocalizedText,
                bodies: z
                  .array(z.object({ name: LocalizedText, text: LocalizedText }).strict())
                  .length(3),
              })
              .strict(),
          )
          .length(3),
      })
      .strict(),
    duties: z.array(RoleDuty).min(1),
    dutyFallback: z.object({ text: LocalizedText, source: LocalizedText }).strict(),
    /** Past-leadership panels: the "Past · …" label and source line of each role group. */
    pastTerms: z
      .array(z.object({ groupId: Slug, ended: LocalizedText, source: LocalizedText }).strict())
      .min(1),
    dallas: z.object({ when: LocalizedText, venue: LocalizedText, source: LocalizedText }).strict(),
    steps: z
      .array(
        z.object({ title: LocalizedText, text: LocalizedText, source: LocalizedText }).strict(),
      )
      .min(1),
    electionRules: z
      .array(
        z.object({ title: LocalizedText, text: LocalizedText, source: LocalizedText }).strict(),
      )
      .min(1),
    /** The NEC's previous term, as one line of text. */
    necPrevious: LocalizedText,
    /** "Four provisions to know" on the By-Laws reader. */
    provisions: z
      .array(
        z
          .object({
            label: LocalizedText,
            title: LocalizedText,
            text: LocalizedText,
            href: SitePath,
          })
          .strict(),
      )
      .length(4),
    /** By-Laws versions page: the amendments list and the archived copies. */
    byLaws: z
      .object({
        /** null: the list is not published yet (<NeedData />). */
        amendments: z
          .array(
            z
              .object({ date: LocalizedText, articles: LocalizedText, text: LocalizedText })
              .strict(),
          )
          .nullable(),
        archive: z
          .array(
            z
              .object({
                title: LocalizedText,
                /** Link to a copy. null: no copy yet (<NeedData />). */
                file: z.string().min(1).nullable(),
              })
              .strict(),
          )
          .min(1),
      })
      .strict(),
  })
  .strict();
export type GovernanceContent = z.infer<typeof GovernanceContent>;
