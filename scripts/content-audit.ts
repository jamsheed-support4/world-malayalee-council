// Content audit of the built site → docs/content-audit.md.
//
//   pnpm build && pnpm content-audit
//
// Loads every page in out/ as served (JavaScript off) and checks what a visitor sees (text,
// <title>, meta description, alt / aria-label / title / placeholder, links) against the
// content rules in CLAUDE.md:
//   1. banned text (src/lib/schemas/common.ts BANNED_TEXT: em-dash, TBC, "pending", "sample",
//      "verification in progress", Souvenir page citations, …) outside <NeedData />;
//   2. "Need data from WMC" only from <NeedData /> (red), never as plain text;
//   3. unfilled placeholders ({name}, undefined, NaN, [object Object]);
//   4. prototype leftovers (staff tools, test logins, designer notes, demo text);
//   5. contact details: only the helpdesk phone and the site's designation emails;
//   6. counts the reference hard-codes that the site must compute (19 projects, 15+ units);
//   7. old hash routes in links (#/…);
//   8. page language: <html lang> matches the URL (/ml → ml);
//   9. forms: no payment fields.
// Exits with code 1 when a check fails, so it can run in CI.

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { chromium } from "playwright";
import { BANNED_TEXT } from "../src/lib/schemas/common.ts";

const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "out");
const DOC = join(ROOT, "docs", "content-audit.md");
/** Not site pages: Next's internal 404 copy, search console file. */
const SKIP = [/^_not-found\.html$/, /^google[0-9a-f]+\.html$/];

if (!existsSync(OUT)) {
  console.error("content-audit: out/ not found. Run pnpm build first.");
  process.exit(1);
}

type Site = { phone: { display: string; tel: string }; emails: Record<string, string> };
const site = JSON.parse(readFileSync(join(ROOT, "src", "content", "site.json"), "utf8")) as Site;
const ALLOWED_EMAILS = new Set([
  ...Object.values(site.emails),
  "name@example.com", // form placeholder
]);
const ALLOWED_PHONES = new Set([site.phone.tel.replace(/\D/g, "")]);

const NEED_DATA = [
  "Need data from WMC",
  (
    JSON.parse(readFileSync(join(ROOT, "src", "messages", "ml.json"), "utf8")) as {
      Common: { needData: string };
    }
  ).Common.needData,
];

const CHECKS = {
  banned: "Banned text (CLAUDE.md content rules)",
  needData: '"Need data from WMC" not rendered by <NeedData />',
  placeholder: "Unfilled placeholders",
  prototype: "Prototype leftovers (staff tools, test logins, designer notes, demo text)",
  contact: "Personal or unknown contact details",
  counts: "Hard-coded counts from the reference",
  hash: "Old hash routes in links",
  lang: "Page language",
  payment: "Payment fields in forms",
} as const;
type Check = keyof typeof CHECKS;

const PROTOTYPE = [
  /enquiry desk|content studio|launch readiness/i,
  /test login|demo login|password/i,
  /\b(TODO|FIXME|XXX)\b/,
  /\b(placeholder|mock-?up|prototype|designer note|dummy|demo)\b/i,
];
const PLACEHOLDER = [/\{[A-Za-z][\w.]*\}/, /\bundefined\b/, /\bNaN\b/, /\[object Object\]/];
const COUNTS = [/\b19 projects\b/i, /\b15\+ (?:units|kerala)/i, /\b15\+$/];

type Finding = { check: Check; page: string; where: string; text: string };
const findings: Finding[] = [];
const stats = { pages: 0, needData: 0, needDataPages: 0, texts: 0 };

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory())
      return name === "_next" || name === "pagefind" ? [] : walk(full);
    return name.endsWith(".html") && !SKIP.some((re) => re.test(name)) ? [full] : [];
  });
}

const files = walk(OUT).sort();
const browser = await chromium.launch();
const context = await browser.newContext({ javaScriptEnabled: false });
await context.route("**/*", (route) => route.abort());
const page = await context.newPage();

