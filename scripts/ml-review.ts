// Malayalam review list for a native speaker → docs/malayalam-review.md.
//
//   pnpm ml-review              (review table; adds the leftover-English scan when out/ exists)
//   pnpm build && pnpm ml-review   (refresh both after a change)
//
// 1. Review table: every Malayalam text the site shows, grouped by page.
//    - Messages: src/messages/ml.json (one row per key).
//    - Content: every { en, ml } field in src/content/*.json (one row per distinct pair and page;
//      the same role title on 40 committees is one row).
//    Kind: "Draft" = written for this site (scripts/extract/ml-drafts.ts), awaiting review;
//    "Reference" = taken from the reference mockup; "English only" = the Malayalam message is
//    still the English text (shows in English on /ml).
//    The reviewer fills Status (OK / Corrected) and Corrected Malayalam. Re-running keeps both
//    columns, matched by the row ID; a correction that has been applied shows "Applied".
// 2. Leftover English: every /ml page in out/ is loaded (JavaScript off, as served), and visible
//    text, <title>, meta description and alt / aria-label / title / placeholder values with Latin
//    words that are not inside a lang="en" element are listed. Text inside lang="en" (names,
//    texts WMC has not translated) is expected and only counted. Parts drawn only in the
//    browser (dialogs, closed tabs) are not in the static HTML; their labels are in the table.

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { chromium } from "playwright";
import { DRAFT_MESSAGE_KEYS, ML_CONTENT_DRAFTS, ML_MESSAGE_DRAFTS } from "./extract/ml-drafts.ts";

const ROOT = join(import.meta.dirname, "..");
const DOC = join(ROOT, "docs", "malayalam-review.md");
const OUT = join(ROOT, "out");

// ---- Pages ------------------------------------------------------------------------------

const PAGES = [
  "Site-wide (header, footer, shared labels)",
  "Home",
  "About",
  "Governance and By-Laws",
  "Leadership lists (Governance, Global Network, Forums)",
  "Global Network",
  "Forums",
  "Impact",
  "Events",
  "History",
  "News",
  "Resources",
  "Get involved and forms",
  "Contact, FAQ and newsletter",
  "Legal, system and search pages",
] as const;
type PageName = (typeof PAGES)[number];

const NAMESPACE_PAGE: Record<string, PageName> = {
  Shell: "Site-wide (header, footer, shared labels)",
  Common: "Site-wide (header, footer, shared labels)",
  Nav: "Site-wide (header, footer, shared labels)",
  Precision: "Site-wide (header, footer, shared labels)",
  NotFound: "Legal, system and search pages",
  HomePage: "Home",
  Home: "Home",
  AboutPage: "About",
  About: "About",
  GovernancePage: "Governance and By-Laws",
  ByLawsPage: "Governance and By-Laws",
  Governance: "Governance and By-Laws",
  NetworkPage: "Global Network",
  GlobalNetwork: "Global Network",
  ForumsPage: "Forums",
  Forums: "Forums",
  ImpactPage: "Impact",
  Impact: "Impact",
  EventsPage: "Events",
  Events: "Events",
  HistoryPage: "History",
  History: "History",
  NewsPage: "News",
  News: "News",
  ResourcesPage: "Resources",
  Resources: "Resources",
  InvolvePage: "Get involved and forms",
  GetInvolved: "Get involved and forms",
  Forms: "Get involved and forms",
  ContactPage: "Contact, FAQ and newsletter",
  EnquiryDialog: "Contact, FAQ and newsletter",
  LegalPage: "Legal, system and search pages",
  Legal: "Legal, system and search pages",
  SearchPage: "Legal, system and search pages",
};

