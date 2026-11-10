// Large files hosted outside the site (Cloudflare R2), referenced by URL rather than a local path.
// Content stores only the key (e.g. the Souvenir's `file: "souvenir2026Pdf"`).
// Set the URL at build time; while it is unset the file has no link (docs/follow-ups.md).
import type { FileKey } from "@/lib/schemas/index.ts";

const FILE_URLS: Record<FileKey, string | undefined> = {
  souvenir2026Pdf: process.env.NEXT_PUBLIC_SOUVENIR_PDF_URL,
};

/** The hosted URL for a large file, or null when it hasn't been configured yet. */
export function fileUrl(key: FileKey): string | null {
  const url = FILE_URLS[key]?.trim();
  return url ? url : null;
}

/**
 * Files small enough to ship with the site: reference asset → public path.
 * `pnpm images` copies them into public/.
 */
export const LOCAL_FILES: Readonly<Record<string, string>> = {
  "assets/WMC-By-Laws.pdf": "/files/WMC-By-Laws.pdf",
};

/** The public URL of a file shipped with the site. */
export function localFileUrl(asset: string): string {
  const url = LOCAL_FILES[asset];
  if (!url) throw new Error(`${asset} is not in LOCAL_FILES`);
  return url;
}
