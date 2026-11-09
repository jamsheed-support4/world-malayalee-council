// Runs before `next build`: validates every content file against its schema and
// fails on any em-dash in src/content/ or src/messages/ (content-inventory §4.6).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { findBannedText, SiteContact, SiteContent, Stats } from "../src/lib/schemas/index.ts";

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
  },
});
if (!site.success) {
  for (const i of site.error.issues) problems.push(`content ${i.path.join(".")}: ${i.message}`);
}

const stats = Stats.safeParse(read("content", "stats.json"));
if (!stats.success)
  for (const i of stats.error.issues) problems.push(`stats ${i.path.join(".")}: ${i.message}`);

const siteContact = SiteContact.safeParse(read("content", "site.json"));
if (!siteContact.success)
  for (const i of siteContact.error.issues)
    problems.push(`site ${i.path.join(".")}: ${i.message}`);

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
