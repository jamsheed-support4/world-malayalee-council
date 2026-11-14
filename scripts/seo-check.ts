// Runs after the static export (pnpm build). Reads every page in out/ and:
//   1. writes out/sitemap.xml: every indexable page in English and Malayalam, with hreflang
//      alternates (en, ml, x-default);
//   2. fails if an indexable page lacks a title, description, canonical, hreflang or
//      Open Graph image, or shares its title or description with another page;
//   3. fails if an <img> has no alt attribute (alt="" is allowed for decorative images);
//   4. fails if an internal link or #anchor points to a page or id that doesn't exist, or a
//      _redirects target doesn't exist;
//   5. fails if an old-site URL from the reference migration inventory or redirect file has
//      neither a page nor a row in public/_redirects.
// A page is indexable when it has no "noindex" and its canonical is its own address.

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = "out";
const SITE = "https://worldmalayaleecouncil.org";
/** Pages that are not part of the site (Next's internal 404 copy, search console file). */
const SKIP = [/^_not-found\.html$/, /^google[0-9a-f]+\.html$/];
/** Hashes that open something with JavaScript instead of scrolling to an id. */
const SCRIPT_HASHES = new Set(["enquiry", "enquiry-general", "enquiry-event"]);

const problems: string[] = [];
const fail = (msg: string) => problems.push(msg);

// ---- Read the pages -------------------------------------------------------------------

type Page = {
  path: string;
  html: string;
  title?: string;
  description?: string;
  canonical?: string;
  hreflang: Record<string, string>;
  ogImage?: string;
  noindex: boolean;
  ids: Set<string>;
};

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory())
      return name === "_next" || name === "pagefind" ? [] : walk(full);
    return name.endsWith(".html") ? [full] : [];
  });
}

/** "out/about/our-story.html" -> "/about/our-story"; "out/index.html" -> "/". */
function urlPath(file: string): string {
  const rel = relative(OUT, file)
    .split(sep)
    .join("/")
    .replace(/\.html$/, "");
  if (rel === "index") return "/";
  return `/${rel.replace(/\/index$/, "")}`;
}

const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

/** The document head and body without inline scripts (the RSC payload repeats markup). */
const markup = (html: string) => html.replace(/<script\b[\s\S]*?<\/script>/g, "");

function attr(tag: string, name: string): string | undefined {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i"));
  return m ? decode(m[1]!) : undefined;
}

const pages = new Map<string, Page>();
for (const file of walk(OUT)) {
  if (SKIP.some((re) => re.test(relative(OUT, file)))) continue;
  const html = markup(readFileSync(file, "utf8"));
  const head = html.slice(0, html.indexOf("</head>"));
  const tags = (re: RegExp) => [...head.matchAll(re)].map((m) => m[0]);
  const meta = (key: string, value: string) =>
    tags(/<meta\b[^>]*>/g).find((t) => attr(t, key) === value);
  const hreflang: Record<string, string> = {};
  for (const t of tags(/<link\b[^>]*rel="alternate"[^>]*>/g)) {
    const lang = attr(t, "hrefLang");
    const href = attr(t, "href");
    if (lang && href) hreflang[lang] = href;
  }
  const robots = meta("name", "robots");
  const path = urlPath(file);
  pages.set(path, {
    path,
    html,
    title: decode(head.match(/<title>([^<]*)<\/title>/)?.[1]?.trim() ?? "") || undefined,
    description: attr(meta("name", "description") ?? "", "content"),
    canonical: attr(tags(/<link\b[^>]*rel="canonical"[^>]*>/g)[0] ?? "", "href"),
    hreflang,
    ogImage: attr(meta("property", "og:image") ?? "", "content"),
    noindex: Boolean(robots && /noindex/.test(attr(robots, "content") ?? "")),
    ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]!))),
  });
}

// ---- 2. Metadata ----------------------------------------------------------------------

/** A canonical URL as a site path ("https://…org" and "https://…org/" are both "/"). */
const canonicalPath = (url: string) => url.replace(SITE, "").replace(/\/$/, "") || "/";
const indexable = [...pages.values()].filter(
  (p) => !p.noindex && p.canonical !== undefined && canonicalPath(p.canonical) === p.path,
);
const seen = { title: new Map<string, string>(), description: new Map<string, string>() };
for (const p of indexable) {
  for (const [key, value] of [
    ["title", p.title],
    ["description", p.description],
    ["og:image", p.ogImage],
    ["hreflang en", p.hreflang.en],
    ["hreflang ml", p.hreflang.ml],
    ["hreflang x-default", p.hreflang["x-default"]],
  ] as const)
    if (!value) fail(`${p.path}: no ${key}`);
  // Unique within a language: a Malayalam page whose text the reference gives only in
  // English shares it with its English alternate, which hreflang declares.
  const lang = p.path === "/ml" || p.path.startsWith("/ml/") ? "ml" : "en";
  for (const key of ["title", "description"] as const) {
    const value = p[key] && `${lang}|${p[key]}`;
    if (!value) continue;
    const other = seen[key].get(value);
    if (other) fail(`${p.path}: same ${key} as ${other}: "${p[key]}"`);
    else seen[key].set(value, p.path);
  }
}
// Pages that point their canonical elsewhere must point at an indexable page.
for (const p of pages.values()) {
  if (p.noindex || !p.canonical) continue;
  const target = canonicalPath(p.canonical);
  if (target !== p.path && !indexable.some((q) => q.path === target))
    fail(`${p.path}: canonical ${target} is not an indexable page`);
}

