// Responsive WebP + AVIF variants for every image the site shows.
//
//   pnpm images
//
// Collects every image path used in src/content/*.json (people photos, journey landmarks,
// gallery, press clippings, publication covers) plus the fixed shell/home images below,
// finds the best original in reference/assets/ (same file name, largest pixel size; originals
// WMC supplied later are read as they are from source-images/), and
// writes public/images/<group>/<name>-<width>.{avif,webp}. Portraits are named by person id.
// The manifest src/content/images.json maps each content path to its variants; <Img>
// reads it through the data layer. Outputs are committed; a rerun skips images whose
// outputs are newer than the source.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import sharp from "sharp";
import { LOCAL_FILES } from "../src/lib/config/files.ts";
import { ImageManifest, type ImageInfo } from "../src/lib/schemas/index.ts";

const ROOT = join(import.meta.dirname, "..");
const REFERENCE = join(ROOT, "reference");
const CONTENT = join(ROOT, "src", "content");
const PUBLIC = join(ROOT, "public");
const MANIFEST = join(CONTENT, "images.json");

const FORMATS = ["avif", "webp"] as const;
const QUALITY = { avif: 52, webp: 80 } as const;

/** Images that are not in content files but are used by the shell or the home page. */
const FIXED: Record<string, string> = {
  "assets/hero-kerala.png": "hero/kerala",
  "assets/hero-kerala-mobile.jpg": "hero/kerala-mobile",
  "assets/opt/world-map-gold.webp": "map/world-map-gold",
  "assets/opt/project-mangalyam.png": "projects/mangalyam",
  "assets/opt/wmc-logo.webp": "logos/wmc-logo",
  "assets/wmc-logo-icon.png": "logos/wmc-logo-icon",
  // Covers of the click-to-load social posts on Press coverage (alternating, as the reference).
  "assets/conference-group.jpeg": "press/social-group",
  "assets/conference-lamp.jpeg": "press/social-lamp",
};

/** Copied unchanged (vector or already final). */
const COPIES: Record<string, string> = {
  "assets/wmc-marker-kasavu-pin.svg": "images/map/kasavu-pin.svg",
  "assets/seo/share-1200x630.jpg": "images/og/share-1200x630.jpg",
  // Downloads (the By-Laws PDF), at the paths the data layer links to.
  ...Object.fromEntries(Object.entries(LOCAL_FILES).map(([from, to]) => [from, to.slice(1)])),
};

/** Widths per output group. A width larger than the original is never made. */
const WIDTHS: Record<string, number[]> = {
  people: [160, 320, 480, 640],
  legacy: [160, 320, 480, 640],
  journey: [240, 480],
  hero: [640, 828, 1080, 1600],
  map: [960, 1600, 2000],
  logos: [128, 260, 520],
};

const slug = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Every "assets/…", "source-images/…" or "/images/…" image path (png, jpg, jpeg, webp) in a JSON
 * tree. "/images/…" is an original placed in public/images/ (a supplied gallery photo).
 */
function collect(tree: unknown, out: Set<string>): void {
  if (typeof tree === "string") {
    if (/^(?:assets\/|source-images\/|\/images\/)\S+\.(png|jpe?g|webp)$/i.test(tree)) out.add(tree);
  } else if (Array.isArray(tree)) tree.forEach((v) => collect(v, out));
  else if (tree && typeof tree === "object") Object.values(tree).forEach((v) => collect(v, out));
}

