// Runs after `next build` and export-default-locale.mjs: builds the Pagefind site-search
// index in out/pagefind/. Only <main data-pagefind-body> is indexed (not the header, menu,
// footer or enquiry dialog). Pagefind keeps one index per <html lang>, so /ml/search
// searches the Malayalam pages. Each page gets a `type` filter from its path, used by the
// search page's filter tabs (src/components/sections/search/SiteSearch.tsx).
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import * as pagefind from "pagefind";

const OUT = path.resolve("out");

/** Pages that are not content: never shown as search results. */
const SKIP = new Set(["/search", "/404", "/maintenance"]);

/** Path prefix → filter key. Everything else is "pages". Keep in step with SEARCH_TYPES. */
const TYPES: Array<[string, string]> = [
  ["/global-network", "network"],
  ["/find", "network"],
  ["/forums", "forums"],
  ["/impact", "projects"],
  ["/news", "news"],
  ["/events", "events"],
  ["/history", "history"],
  ["/resources", "resources"],
];

function typeOf(url: string): string {
  const p = url.replace(/^\/ml(?=\/|$)/, "") || "/";
  return TYPES.find(([prefix]) => p === prefix || p.startsWith(`${prefix}/`))?.[1] ?? "pages";
}

async function htmlFiles(dir: string): Promise<string[]> {
  const files: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "_next" || entry.name === "pagefind") continue;
      files.push(...(await htmlFiles(full)));
    } else if (entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

/** out/about/our-story.html → /about/our-story; out/index.html → /; out/ml.html → /ml. */
function urlOf(file: string): string {
  const rel = path
    .relative(OUT, file)
    .split(path.sep)
    .join("/")
    .replace(/\.html$/, "");
  if (rel === "index") return "/";
  return `/${rel.replace(/\/index$/, "")}`;
}

const { index, errors } = await pagefind.createIndex({});
if (!index) throw new Error(`Pagefind: ${errors.join("; ")}`);

let added = 0;
for (const file of await htmlFiles(OUT)) {
  const url = urlOf(file);
  const bare = url.replace(/^\/ml(?=\/|$)/, "") || "/";
  if (SKIP.has(bare) || !url.startsWith("/") || url.startsWith("/_")) continue;
  const html = await readFile(file, "utf8");
  if (!html.includes("data-pagefind-body")) continue;
  const content = html.replace(
    /(<main\b[^>]*data-pagefind-body[^>]*>)/,
    `$1<span hidden data-pagefind-filter="type:${typeOf(url)}"></span>`,
  );
  const result = await index.addHTMLFile({ url, content });
  if (result.errors.length) throw new Error(`Pagefind ${url}: ${result.errors.join("; ")}`);
  added++;
}

const written = await index.writeFiles({ outputPath: path.join(OUT, "pagefind") });
if (written.errors.length) throw new Error(`Pagefind: ${written.errors.join("; ")}`);
await pagefind.close();
console.log(`build-search: indexed ${added} pages into out/pagefind/`);
