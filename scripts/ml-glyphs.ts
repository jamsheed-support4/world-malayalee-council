// Images of the Malayalam words that English pages show through <MlWord> (watermarks, the
// language switch, the footer name), so English pages need not download the Manjari font.
//
//   pnpm build && pnpm ml-glyphs && pnpm build
//       Finds every <MlWord> in out/ (data-mlw attributes), renders the missing or too-small
//       ones in Chromium with the site's own Manjari files, and writes
//       public/images/ml/<key>.avif|webp and src/app/ml-glyphs.css (box sizes in em).
//       Large faint watermarks are AVIF (much smaller; edge artefacts don't show at their
//       opacity); small full-colour labels are lossless WebP.
//   node scripts/ml-glyphs.ts --check      (part of pnpm build)
//       Fails when a word on a built page has no image yet.
//
// The page paints each image in the text colour with CSS mask-image, in a box as wide as the
// text and one line high (globals.css). Metrics, all in em of the font size:
//   w  advance width (the width the text takes in the line)
//   c  height the glyphs are centred in: the content area (ascent + descent) for watermarks;
//      for small labels the line height itself, so the half leading is zero
//   x, y  offset of the image from the box's left edge and from the top of that height
//   iw, ih  image size
// Watermarks (no line height given) are drawn large, black on transparent, and placed from
// Manjari's metrics. Small labels are measured at their real size and line height, because
// the browser rounds font metrics at small sizes, and drawn white on black (light text on dark
// gets extra contrast) at twice the size, the brightness becoming the mask.

import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { mlGlyphKey } from "../src/lib/ml-glyph-key.ts";

const OUT = "out";
const IMAGES = "public/images/ml";
const CSS = "src/app/ml-glyphs.css";
/** Pixels per em: three times the largest display size, at most this many. */
const MAX_PX = 360;
/** Words shown at least this large (px) are watermarks: saved as AVIF. */
const WATERMARK_SIZE = 60;

type Word = { text: string; weight: number; size: number; lineHeight: number | null };
type Entry = Word & {
  key: string;
  file: string;
  px: number;
  w: number;
  c: number;
  x: number;
  y: number;
  iw: number;
  ih: number;
};

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory())
      return name === "_next" || name === "pagefind" ? [] : walk(full);
    return name.endsWith(".html") ? [full] : [];
  });
}

const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

/** Every <MlWord> on the built pages (one per text, weight and size). */
function wordsInBuild(): Map<string, Word> {
  const words = new Map<string, Word>();
  for (const file of walk(OUT)) {
    const html = readFileSync(file, "utf8").replace(/<script\b[\s\S]*?<\/script>/g, "");
    for (const m of html.matchAll(
      /data-mlw="([^"]*)" data-mlw-weight="(\d+)" data-mlw-size="([\d.]+)" data-mlw-lh="([\d.]*)"/g,
    )) {
      const word = {
        text: decode(m[1]!),
        weight: Number(m[2]),
        size: Number(m[3]),
        lineHeight: m[4] ? Number(m[4]) : null,
      };
      words.set(mlGlyphKey(word.text, word.weight, word.size, word.lineHeight), word);
    }
  }
  return words;
}

/** Small labels are drawn at this device scale (the common phone and laptop density). */
const LABEL_SCALE = 2;
/** Pixels per em of the image: small labels at their real size times LABEL_SCALE. */
const pxFor = (w: Word) =>
  w.lineHeight !== null ? w.size * LABEL_SCALE : Math.round(Math.min(MAX_PX, w.size * 3));