/** Metadata keys (page titles and descriptions) by prefix; first match wins. */
const METADATA_PAGE: Array<[RegExp, PageName]> = [
  [/^siteName$/, "Site-wide (header, footer, shared labels)"],
  [/^home/, "Home"],
  [/^about/, "About"],
  [/^(gov|byLaws)/, "Governance and By-Laws"],
  [/^(network|region|province|find)/, "Global Network"],
  [/^forums/, "Forums"],
  [/^(impact|project)/, "Impact"],
  [/^event/, "Events"],
  [/^(history|conference|anniversary|milestone)/, "History"],
  [/^(news|press)/, "News"],
  [/^(photos|videos|publications|article)/, "Resources"],
  [/^involve/, "Get involved and forms"],
  [/^(contact|faq|newsletter|unsubscribe)/, "Contact, FAQ and newsletter"],
  [
    /^(privacy|terms|accessibility|cookies|search|maintenance|notFound)/,
    "Legal, system and search pages",
  ],
];

const CONTENT_PAGE: Record<string, PageName> = {
  "site.json": "Site-wide (header, footer, shared labels)",
  "stats.json": "Site-wide (header, footer, shared labels)",
  "home.json": "Home",
  "about.json": "About",
  "governance.json": "Governance and By-Laws",
  "bylaws.json": "Governance and By-Laws",
  "terms.json": "Governance and By-Laws",
  "role-groups.json": "Leadership lists (Governance, Global Network, Forums)",
  "roles.json": "Leadership lists (Governance, Global Network, Forums)",
  "bodies.json": "Leadership lists (Governance, Global Network, Forums)",
  "people.json": "Leadership lists (Governance, Global Network, Forums)",
  "regions.json": "Global Network",
  "provinces.json": "Global Network",
  "forums.json": "Forums",
  "affiliates.json": "Forums",
  "projects.json": "Impact",
  "themes.json": "Impact",
  "events.json": "Events",
  "history.json": "History",
  "conferences.json": "History",
  "anniversaries.json": "History",
  "news.json": "News",
  "press.json": "News",
  "gallery.json": "Resources",
  "videos.json": "Resources",
  "publications.json": "Resources",
  "articles.json": "Resources",
  "images.json": "Resources",
  "forms.json": "Get involved and forms",
  "faq.json": "Contact, FAQ and newsletter",
  "legal.json": "Legal, system and search pages",
};

// ---- Rows -------------------------------------------------------------------------------

type Kind = "Draft" | "Reference" | "English only";
type Row = { id: string; page: PageName; where: string; en: string; ml: string; kind: Kind };

const rows: Row[] = [];
const hash = (s: string) => createHash("sha1").update(s).digest("hex").slice(0, 8);
const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;

type Tree = { [k: string]: string | Tree };
const flatten = (t: Tree, prefix = ""): Array<[string, string]> =>
  Object.entries(t).flatMap(([k, v]) =>
    typeof v === "string" ? [[prefix + k, v] as [string, string]] : flatten(v, `${prefix}${k}.`),
  );

// Messages
const enMessages = new Map(flatten(readJson<Tree>(join(ROOT, "src", "messages", "en.json"))));
const draftKeys = new Set([...DRAFT_MESSAGE_KEYS, ...Object.keys(ML_MESSAGE_DRAFTS)]);
for (const [key, ml] of flatten(readJson<Tree>(join(ROOT, "src", "messages", "ml.json")))) {
  const [ns, ...rest] = key.split(".");
  const page =
    ns === "Metadata"
      ? METADATA_PAGE.find(([re]) => re.test(rest.join(".")))?.[1]
      : NAMESPACE_PAGE[ns!];
  if (!page) throw new Error(`ml-review: no page for message ${key}; add it to the page maps`);
  const en = enMessages.get(key) ?? "";
  // The same text in both languages with nothing to translate ({count} / 2000, "25",
  // "{project} | WMC"): no row.
  if (ml === en && !/[A-Za-z]/.test(ml.replace(/\{[^}]*\}|\bWMC\b/g, ""))) continue;
  const kind: Kind = ml === en ? "English only" : draftKeys.has(key) ? "Draft" : "Reference";
  rows.push({ id: `M-${hash(key)}`, page, where: `message ${key}`, en, ml, kind });
}

