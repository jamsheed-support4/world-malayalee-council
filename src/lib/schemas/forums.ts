import { z } from "zod";
import { ListItem, LocalizedText, Slug } from "./common.ts";

/** A regional wing of a forum, as listed on the forum's "Regional" tab. */
export const ForumRegionalWing = z
  .object({
    name: LocalizedText,
    /** The wing's region. */
    regionSlug: Slug,
    /** Body holding the wing's roles, or null when the reference lists no office bearers. */
    bodyId: Slug.nullable(),
    text: LocalizedText.nullable(),
    itemsTitle: LocalizedText.nullable(),
    items: z.array(ListItem),
  })
  .strict();
export type ForumRegionalWing = z.infer<typeof ForumRegionalWing>;

/** A forum. Its office bearers are Roles on the forum body (`bodyId`). */
export const Forum = z
  .object({
    slug: Slug,
    /** Key used in the old `#forum-<key>` hash URLs. */
    legacyKey: Slug,
    bodyId: Slug,
    name: LocalizedText,
    short: LocalizedText,
    /** Women's and Youth Forums: present at every level and on the Global Executive Council. */
    core: z.boolean(),
    purpose: LocalizedText,
    about: LocalizedText,
    objectives: z.array(LocalizedText),
    motto: LocalizedText.nullable(),
    /** Index card: the president and secretary, and the detail line shown after them. */
    card: z
      .object({
        presidentId: Slug.nullable(),
        secretaryId: Slug.nullable(),
        detail: LocalizedText.nullable(),
      })
      .strict(),
    activitiesTitle: LocalizedText.nullable(),
    activities: z.array(ListItem),
    services: z.array(ListItem),
    plans: z.array(LocalizedText),
    /** null: the forum has no regional tab content of its own. */
    /**
     * The list shown as the forum's Members section (cards with photo, title and profile), or
     * null when the forum has none. It is not one of the sidebar's leadership lists.
     */
    membersGroupId: Slug.nullable(),
    regional: z.array(ForumRegionalWing).nullable(),
    provincial: z.array(z.object({ provinceSlug: Slug, text: LocalizedText }).strict()).nullable(),
  })
  .strict();
export type Forum = z.infer<typeof Forum>;

/** An affiliate organisation shown with the forums but not a WMC forum (IWCC). */
export const Affiliate = z
  .object({
    slug: Slug,
    eyebrow: LocalizedText,
    name: LocalizedText,
    text: LocalizedText,
    source: LocalizedText,
  })
  .strict();
export type Affiliate = z.infer<typeof Affiliate>;