/** Output name (without width/extension) for a content path. */
function outputName(path: string, personByPhoto: Map<string, string>): string {
  const fixed = FIXED[path];
  if (fixed) return fixed;
  const person = personByPhoto.get(path);
  if (person) return `people/${person}`;
  // Former leaders' portraits for the home page's "Honouring Our Legacy" cards.
  if (path.startsWith("source-images/leadership/"))
    return `legacy/${slug(basename(path, extname(path)))}`;
  // Originals placed in public/images/<folder>/: the variants go to public/images/gallery/<folder>/,
  // so the originals' own folder is left as it is.
  if (path.startsWith("/images/")) {
    const folder = path.slice("/images/".length).split("/")[0]!;
    return `gallery/${slug(folder)}/${slug(basename(path, extname(path)))}`;
  }
  const parts = path
    .replace(/^assets\//, "")
    .split("/")
    .filter((p) => p !== "x" && p !== "opt");
  const stem = slug(basename(parts.pop()!, extname(path)));
  const dirs = parts.map(slug);
  if (dirs.length === 0) return `misc/${stem}`;
  return [...dirs, stem].join("/");
}

/** Same-stem files elsewhere in reference/assets that may be a better original. */
function candidates(path: string): string[] {
  const rel = path.replace(/^assets\//, "");
  const stem = basename(rel, extname(rel));
  const dirs = dirname(rel).split("/");
  const variants = new Set<string>([dirname(rel)]);
  const stripped = dirs.filter((d) => d !== "x" && d !== "opt").join("/");
  variants.add(stripped || ".");
  variants.add(dirs.filter((d) => d !== "x").join("/") || ".");
  const out: string[] = [];
  for (const dir of variants)
    for (const ext of [".png", ".jpg", ".jpeg", ".webp"]) {
      const file = join(REFERENCE, "assets", dir, stem + ext);
      if (existsSync(file)) out.push(file);
    }
  return out;
}

async function bestSource(path: string): Promise<{ file: string; width: number; height: number }> {
  // Originals WMC supplied after the reference (source-images/leadership/<person-id>.jpg)
  // are used as they are.
  const files = (
    path.startsWith("source-images/")
      ? [join(ROOT, path)]
      : path.startsWith("/images/")
        ? [join(PUBLIC, path)]
        : [join(REFERENCE, path), ...candidates(path)]
  ).filter(existsSync);
  if (files.length === 0) throw new Error(`Missing source for ${path}`);
  let best: { file: string; width: number; height: number } | null = null;
  for (const file of new Set(files)) {
    const meta = await sharp(file).metadata();
    const { width, height } = meta.autoOrient ?? meta;
    if (!width || !height) continue;
    if (!best || width > best.width) best = { file, width, height };
  }
  if (!best) throw new Error(`Unreadable source for ${path}`);
  return best;
}

const DEFAULT_WIDTHS = [480, 960, 1600];

function widthsFor(name: string, sourceWidth: number): number[] {
  const list = WIDTHS[name.split("/")[0] ?? ""] ?? DEFAULT_WIDTHS;
  const ws = list.filter((w) => w < sourceWidth);
  ws.push(Math.min(sourceWidth, Math.max(...list)));
  return [...new Set(ws)].sort((a, b) => a - b);
}

const fileFor = (base: string, w: number, f: string) => join(PUBLIC, `${base}-${w}.${f}`);

function upToDate(entry: ImageInfo | undefined, sourceFile: string): boolean {
  if (!entry) return false;
  const srcTime = statSync(sourceFile).mtimeMs;
  return entry.widths.every((w) =>
    entry.formats.every((f) => {
      const file = fileFor(entry.base, w, f);
      return existsSync(file) && statSync(file).mtimeMs >= srcTime;
    }),
  );
}

async function encode(
  path: string,
  name: string,
  previous?: ImageInfo,
): Promise<[ImageInfo, boolean]> {
  const src = await bestSource(path);
  const base = `/images/${name}`;
  const widths = widthsFor(name, src.width);
  // Re-encode when the source is newer or the width list for its group has changed.
  const sameWidths = previous?.widths.join() === widths.join();
  if (previous?.base === base && sameWidths && upToDate(previous, src.file))
    return [previous, false];
  const largest = Math.max(...widths);
  mkdirSync(dirname(join(PUBLIC, base)), { recursive: true });
  let height = 0;
  for (const w of widths) {
    const pipeline = sharp(src.file).autoOrient().resize({ width: w, withoutEnlargement: true });
    for (const f of FORMATS) {
      const out = fileFor(base, w, f);
      const info = await pipeline
        .clone()
        [f]({ quality: QUALITY[f], effort: f === "avif" ? 4 : 5 })
        .toFile(out);
      if (w === largest) height = info.height;
    }
  }
  return [{ base, width: largest, height, widths, formats: [...FORMATS] }, true];
}

async function main() {
  const paths = new Set<string>(Object.keys(FIXED));
  for (const file of readdirSync(CONTENT).filter((f) => f.endsWith(".json") && f !== "images.json"))
    collect(JSON.parse(readFileSync(join(CONTENT, file), "utf8")), paths);

  const people = JSON.parse(readFileSync(join(CONTENT, "people.json"), "utf8")) as {
    id: string;
    photo: string | null;
  }[];
  const personByPhoto = new Map(people.flatMap((p) => (p.photo ? [[p.photo, p.id] as const] : [])));

  const previous: ImageManifest = existsSync(MANIFEST)
    ? ImageManifest.parse(JSON.parse(readFileSync(MANIFEST, "utf8")))
    : {};

  // Names must be unique; two sources mapping to the same name is a bug to fix here.
  const names = new Map<string, string>();
  for (const path of paths) {
    const name = outputName(path, personByPhoto);
    const other = names.get(name);
    if (other && other !== path)
      throw new Error(`Output name clash "${name}": ${other} and ${path}`);
    names.set(name, path);
  }

  const manifest: ImageManifest = {};
  const sorted = [...paths].sort();
  let made = 0;
  let i = 0;
  const POOL = 4;
  await Promise.all(
    Array.from({ length: POOL }, async () => {
      while (i < sorted.length) {
        const path = sorted[i++];
        if (!path) break;
        const [entry, changed] = await encode(
          path,
          outputName(path, personByPhoto),
          previous[path],
        );
        manifest[path] = entry;
        if (changed) {
          made++;
          console.log(`  ${path} -> ${entry.base} [${entry.widths.join(", ")}]`);
        }
      }
    }),
  );

  for (const [from, to] of Object.entries(COPIES)) {
    mkdirSync(dirname(join(PUBLIC, to)), { recursive: true });
    copyFileSync(join(REFERENCE, from), join(PUBLIC, to));
  }

  const ordered = Object.fromEntries(
    Object.keys(manifest)
      .sort()
      .map((k) => [k, manifest[k]]),
  );
  writeFileSync(MANIFEST, JSON.stringify(ImageManifest.parse(ordered), null, 2) + "\n");
  console.log(
    `Images: ${sorted.length} sources, ${made} re-encoded, ${sorted.length - made} up to date.`,
  );
}

await main();