try {
  for (const file of files) {
    const url =
      `/${relative(OUT, file).split(sep).join("/")}`
        .replace(/\.html$/, "")
        .replace(/\/index$/, "") || "/";
    await page.setContent(readFileSync(file, "utf8"), { waitUntil: "domcontentloaded" });
    const seen = await page.evaluate((needData) => {
      const texts: Array<{ where: string; text: string }> = [];
      const add = (where: string, text: string | null | undefined) => {
        const t = (text ?? "").replace(/\s+/g, " ").trim();
        if (t) texts.push({ where, text: t });
      };
      add("<title>", document.title);
      add(
        "meta description",
        document.querySelector('meta[name="description"]')?.getAttribute("content"),
      );
      add("og:title", document.querySelector('meta[property="og:title"]')?.getAttribute("content"));
      add(
        "og:description",
        document.querySelector('meta[property="og:description"]')?.getAttribute("content"),
      );
      // <NeedData /> renders a span with the red text-need-data class and only the label.
      const isNeedData = (el: Element | null) =>
        !!el &&
        el.classList.contains("text-need-data") &&
        needData.includes(el.textContent?.trim() ?? "");
      let needDataCount = 0;
      for (const el of document.body.querySelectorAll(".text-need-data"))
        if (isNeedData(el)) needDataCount++;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const el = n.parentElement;
        if (!el || el.closest("script,style,noscript,template")) continue;
        if (isNeedData(el)) continue;
        add("text", n.textContent);
      }
      for (const el of document.body.querySelectorAll("[alt],[aria-label],[title],[placeholder]"))
        for (const attr of ["alt", "aria-label", "title", "placeholder"])
          if (el.hasAttribute(attr)) add(attr, el.getAttribute(attr));
      const links = [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!);
      const fields = [...document.querySelectorAll("input,select,textarea")].map((f) =>
        [f.getAttribute("name"), f.getAttribute("autocomplete"), f.getAttribute("type")].join(" "),
      );
      return {
        texts,
        links,
        fields,
        needDataCount,
        lang: document.documentElement.getAttribute("lang") ?? "",
      };
    }, NEED_DATA);

    stats.pages++;
    stats.texts += seen.texts.length;
    stats.needData += seen.needDataCount;
    if (seen.needDataCount) stats.needDataPages++;
    const flag = (check: Check, where: string, text: string) =>
      findings.push({ check, page: url, where, text });

    for (const { where, text } of seen.texts) {
      if (NEED_DATA.some((label) => text.includes(label))) flag("needData", where, text);
      else {
        const banned = BANNED_TEXT.find(([re]) => re.test(text));
        // The adopted By-Laws are quoted word for word ("… pending payment of the Global dues").
        const adopted = banned?.[1] === '"pending"' && /\/governance\/by-laws$/.test(url);
        if (banned && !adopted) flag("banned", where, `${banned[1]}: ${text}`);
      }
      if (PLACEHOLDER.some((re) => re.test(text))) flag("placeholder", where, text);
      if (PROTOTYPE.some((re) => re.test(text)) && where !== "placeholder")
        flag("prototype", where, text);
      if (COUNTS.some((re) => re.test(text))) flag("counts", where, text);
      for (const email of text.match(/[\w.%+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? [])
        if (!ALLOWED_EMAILS.has(email.toLowerCase())) flag("contact", where, email);
      for (const phone of text.match(/\+?\d[\d ()-]{8,}\d/g) ?? []) {
        const digits = phone.replace(/\D/g, "");
        // Years and ranges ("2024–26", "1995 2026") are not phone numbers.
        if (digits.length >= 10 && !/^(19|20)\d\d/.test(digits) && !ALLOWED_PHONES.has(digits))
          flag("contact", where, phone);
      }
    }
    for (const href of seen.links) {
      if (/^(\/)?#\//.test(href) || /\/#(?:!|\/)/.test(href)) flag("hash", "link", href);
      if (href.startsWith("mailto:")) {
        const email = decodeURIComponent(href.slice(7).split("?")[0]!).toLowerCase();
        if (!ALLOWED_EMAILS.has(email)) flag("contact", "mailto link", email);
      }
      if (href.startsWith("tel:") && !ALLOWED_PHONES.has(href.replace(/\D/g, "")))
        flag("contact", "tel link", href);
    }
    for (const f of seen.fields)
      if (/\bcc-|card|payment|iban|cvv/i.test(f)) flag("payment", "form field", f);
    const expected = url === "/ml" || url.startsWith("/ml/") ? "ml" : "en";
    if (seen.lang !== expected)
      flag("lang", "<html lang>", `"${seen.lang}", expected "${expected}"`);
  }
} finally {
  await browser.close();
}

// ---- Report ------------------------------------------------------------------------------

const cell = (s: string) => s.replace(/\|/g, "\\|").slice(0, 300);
const lines = [
  "# Content audit of the built site",
  "",
  "Generated by `pnpm content-audit` (scripts/content-audit.ts) from out/ after `pnpm build`.",
  "Every page is read as served (JavaScript off): visible text, page title and description,",
  "Open Graph text, alt / aria-label / title / placeholder values, links and form fields.",
  "Parts drawn only in the browser (dialogs, closed tabs) are checked through their source:",
  "the same rules run on src/content and src/messages in `pnpm validate` (part of the build).",
  "",
  "## Summary",
  "",
  `${stats.pages} pages, ${stats.texts} texts checked. <NeedData /> markers: ${stats.needData} on ${stats.needDataPages} pages (details in [need-data-report.md](need-data-report.md)).`,
  "",
  "| Check | Result |",
  "|---|---|",
];
for (const [key, label] of Object.entries(CHECKS) as Array<[Check, string]>) {
  const n = findings.filter((f) => f.check === key);
  const pages = new Set(n.map((f) => f.page)).size;
  lines.push(`| ${label} | ${n.length ? `**${n.length} on ${pages} pages**` : "OK"} |`);
}
lines.push("");
for (const [key, label] of Object.entries(CHECKS) as Array<[Check, string]>) {
  const list = findings.filter((f) => f.check === key);
  if (!list.length) continue;
  lines.push(`## ${label}`, "", "| Page | Where | Text |", "|---|---|---|");
  const done = new Set<string>();
  for (const f of list) {
    const k = `${f.where}\u0000${f.text}`;
    const pages = list.filter((g) => `${g.where}\u0000${g.text}` === k);
    if (done.has(k)) continue;
    done.add(k);
    const where =
      pages.length > 3
        ? `${pages.length} pages, e.g. ${f.page}`
        : pages.map((p) => p.page).join(", ");
    lines.push(`| ${where} | ${f.where} | ${cell(f.text)} |`);
  }
  lines.push("");
}
writeFileSync(DOC, lines.join("\n"));
console.log(
  `content-audit: ${stats.pages} pages, ${findings.length} findings; NeedData ${stats.needData} on ${stats.needDataPages} pages. See docs/content-audit.md.`,
);
if (findings.length) process.exitCode = 1;
