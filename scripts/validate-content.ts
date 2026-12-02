// Runs before `next build`: validates every content file against its schema and
// fails on any em-dash in src/content/ or src/messages/ (content-inventory §4.6).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  findBannedText,
  HomeContent,
  ImageManifest,
  SiteContact,
  SiteContent,
  StoredStats,
} from "../src/lib/schemas/index.ts";

const SRC = join(import.meta.dirname, "..", "src");
const read = (dir: string, file: string): unknown =>
  JSON.parse(readFileSync(join(SRC, dir, file), "utf8"));
const content = (file: string) => read("content", file);

const problems: string[] = [];

const site = SiteContent.safeParse({
  organisation: {
    people: content("people.json"),
    terms: content("terms.json"),
    bodies: content("bodies.json"),
    roles: content("roles.json"),
    roleGroups: content("role-groups.json"),
    regions: content("regions.json"),
    provinces: content("provinces.json"),
    forums: content("forums.json"),
    affiliates: content("affiliates.json"),
    profiles: content("profiles.json"),
  },
  records: {
    themes: content("themes.json"),
    projects: content("projects.json"),
    events: content("events.json"),
    news: content("news.json"),
    press: content("press.json"),
    history: content("history.json"),
    conferences: content("conferences.json"),
  },
  resources: {
    gallery: content("gallery.json"),
    videos: content("videos.json"),
    publications: content("publications.json"),
    articles: content("articles.json"),
    anniversaries: content("anniversaries.json"),
    faq: content("faq.json"),
    bylaws: content("bylaws.json"),
    forms: content("forms.json"),
    legal: content("legal.json"),
  },
});
if (!site.success) {
  for (const i of site.error.issues) problems.push(`content ${i.path.join(".")}: ${i.message}`);
}

const stats = StoredStats.safeParse(read("content", "stats.json"));
if (!stats.success)
  for (const i of stats.error.issues) problems.push(`stats ${i.path.join(".")}: ${i.message}`);

const siteContact = SiteContact.safeParse(read("content", "site.json"));
if (!siteContact.success)
  for (const i of siteContact.error.issues) problems.push(`site ${i.path.join(".")}: ${i.message}`);

const home = HomeContent.safeParse(read("content", "home.json"));
if (!home.success)
  for (const i of home.error.issues) problems.push(`home ${i.path.join(".")}: ${i.message}`);

// Every image path used in content must have generated variants (run `pnpm images`).
const manifest = ImageManifest.safeParse(read("content", "images.json"));
if (!manifest.success) {
  for (const i of manifest.error.issues) problems.push(`images ${i.path.join(".")}: ${i.message}`);
} else {
  const used = new Set<string>();
  const walk = (v: unknown): void => {
    if (typeof v === "string") {
      if (/^assets\/\S+\.(png|jpe?g|webp)$/i.test(v)) used.add(v);
    } else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  for (const file of readdirSync(join(SRC, "content")))
    if (file.endsWith(".json") && file !== "images.json") walk(content(file));
  for (const path of used)
    if (!manifest.data[path]) problems.push(`images: no variants for ${path} (run pnpm images)`);
}

for (const dir of ["content", "messages"]) {
  for (const file of readdirSync(join(SRC, dir)).filter((f) => f.endsWith(".json"))) {
    readFileSync(join(SRC, dir, file), "utf8")
      .split("\n")
      .forEach((line, i) => {
        if (line.includes("—")) problems.push(`src/${dir}/${file}:${i + 1}: em-dash`);
      });
  }
}

// Message files: the same content rules as data (no placeholders, citations or em-dashes),
// and English and Malayalam must have the same keys.
const flatten = (tree: unknown, prefix = ""): Map<string, string> => {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(tree as Record<string, unknown>)) {
    if (typeof v === "string") out.set(prefix + k, v);
    else for (const [kk, vv] of flatten(v, `${prefix}${k}.`)) out.set(kk, vv);
  }
  return out;
};
const messages = {
  en: flatten(read("messages", "en.json")),
  ml: flatten(read("messages", "ml.json")),
};
for (const [locale, entries] of Object.entries(messages)) {
  for (const [key, value] of entries) {
    // The <NeedData /> label is the one message that says "Need data from WMC".
    if (key === "Common.needData") continue;
    const banned = findBannedText(value);
    if (banned) problems.push(`src/messages/${locale}.json ${key}: banned text (${banned})`);
  }
}
for (const key of messages.en.keys())
  if (!messages.ml.has(key)) problems.push(`src/messages/ml.json: missing ${key}`);
for (const key of messages.ml.keys())
  if (!messages.en.has(key)) problems.push(`src/messages/en.json: missing ${key}`);

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\nContent check failed: ${problems.length} problem(s).`);
  process.exit(1);
}
console.log("Content check passed.");
