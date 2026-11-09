// Runs after `next build`. Moves the English pages from out/en/ to the root of out/,
// so English is served at / and Malayalam stays at /ml.
//
// A static export has no middleware, so next-intl cannot serve the default locale
// without a prefix by itself. Next writes each page as <path>.html, <path>.txt
// (RSC payload) and <path>/__next.*.txt (prefetch segments). The client router
// requests those files from the URL it is on: "/" asks for /index.txt and
// /__next.*.txt, "/about" asks for /about.txt and /about/__next.*.txt. The payloads
// carry the locale value themselves, so they work unchanged at the new location.

import { existsSync } from "node:fs";
import { mkdir, readdir, rename, rmdir } from "node:fs/promises";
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

await moveFile(path.join(OUT, `${LOCALE}.html`), path.join(OUT, "index.html"));
await moveFile(path.join(OUT, `${LOCALE}.txt`), path.join(OUT, "index.txt"));
if (existsSync(SOURCE)) await moveTree(SOURCE, OUT);

console.log(`export-default-locale: moved out/${LOCALE}/ to out/`);