// ---- 3. Alt text ----------------------------------------------------------------------

for (const p of pages.values())
  for (const m of p.html.matchAll(/<img\b[^>]*>/g))
    if (attr(m[0], "alt") === undefined)
      fail(`${p.path}: <img> without alt: ${m[0].slice(0, 120)}`);

// ---- 4. Links and redirects -----------------------------------------------------------

type Rule = { from: string; to: string; splat: boolean };
const rules: Rule[] = readFileSync(join(OUT, "_redirects"), "utf8")
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#"))
  .map((l) => {
    const [from = "", to = ""] = l.split(/\s+/);
    return { from, to, splat: from.endsWith("*") };
  });

const isFile = (p: string) => existsSync(p) && statSync(p).isFile();
/** A path the static host serves: a page, a file, or a redirect source. */
function resolves(path: string): boolean {
  const clean = decodeURIComponent(path).replace(/\/$/, "") || "/";
  if (pages.has(clean)) return true;
  if (isFile(join(OUT, clean))) return true;
  return rules.some((r) => (r.splat ? path.startsWith(r.from.slice(0, -1)) : r.from === path));
}

function checkLink(from: string, href: string) {
  if (!href.startsWith("/") || href.startsWith("//")) return;
  const [pathAndQuery = "", hash] = href.split("#");
  const path = pathAndQuery.split("?")[0] || from;
  if (!resolves(path)) return fail(`${from}: link to missing page ${href}`);
  if (!hash || SCRIPT_HASHES.has(hash)) return;
  const target = pages.get(path.replace(/\/$/, "") || "/");
  if (target && !target.ids.has(decodeURIComponent(hash)))
    fail(`${from}: link to missing anchor ${href}`);
}

for (const p of pages.values()) {
  for (const m of p.html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const href = decode(m[1]!);
    if (href.startsWith("#")) {
      const hash = href.slice(1);
      if (hash && !SCRIPT_HASHES.has(hash) && !p.ids.has(hash))
        fail(`${p.path}: link to missing anchor ${href}`);
    } else checkLink(p.path, href);
  }
}
for (const r of rules) {
  if (/^https?:/.test(r.to)) continue;
  const to = r.to.replace(":splat", "");
  if (!r.to.includes(":splat")) checkLink(`_redirects ${r.from}`, to);
  else if (!resolves(to.replace(/\/$/, "") || "/"))
    fail(`_redirects ${r.from}: target ${r.to} is missing`);
}

// ---- 5. Old-site URLs from the reference ----------------------------------------------

const PRODUCTION_HOST = "worldmalayaleecouncil.org";
const oldPaths = new Set<string>();
for (const line of readFileSync("reference/assets/seo/_redirects", "utf8").split(/\r?\n/)) {
  const from = line.trim().split(/\s+/)[0];
  if (from?.startsWith("/")) oldPaths.add(from);
}
for (const line of readFileSync("reference/assets/seo/migration-inventory.csv", "utf8")
  .split(/\r?\n/)
  .slice(1)) {
  const url = line.split(",")[2];
  if (!url) continue;
  const u = new URL(url);
  // Other domains (staging host, related WMC sites) are DNS and Cloudflare tasks, not paths here.
  if (u.hostname === PRODUCTION_HOST) oldPaths.add(u.pathname);
}
for (const path of oldPaths)
  if (!resolves(path)) fail(`old-site URL ${path} has no page or redirect`);

// ---- 1. Sitemap -----------------------------------------------------------------------

const loc = (p: Page) => `${SITE}${p.path === "/" ? "/" : p.path}`;
const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...indexable
    .sort((a, b) => a.path.localeCompare(b.path))
    .map((p) =>
      [
        "  <url>",
        `    <loc>${loc(p)}</loc>`,
        ...Object.entries(p.hreflang).map(
          ([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`,
        ),
        "  </url>",
      ].join("\n"),
    ),
  "</urlset>",
  "",
].join("\n");
writeFileSync(join(OUT, "sitemap.xml"), xml);

if (problems.length) {
  console.error(`seo-check: ${problems.length} problem(s)`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(
  `seo-check: ${pages.size} pages, ${indexable.length} in sitemap.xml; ` +
    `metadata, alt text, links, anchors and ${oldPaths.size} old-site URLs OK`,
);