// Content
const CONTENT = join(ROOT, "src", "content");
for (const file of readdirSync(CONTENT)
  .filter((f) => f.endsWith(".json"))
  .sort()) {
  const page = CONTENT_PAGE[file];
  const pairs = new Map<string, { en: string; ml: string; count: number }>();
  const visit = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object") return;
    const o = node as Record<string, unknown>;
    if (typeof o.en === "string" && typeof o.ml === "string") {
      const k = `${o.en}\u0000${o.ml}`;
      const seen = pairs.get(k);
      if (seen) seen.count++;
      else pairs.set(k, { en: o.en, ml: o.ml, count: 1 });
      return;
    }
    Object.values(o).forEach(visit);
  };
  visit(readJson<unknown>(join(CONTENT, file)));
  if (!pairs.size) continue;
  if (!page) throw new Error(`ml-review: no page for ${file}; add it to CONTENT_PAGE`);
  const drafts = ML_CONTENT_DRAFTS[file] ?? {};
  for (const { en, ml, count } of pairs.values()) {
    const kind: Kind = ml === en ? "English only" : drafts[en] === ml ? "Draft" : "Reference";
    const where = count > 1 ? `${file} (${count} places)` : file;
    rows.push({ id: `C-${hash(`${file}\u0000${en}`)}`, page, where, en, ml, kind });
  }
}

// Same English in one file with two Malayalam texts: keep the IDs apart.
const ids = new Map<string, number>();
for (const r of rows) {
  const n = ids.get(r.id) ?? 0;
  ids.set(r.id, n + 1);
  if (n) r.id = `${r.id}-${n + 1}`;
}

// ---- Keep the reviewer's columns --------------------------------------------------------

const cell = (s: string) =>
  s.replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>");
const uncell = (s: string) =>
  s.trim().replace(/<br>/g, "\n").replace(/\\\|/g, "|").replace(/\\\\/g, "\\");

const review = new Map<string, { status: string; corrected: string }>();
if (existsSync(DOC)) {
  for (const line of readFileSync(DOC, "utf8").split(/\r?\n/)) {
    if (!/^\| [MC]-[0-9a-f]{8}/.test(line)) continue;
    const cells = line.slice(1, -1).split(/(?<!\\)\|/);
    if (cells.length < 8) continue;
    review.set(cells[0]!.trim(), { status: uncell(cells[6]!), corrected: uncell(cells[7]!) });
  }
}

// ---- Leftover English on /ml pages -------------------------------------------------------

