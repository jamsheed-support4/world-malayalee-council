import { z } from "zod";

/**
 * Text that must never reach the site. A record containing any of these
 * fails validation, so the build fails (CLAUDE.md content rules).
 * Unknown values are `null` in data and rendered with <NeedData />, so the
 * literal "Need data from WMC" is banned in data too.
 */
export const BANNED_TEXT: ReadonlyArray<readonly [RegExp, string]> = [
  [/—/, "em-dash"],
  [/\bTBC\b/, '"TBC"'],
  [/to be confirmed/i, '"to be confirmed"'],
  [/\bpending\b/i, '"pending"'],
  [/\bsample\b/i, '"sample"'],
  [/lorem ipsum/i, '"lorem ipsum"'],
  [/verification in progress/i, '"verification in progress"'],
  [/സ്ഥിരീകരണം നടക്കുന്നു/, '"verification in progress" (Malayalam)'],
  [/not on the official 2026.28 poster/i, "poster note"],
  [/need data from wmc/i, '"Need data from WMC" (use null)'],
  [/souvenir\s+p\.?\s*\d/i, "Souvenir page citation"],
  [/\bPDF p\.?\s*\d/i, "PDF page citation"],
  [/verified against/i, '"verified against"'],
  [
    /\(\s*(?:per\s+)?(?:region report\s+)?p\.?\s?\d+|\bper (?:region report )?p\d+|\bp\d+ says\b/i,
    "page citation",
  ],
];

/** Returns the first banned pattern found in a string, or null. */
export function findBannedText(value: string): string | null {
  for (const [pattern, label] of BANNED_TEXT) {
    if (pattern.test(value)) return label;
  }
  return null;
}

/**
 * Marks an unknown value inside a longer displayed sentence, e.g. "Amount {needData}.".
 * The renderer replaces it with <NeedData />. A wholly unknown value is null instead.
 */
export const NEED_DATA_TOKEN = "{needData}";

/** A non-empty string that passes the content rules. */
export const SafeText = z
  .string()
  .min(1)
  .superRefine((value, ctx) => {
    const banned = findBannedText(value);
    if (banned) ctx.addIssue({ code: "custom", message: `Banned text (${banned}) in: ${value}` });
  });

/** Translatable text. `ml` is filled only where the reference shows Malayalam. */
export const LocalizedText = z.object({ en: SafeText, ml: SafeText.optional() }).strict();
export type LocalizedText = z.infer<typeof LocalizedText>;

/** URL-safe identifier: lowercase letters, digits and single hyphens. */
export const Slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug");

/** Leadership term id, for example "2026-28". */
export const TermId = z.string().regex(/^\d{4}-\d{2}$/, "Invalid term id");

/** ISO date with day, month or year precision: 2026, 2026-08 or 2026-08-21. */
export const PartialDate = z.string().regex(/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/, "Invalid date");

/**
 * A link to a reference asset (`assets/…`), a supplied original (`source-images/…`, e.g. the
 * leadership photos WMC sent in November 2026) or a public file. Validated as a path, not fetched.
 */
export const AssetPath = z
  .string()
  .regex(/^(?:\/|assets\/|source-images\/|https:\/\/)\S+$/, "Invalid asset path");

/** Position on a map image, as left/top percentages. */
export const MapPoint = z
  .object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) })
  .strict();
export type MapPoint = z.infer<typeof MapPoint>;

/** A line of text with an optional short label (a date, place or amount). */
export const ListItem = z.object({ text: LocalizedText, meta: LocalizedText.nullable() }).strict();
export type ListItem = z.infer<typeof ListItem>;
