import { z } from "zod";

/**
 * One source image after `pnpm images`. Files are `${base}-${w}.${format}` for every
 * width in `widths`, under public/. `width`/`height` are the largest output's size,
 * so <Img> can reserve space before the file loads.
 */
export const ImageInfo = z
  .object({
    base: z.string().regex(/^\/images\/[a-z0-9/-]+$/, "Invalid image base"),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    widths: z.array(z.number().int().positive()).min(1),
    formats: z.array(z.enum(["avif", "webp"])).min(1),
  })
  .strict();
export type ImageInfo = z.infer<typeof ImageInfo>;

/** Keyed by the asset path used in content (e.g. "assets/press/p08.jpg"). */
export const ImageManifest = z.record(z.string(), ImageInfo);
export type ImageManifest = z.infer<typeof ImageManifest>;