/** Latin text that is not English to translate: acronyms, codes, addresses, numbering. */
const ALLOWED = [
  /^(WMC|NEC|IWCC|NRK|NRI|NORKA|PDF|AVIF|WebP|MB|KB|GB|USA|UAE|UK|EU|ID|OK|AM|PM|BCE|CE)$/,
  /^[IVXLC]+$/, // Roman numerals (By-Laws articles)
  /^[a-z]$/i, // list letters
  /^(st|nd|rd|th)$/,
];
const latinWords = (s: string) =>
  s
    .replace(/https?:\/\/\S+|www\.\S+|\S+@\S+\.\S+|[\w.-]+\.(org|com|in|net)\b/g, " ")
    .match(/[A-Za-z][A-Za-z’'-]*/g) ?? [];
/** English with no Malayalam in it; Malayalam sentences that quote a name or brand are fine. */
const isLeftover = (s: string) =>
  !/[ഀ-ൿ]/.test(s) && latinWords(s).some((w) => !ALLOWED.some((re) => re.test(w)));

/** Every English string in src/content: names and texts WMC has not translated. */
const contentStrings = new Set<string>();
{
  const visit = (node: unknown): void => {
    if (typeof node === "string") contentStrings.add(node.replace(/\s+/g, " ").trim());
    else if (Array.isArray(node)) node.forEach(visit);
    else if (node && typeof node === "object") Object.values(node).forEach(visit);
  };
  for (const f of readdirSync(join(ROOT, "src", "content")).filter((f) => f.endsWith(".json")))
    visit(readJson<unknown>(join(ROOT, "src", "content", f)));
}
const englishMessages = new Set(
  flatten(readJson<Tree>(join(ROOT, "src", "messages", "en.json"))).map(([, v]) => v),
);
/**
 * Content = a string from src/content (a name, or a text with no Malayalam in the reference):
 * English is expected, only lang="en" is missing. UI label = an English message shown on /ml.
 */
const TYPE_LABEL = { label: "UI label", other: "Other", content: "Content, not marked" } as const;
type FindingType = keyof typeof TYPE_LABEL;
const fromContent = (text: string) => {
  if (contentStrings.has(text)) return true;
  // A list of content strings ("uk, northern ireland", a region's territory).
  if (text.split(", ").every((part) => contentStrings.has(part))) return true;
  // Page titles ("Project | WMC") and descriptions cut to length ("…") built from content,
  // with or without a date in front ("3 July 1995: …").
  const head = text
    .split(" | ")[0]!
    .replace(/…$/, "")
    .replace(/^[^:]{0,40}\d{4}: /, "")
    .trim();
  if (head.length < 12) return contentStrings.has(head);
  for (const s of contentStrings) if (s.startsWith(head)) return true;
  return false;
};
const typeOf = (text: string): FindingType =>
  fromContent(text) ? "content" : englishMessages.has(text) ? "label" : "other";
const TYPE_ORDER: Record<FindingType, number> = { label: 0, other: 1, content: 2 };

type Finding = { text: string; where: string };
type PageScan = { url: string; findings: Finding[]; markedEnglish: number };

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return name.endsWith(".html") ? [full] : [];
  });
}

async function scan(): Promise<PageScan[] | null> {
  const mlDir = join(OUT, "ml");
  if (!existsSync(mlDir)) return null;
  const files = [join(OUT, "ml.html"), ...walk(mlDir)].filter(existsSync).sort();
  const browser = await chromium.launch();
  const context = await browser.newContext({ javaScriptEnabled: false });
  await context.route("**/*", (route) => route.abort());
  const page = await context.newPage();
  const result: PageScan[] = [];
  try {
    for (const file of files) {
      const url = `/${relative(OUT, file).split(sep).join("/")}`
        .replace(/\.html$/, "")
        .replace(/\/index$/, "");
      await page.setContent(readFileSync(file, "utf8"), { waitUntil: "domcontentloaded" });
      const found = await page.evaluate(() => {
        const english = (el: Element | null) =>
          /^en\b/i.test(el?.closest("[lang]")?.getAttribute("lang") ?? "");
        const out: Array<{ text: string; where: string }> = [];
        let marked = 0;
        const title = document.title.trim();
        if (title) out.push({ text: title, where: "<title>" });
        const desc = document.querySelector('meta[name="description"]')?.getAttribute("content");
        if (desc) out.push({ text: desc, where: "meta description" });
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const el = n.parentElement;
          const text = (n.textContent ?? "").replace(/\s+/g, " ").trim();
          if (!el || !text || el.closest('script,style,noscript,template,[aria-hidden="true"]'))
            continue;
          if (english(el)) {
            marked++;
            continue;
          }
          out.push({ text, where: "text" });
        }
        for (const el of document.body.querySelectorAll(
          "[alt],[aria-label],[title],[placeholder]",
        )) {
          if (el.closest('template,[aria-hidden="true"]')) continue;
          for (const attr of ["alt", "aria-label", "title", "placeholder"]) {
            const v = el.getAttribute(attr)?.trim();
            if (!v) continue;
            if (english(el)) marked++;
            else out.push({ text: v, where: attr });
          }
        }
        return { out, marked };
      });
      result.push({
        url,
        findings: found.out.filter((f) => isLeftover(f.text)),
        markedEnglish: found.marked,
      });
    }
  } finally {
    await browser.close();
  }
  return result;
}

