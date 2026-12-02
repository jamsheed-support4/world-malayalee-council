import { z } from "zod";
import { AssetPath, LocalizedText, SafeText, Slug, TermId } from "./common.ts";

/** A person, kept separate from the posts they hold. Names are never translated. */
export const Person = z
  .object({
    id: Slug,
    /** Name exactly as the reference displays it (after the 2026–28 spelling rule). */
    name: SafeText,
    /** Portrait path in the reference assets, or null when the reference shows initials. */
    photo: AssetPath.nullable(),
  })
  .strict();
export type Person = z.infer<typeof Person>;

/** A person's short profile, shown when their member card opens (forum Members section). */
export const PersonProfile = z
  .object({
    personId: Slug,
    /** null: WMC has not supplied the profile yet, rendered with <NeedData />. */
    bio: LocalizedText.nullable(),
  })
  .strict();
export type PersonProfile = z.infer<typeof PersonProfile>;

/** A two-year leadership term. */
export const Term = z
  .object({
    id: TermId,
    label: SafeText,
    start: z.number().int(),
    end: z.number().int(),
    current: z.boolean(),
  })
  .strict();
export type Term = z.infer<typeof Term>;

export const BodyType = z.enum(["global", "region", "province", "forum", "committee"]);
export type BodyType = z.infer<typeof BodyType>;

/** An organisational body that people hold posts in. */
export const Body = z
  .object({
    id: Slug,
    type: BodyType,
    name: LocalizedText,
    parentId: Slug.nullable(),
    regionSlug: Slug.nullable(),
    provinceSlug: Slug.nullable(),
    forumSlug: Slug.nullable(),
  })
  .strict();
export type Body = z.infer<typeof Body>;

/**
 * Leadership bodies a 2026–28 post can count towards. Office Bearers, Executive Council and
 * Cabinet follow from the post and the By-Laws (`deriveBodies` in src/lib/data/leadership-bodies.ts);
 * standalone posts (Advisory Board, honorary posts, the Auditor) are outside all three.
 */
export const CouncilBody = z.enum(["office-bearers", "executive-council", "cabinet", "standalone"]);
export type CouncilBody = z.infer<typeof CouncilBody>;

/** A Role is a person + position + body + term: one seat. */
export const Role = z
  .object({
    id: Slug,
    bodyId: Slug,
    termId: TermId.nullable(),
    /** null: the post is shown but the holder is unknown, rendered with <NeedData />. */
    personId: Slug.nullable(),
    position: LocalizedText,
    /** Region, province or place of the holder. */
    place: LocalizedText.nullable(),
    /** Period for historical posts without a term, e.g. "2024–2026". */
    period: LocalizedText.nullable(),
    /** Note on the card. null: the reference shows a note here that becomes <NeedData />. */
    note: LocalizedText.nullable().optional(),
    /** Another role WMC gave the holder, shown on the Global Office Bearer card only. Not a seat. */
    additionalRole: LocalizedText.optional(),
    /** false: shown with a "Without Voting Rights" badge (e.g. IWCC office bearers on the EC). */
    votingRights: z.boolean().optional(),
    /** Exceptions to the derived leadership bodies, confirmed with WMC. */
    bodiesOverride: z
      .object({ add: z.array(CouncilBody).optional(), remove: z.array(CouncilBody).optional() })
      .strict()
      .optional(),
  })
  .strict();
export type Role = z.infer<typeof Role>;

/** One line of a displayed list: a role, with the labels exactly as that list shows them. */
export const RoleGroupEntry = z
  .object({
    roleId: Slug,
    position: LocalizedText,
    place: LocalizedText.nullable(),
    /** Name as this list shows it, when it differs from the person's main spelling. */
    name: SafeText.optional(),
    /** Other seats shown on the same line, e.g. "Dr. P.A. Ibrahim Haji / Dr. Vijayalekshmy". */
    with: z.array(Slug).min(1).optional(),
  })
  .strict();
export type RoleGroupEntry = z.infer<typeof RoleGroupEntry>;

/**
 * A titled, ordered list of roles as the reference displays it, for example
 * "Principal officers" on the Global Council, or "America Region Women's Forum"
 * in a region's 2024–26 committees. The same seat can be listed in several groups
 * (the Global Council and the forum page), and entries may belong to different bodies.
 */
export const RoleGroup = z
  .object({
    id: Slug,
    title: LocalizedText,
    /** The body whose page shows this list. */
    shownOn: Slug,
    termId: TermId.nullable(),
    entries: z.array(RoleGroupEntry).min(1),
  })
  .strict();
export type RoleGroup = z.infer<typeof RoleGroup>;