/** Entries recorded in ml-glyphs.css (one JSON comment per rule). */
function recorded(): Map<string, Entry> {
  const map = new Map<string, Entry>();
  if (!existsSync(CSS)) return map;
  for (const m of readFileSync(CSS, "utf8").matchAll(/\/\* entry (\{.*?\}) \*\//g)) {
    const e = JSON.parse(m[1]!) as Entry;
    map.set(e.key, e);
  }
  return map;
}

const words = wordsInBuild();
const have = recorded();
const stale = [...words].filter(([key, w]) => {
  const e = have.get(key);
  return !e || e.px < pxFor(w) || !existsSync(join(IMAGES, e.file));
});

if (process.argv.includes("--check")) {
  if (stale.length) {
    console.error(
      `ml-glyphs: ${stale.length} Malayalam word(s) on English pages have no image: run pnpm ml-glyphs, then pnpm build`,
    );
    for (const [, w] of stale) console.error(`  ${w.text} (weight ${w.weight}, ${w.size}px)`);
    process.exit(1);
  }
  console.log(`ml-glyphs: ${words.size} Malayalam word images OK`);
  process.exit(0);
}

// ---- Render -------------------------------------------------------------------------

/** The site's Manjari @font-face rules (from the built CSS), with the font files inlined. */
function manjariFaces(): string {
  const media = join(OUT, "_next/static/media");
  const chunks = join(OUT, "_next/static/chunks");
  const css = readdirSync(chunks)
    .filter((f) => f.endsWith(".css"))
    .map((f) => readFileSync(join(chunks, f), "utf8"))
    .join("");
  const faces = [...css.matchAll(/@font-face\{([^}]*)\}/g)]
    .map((m) => m[1]!)
    .filter((b) => /font-family:Manjari;/.test(b))
    .map((b) =>
      b.replace(/url\(([^)]*)\)/g, (_, u: string) => {
        const file = join(media, u.split("/").pop()!.replace(/["']/g, ""));
        return `url(data:font/woff2;base64,${readFileSync(file).toString("base64")})`;
      }),
    );
  if (!faces.length) throw new Error("No Manjari @font-face in out/: run pnpm build first");
  return faces.map((b) => `@font-face{${b}}`).join("\n");
}

const { chromium } = await import("playwright");
const browser = await chromium.launch();
const faces = manjariFaces();
const html = (body: string) =>
  `<!doctype html><html lang="ml"><head><style>${faces}
   html,body{margin:0}
   #w{position:absolute;left:0;top:0;font-family:Manjari;white-space:nowrap;letter-spacing:0}
   </style></head><body>${body}</body></html>`;
/** Watermarks: a span with line-height normal, so its box is the content area. */
const large = await browser.newPage();
await large.setContent(html('<span id="w" style="line-height:normal;color:#000"></span>'));
/** Small labels: one line in a block at the real size and line height, white on black. */
const small = await browser.newPage({ deviceScaleFactor: LABEL_SCALE });
await small.setContent(html('<div id="w" style="color:#fff"></div>'));
await small.evaluate(() => (document.body.style.background = "#000"));

/** The mask: the capture's own alpha, or the brightness of a white-on-black capture. */
async function maskOf(capture: Buffer, fromBrightness: boolean): Promise<Buffer> {
  if (!fromBrightness) return capture;
  const grey = await sharp(capture).greyscale().raw().toBuffer({ resolveWithObject: true });
  const rgba = Buffer.alloc(grey.info.width * grey.info.height * 4);
  for (let i = 0; i < grey.data.length; i++) rgba[i * 4 + 3] = grey.data[i]!;
  return sharp(rgba, { raw: { width: grey.info.width, height: grey.info.height, channels: 4 } })
    .png()
    .toBuffer();
}

const entries = new Map(have);
for (const [key, word] of stale) {
  const isLabel = word.lineHeight !== null;
  const page = isLabel ? small : large;
  const scale = isLabel ? LABEL_SCALE : 1;
  const fontPx = isLabel ? word.size : pxFor(word);
  const pad = Math.ceil(fontPx * 0.75);
  // The text's line box (labels) or content area (watermarks), in CSS px; width = advance.
  const box = await page.evaluate(
    async ({ text, weight, fontPx, lineHeight, pad }) => {
      const el = document.getElementById("w")!;
      el.textContent = text;
      el.style.fontWeight = String(weight);
      el.style.fontSize = `${fontPx}px`;
      if (lineHeight !== null) el.style.lineHeight = String(lineHeight);
      el.style.left = `${pad}px`;
      el.style.top = `${pad}px`;
      await document.fonts.load(`${weight} ${fontPx}px Manjari`, text);
      await document.fonts.ready;
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = el.getBoundingClientRect();
      return {
        left: r.left,
        top: r.top,
        width: range.getBoundingClientRect().width,
        height: r.height,
      };
    },
    { text: word.text, weight: word.weight, fontPx, lineHeight: word.lineHeight, pad },
  );
  await page.setViewportSize({
    width: Math.ceil(box.width + pad * 2),
    height: Math.ceil(box.height + pad * 2),
  });
  const shot = await maskOf(await page.screenshot({ omitBackground: !isLabel }), isLabel);
  // Ink bounds: the smallest box holding every visible pixel (device pixels).
  const { data, info } = await sharp(shot)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let x0 = info.width,
    y0 = info.height,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++)
      if (data[(y * info.width + x) * 4 + 3]! > 0) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) throw new Error(`Nothing drawn for "${word.text}"`);
  if (x0 === 0 || y0 === 0 || x1 === info.width - 1 || y1 === info.height - 1)
    throw new Error(`Glyphs of "${word.text}" reach the edge of the capture; increase the padding`);
  const iw = x1 - x0 + 1;
  const ih = y1 - y0 + 1;
  const crop = sharp(shot).extract({ left: x0, top: y0, width: iw, height: ih });
  const avif = word.size >= WATERMARK_SIZE;
  const file = `${key}.${avif ? "avif" : "webp"}`;
  await (
    avif ? crop.avif({ quality: 60, effort: 6 }) : crop.webp({ lossless: true, effort: 6 })
  ).toFile(join(IMAGES, file));
  // CSS px -> em of the display size (device px are divided by the scale first).
  const em = (cssPx: number) => Math.round((cssPx / fontPx) * 10000) / 10000;
  entries.set(key, {
    ...word,
    key,
    file,
    px: pxFor(word),
    w: em(box.width),
    c: isLabel ? word.lineHeight! : em(box.height),
    x: em(x0 / scale - box.left),
    y: em(y0 / scale - box.top),
    iw: em(iw / scale),
    ih: em(ih / scale),
  });
  console.log(`  ${word.text} (${word.weight}, ${word.size}px) -> ${file} ${iw}x${ih}`);
}
await browser.close();

// Drop images of words no page uses any more.
for (const [key] of entries) if (!words.has(key)) entries.delete(key);
const kept = new Set([...entries.values()].map((e) => e.file));
for (const file of readdirSync(IMAGES)) if (!kept.has(file)) rmSync(join(IMAGES, file));

const rules = [...entries.values()]
  .sort((a, b) => a.key.localeCompare(b.key))
  .map(
    (e) =>
      `/* entry ${JSON.stringify(e)} */\n.mlw-${e.key} {\n  --mlw-w: ${e.w};\n  --mlw-c: ${e.c};\n  --mlw-x: ${e.x};\n  --mlw-y: ${e.y};\n  --mlw-iw: ${e.iw};\n  --mlw-ih: ${e.ih};\n  --mlw-img: url("/images/ml/${e.file}");\n}`,
  );
writeFileSync(
  CSS,
  `/* Written by scripts/ml-glyphs.ts (pnpm ml-glyphs). Do not edit. */\n\n${rules.join("\n\n")}\n`,
);
console.log(`ml-glyphs: ${entries.size} words, ${stale.length} rendered`);