// ---- Write ------------------------------------------------------------------------------

const scanned = await scan();
const lines: string[] = [
  "# Malayalam review",
  "",
  "Generated by `pnpm ml-review` (scripts/ml-review.ts). Fill in only the **Status** and",
  "**Corrected Malayalam** columns; re-running keeps them (matched by ID). Everything else is",
  "regenerated.",
  "",
  "## How to review",
  "",
  "- **Kind**: `Draft` = Malayalam written for this site, not in the reference, needs a",
  "  native speaker's check. `Reference` = Malayalam taken from the reference mockup, check",
  "  it too. `English only` = no Malayalam yet; the page shows the English.",
  "- **Status**: write `OK` when the Malayalam is right, or `Corrected` and put the right text",
  "  in **Corrected Malayalam**. Leave both empty if not reviewed yet.",
  "- Names of people are never translated and are not listed. `{name}` style placeholders,",
  "  `<b>…</b>` tags and `#` must stay exactly as they are.",
  "- Corrections are applied by the developers (drafts: `scripts/extract/ml-drafts.ts`;",
  "  messages: `src/messages/ml.json`; reference content: `scripts/extract-content.ts`).",
  "  After a correction is applied its Status shows `Applied`.",
  "",
];

/** Points the reviewer should know about a text, by message key (kept in the script). */
const NOTES: Record<string, string> = {
  "ContactPage.nlGlobalOnly":
    "Newsletter page, region dropdown (default choice). On a 320px phone it shows on two lines in a box that wraps, so a longer wording still fits; a shorter one keeps it to one line.",
  "ContactPage.contactLede":
    "Reworded 16 November 2026: the site has no enquiry tracking, so the text now asks visitors to quote the reference number to the helpdesk.",
  "ContactPage.keepRef":
    "Reworded 16 November 2026 (Contact form confirmation), as above.",
};
lines.push(
  "## Notes for the reviewer",
  "",
  "| ID | Where | Note |",
  "|---|---|---|",
  ...Object.entries(NOTES).map(([key, note]) => {
    const row = rows.find((r) => r.where === `message ${key}`);
    if (!row) throw new Error(`ml-review: NOTES key ${key} has no row`);
    return `| ${row.id} | ${cell(row.where)} | ${cell(note)} |`;
  }),
  "",
);

const kinds = (list: Row[]) =>
  (["Draft", "Reference", "English only"] as const).map(
    (k) => list.filter((r) => r.kind === k).length,
  );
const reviewed = rows.filter((r) => review.get(r.id)?.status).length;
const [d, ref, eng] = kinds(rows);
lines.push(
  "## Summary",
  "",
  `${rows.length} texts: ${d} drafts, ${ref} from the reference, ${eng} English only. Reviewed: ${reviewed}.`,
  "",
  "| Page | Drafts | Reference | English only | Reviewed |",
  "|---|---|---|---|---|",
);
for (const p of PAGES) {
  const list = rows.filter((r) => r.page === p);
  if (!list.length) continue;
  const [a, b, c] = kinds(list);
  const done = list.filter((r) => review.get(r.id)?.status).length;
  lines.push(`| [${p}](#${slug(p)}) | ${a} | ${b} | ${c} | ${done} |`);
}
lines.push("");

