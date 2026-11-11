// Runs after `next build`. Moves the English pages from out/en/ to the root of out/,
// so English is served at / and Malayalam stays at /ml.
//
// A static export has no middleware, so next-intl cannot serve the default locale
// without a prefix by itself. Next writes each page as <path>.html, <path>.txt
// (RSC payload) and <path>/__next.*.txt (prefetch segments). The client router
// requests those files from the URL it is on: "/" asks for /index.txt and
// /__next.*.txt, "/about" asks for /about.txt and /about/__next.*.txt. The payloads
// carry the locale value themselves, so they work unchanged at the new location.
// Then each page's nested __PAGE__ prefetch file is moved to the flat name the router requests.

import { existsSync } from "node:fs";
import { mkdir, readdir, rename, rm, rmdir } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve("out");
const LOCALE = "en";
const SOURCE = path.join(OUT, LOCALE);

function fail(message) {
  console.error(`export-default-locale: ${message}`);
  process.exit(1);
}

async function moveFile(from, to) {
  if (existsSync(to)) fail(`${path.relative(OUT, to)} already exists, refusing to overwrite`);
  await mkdir(path.dirname(to), { recursive: true });
  await rename(from, to);
}

async function moveTree(fromDir, toDir) {
  for (const entry of await readdir(fromDir, { withFileTypes: true })) {
    const from = path.join(fromDir, entry.name);
    const to = path.join(toDir, entry.name);
    if (entry.isDirectory()) {
      await moveTree(from, to);
    } else {
      await moveFile(from, to);
    }
  }
  await rmdir(fromDir);
}

if (!existsSync(path.join(OUT, `${LOCALE}.html`)))
  fail(`out/${LOCALE}.html not found; run next build first`);

// The full English 404 page (src/app/[locale]/404) replaces the 404.html Next writes from
// src/app/not-found.tsx. Cloudflare Pages serves it for missing paths; /ml/404.html covers /ml/...
for (const ext of ["html", "txt"])
  if (existsSync(path.join(SOURCE, `404.${ext}`)))
    await rm(path.join(OUT, `404.${ext}`), { force: true });

await moveFile(path.join(OUT, `${LOCALE}.html`), path.join(OUT, "index.html"));
await moveFile(path.join(OUT, `${LOCALE}.txt`), path.join(OUT, "index.txt"));
if (existsSync(SOURCE)) await moveTree(SOURCE, OUT);

// The client router asks for a page's prefetch segment at a flat name,
// "<page>/__next.$d$locale.impact.__PAGE__.txt", but the export writes it nested,
// "<page>/__next.$d$locale/impact/__PAGE__.txt", so every prefetch was a 404.
// Move each nested file to the flat name, joining the folders with dots.
async function flattenSegments(dir) {
  let moved = 0;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (!entry.isDirectory()) continue;
    if (!entry.name.startsWith("__next.")) {
      moved += await flattenSegments(full);
      continue;
    }
    const files = [];
    const walk = async (d, parts) => {
      for (const e of await readdir(d, { withFileTypes: true })) {
        if (e.isDirectory()) await walk(path.join(d, e.name), [...parts, e.name]);
        else files.push({ from: path.join(d, e.name), name: [...parts, e.name].join(".") });
      }
    };
    await walk(full, [entry.name]);
    for (const { from, name } of files) await moveFile(from, path.join(dir, name));
    await rm(full, { recursive: true });
    moved += files.length;
  }
  return moved;
}

const flattened = await flattenSegments(OUT);

console.log(
  `export-default-locale: moved out/${LOCALE}/ to out/; flattened ${flattened} prefetch segments`,
);
