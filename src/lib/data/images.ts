import type { ImageInfo } from "@/lib/schemas/index.ts";
import { imageManifest } from "./load.ts";

/** Responsive variants for a content image path, or null when it has none. */
export async function getImage(path: string | null | undefined): Promise<ImageInfo | null> {
  return path ? (imageManifest[path] ?? null) : null;
}