if (scanned) {
  const withFindings = scanned.filter((s) => s.findings.length);
  // A text on most pages (header, footer) is listed once.
  const pagesOf = new Map<string, Set<string>>();
  for (const s of scanned)
    for (const f of s.findings) {
      const k = `${f.where}\u0000${f.text}`;
      if (!pagesOf.has(k)) pagesOf.set(k, new Set());
      pagesOf.get(k)!.add(s.url);
    }
  const common = new Set(
    [...pagesOf].filter(([, p]) => p.size >= Math.max(5, scanned.length / 4)).map(([k]) => k),
  );
  lines.push(
    "## Leftover English on /ml pages",
    "",
    `Scanned ${scanned.length} Malayalam pages in out/ (static HTML, as served). Text inside`,
    '`lang="en"` (names and texts WMC has not translated) is expected and only counted:',
    `${scanned.reduce((n, s) => n + s.markedEnglish, 0)} such texts.`,
    "",
  );
  if (!withFindings.length) {
    lines.push('No English text outside `lang="en"` was found.', "");
  } else {
    lines.push(
      `${pagesOf.size} distinct texts on ${withFindings.length} pages are English (or contain English words) without \`lang="en"\`.`,
      "",
    );
    if (common.size) {
      lines.push("### On many pages", "", "| Type | Where | Text | Pages |", "|---|---|---|---|");
      for (const k of common) {
        const [where, text] = k.split("\u0000");
        lines.push(
          `| ${TYPE_LABEL[typeOf(text!)]} | ${where} | ${cell(text!)} | ${pagesOf.get(k)!.size} |`,
        );
      }
      lines.push("");
    }
    const counts: Record<FindingType, number> = { label: 0, other: 0, content: 0 };
    for (const k of pagesOf.keys()) counts[typeOf(k.split("\u0000")[1]!)]++;
    lines.push(
      `Types: ${counts.label} UI labels still in English, ${counts.other} other texts, and`,
      `${counts.content} names or content texts that are English as expected but not marked`,
      '`lang="en"` (screen readers read them with a Malayalam voice).',
      "",
      "### By page",
      "",
      "| Page | Type | Where | Text |",
      "|---|---|---|---|",
    );
    for (const s of withFindings) {
      const seen = new Set<string>();
      const list = s.findings
        .filter((f) => {
          const k = `${f.where}\u0000${f.text}`;
          if (common.has(k) || seen.has(k)) return false;
          seen.add(k);
          return true;
        })
        .sort((a, b) => TYPE_ORDER[typeOf(a.text)] - TYPE_ORDER[typeOf(b.text)]);
      for (const f of list)
        lines.push(`| ${s.url} | ${TYPE_LABEL[typeOf(f.text)]} | ${f.where} | ${cell(f.text)} |`);
    }
    lines.push("");
  }
} else {
  lines.push(
    "## Leftover English on /ml pages",
    "",
    "Not scanned: out/ does not exist. Run `pnpm build` and then `pnpm ml-review`.",
    "",
  );
}

for (const p of PAGES) {
  const list = rows.filter((r) => r.page === p);
  if (!list.length) continue;
  lines.push(
    `## ${p}`,
    "",
    "| ID | Kind | Where | English | Malayalam | Status | Corrected Malayalam |",
    "|---|---|---|---|---|---|---|",
  );
  const order: Record<Kind, number> = { Draft: 0, "English only": 1, Reference: 2 };
  for (const r of [...list].sort((a, b) => order[a.kind] - order[b.kind])) {
    const kept = review.get(r.id) ?? { status: "", corrected: "" };
    const status =
      kept.corrected && kept.corrected === r.ml && kept.status !== "OK" ? "Applied" : kept.status;
    lines.push(
      `| ${r.id} | ${r.kind} | ${cell(r.where)} | ${cell(r.en)} | ${cell(r.ml)} | ${cell(status)} | ${cell(kept.corrected)} |`,
    );
  }
  lines.push("");
}

function slug(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .trim()
    .replace(/ /g, "-");
}

writeFileSync(DOC, lines.join("\n"));
console.log(
  `docs/malayalam-review.md: ${rows.length} texts (${d} drafts, ${ref} reference, ${eng} English only), ${reviewed} reviewed.`,
);
if (scanned) {
  const n = scanned.filter((s) => s.findings.length).length;
  console.log(
    `Leftover English: ${n} of ${scanned.length} /ml pages have English outside lang="en".`,
  );
}
