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
