// Mobile check of every exported page.
//
//   pnpm build
//   pnpm mobile-audit                 (every page at 320, 375, 390 and 768px, then the menus)
//   pnpm mobile-audit /contact /ml/faq (only these paths; menus skipped)
//   pnpm mobile-audit --no-shots      (skip the 375px screenshots)
//
// For each page and width it looks for: sideways scrolling, elements wider than the screen,
// text cut off or spilling out of its box, overlapping text, tap targets under 44px, body text
// under 16px, form fields under 16px or narrower than their form, and stretched images.
// Closed accordions and <details> are opened first so their content is checked too.
// The `tap` utility's invisible ::after box counts as the tap area. Then the header menus are
// tested at each width (see checkMenus). A full-page screenshot of each page at 375px goes to
// screenshots/mobile/. Results: screenshots/mobile/report.json and summary.txt (grouped by issue).
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { extname, join, normalize, relative, resolve, sep } from "node:path";
import { chromium, type Browser, type Page } from "playwright";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "out");
const SHOTS = join(ROOT, "screenshots", "mobile");
const PORT = Number(process.env.AUDIT_PORT ?? 4300);
const WIDTHS = [320, 375, 390, 768];
const SHOT_WIDTH = 375;
const WORKERS = 6;

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".wasm": "application/wasm",
};

function serve(dir: string, port: number): Promise<Server> {
  const base = resolve(dir);
  const find = (urlPath: string): string | null => {
    const clean = normalize(decodeURIComponent(urlPath)).replace(/^[\\/]+/, "");
    const file = resolve(base, clean);
    if (file !== base && !file.startsWith(base + sep)) return null;
    for (const c of [file, `${file}.html`, join(file, "index.html")])
      if (existsSync(c) && statSync(c).isFile()) return c;
    return null;
  };
  const server = createServer(async (req, res) => {
    const path = new URL(req.url ?? "/", "http://localhost").pathname;
    const file = find(path) ?? find("404.html");
    if (!file) return void res.writeHead(404).end();
    res.writeHead(200, {
      "content-type": TYPES[extname(file).toLowerCase()] ?? "application/octet-stream",
    });
    res.end(await readFile(file));
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok(server)));
}

/** Every exported HTML page as a site path. */
function allPaths(): string[] {
  const paths: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        if (!["_next", "pagefind", "images", "files", "data"].includes(entry)) walk(full);
      } else if (entry.endsWith(".html")) {
        const rel = relative(OUT, full)
          .split(sep)
          .join("/")
          .replace(/\.html$/, "");
        if (rel.startsWith("_not-found") || rel.startsWith("google")) continue;
        paths.push(rel === "index" ? "/" : `/${rel.replace(/\/index$/, "")}`);
      }
    }
  };
  walk(OUT);
  return [...new Set(paths)].sort();
}

type Issue = { type: string; el: string; detail: string };

/** Runs in the page: returns everything that breaks the mobile rules. */
function checkPage(): Issue[] {
  const vw = document.documentElement.clientWidth;
  const issues: Issue[] = [];
  const label = (el: Element) => {
    const cls =
      typeof el.className === "string"
        ? el.className.trim().split(/\s+/).slice(0, 4).join(".")
        : "";
    const text = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
    return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${cls ? `.${cls}` : ""}${text ? ` "${text}"` : ""}`;
  };
  const visible = (el: Element) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(el);
    if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0) return false;
    if (el.closest("[aria-hidden='true'], [inert], .sr-only, dialog:not([open])")) return false;
    // Screen-reader-only (clipped to 1px).
    if (s.position === "absolute" && r.width <= 1) return false;
    return true;
  };
  /** The nearest ancestor that scrolls or clips sideways, if any. */
  const clipper = (el: Element) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if (o !== "visible") return p;
    }
    return null;
  };
  const ownText = (el: Element) =>
    [...el.childNodes]
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent ?? "")
      .join("")
      .trim();

  const docOver = document.documentElement.scrollWidth - vw;
  if (docOver > 0)
    issues.push({ type: "page-scrolls-sideways", el: "html", detail: `${docOver}px` });

  const all = [...document.body.querySelectorAll("*")].filter(
    (el) => !["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "BR"].includes(el.tagName),
  );
  const shown = all.filter(visible);
  const textBoxes: Array<{ el: Element; r: DOMRect }> = [];

  for (const el of shown) {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    const fixedOff = s.position === "fixed" && (r.left >= vw || r.right <= 0);
    if (!fixedOff && (r.right > vw + 1 || r.left < -1)) {
      const c = clipper(el);
      const cr = c?.getBoundingClientRect();
      // Fine if clipped/scrolled by an ancestor that itself fits on screen.
      if (!c || (cr && (cr.right > vw + 1 || cr.left < -1)))
        if (
          !el.parentElement ||
          !shown.includes(el.parentElement) ||
          (() => {
            const pr = el.parentElement!.getBoundingClientRect();
            return pr.right <= vw + 1 && pr.left >= -1;
          })()
        )
          issues.push({
            type: "wider-than-screen",
            el: label(el),
            detail: `left ${Math.round(r.left)} right ${Math.round(r.right)} of ${vw}`,
          });
    }

    const text = ownText(el);
    if (text) {
      // The `tap` utility's invisible ::after box counts in scrollWidth: not a spill.
      const tapBox = getComputedStyle(el, "::after").position === "absolute";
      if (
        !tapBox &&
        el.scrollWidth > el.clientWidth + 1 &&
        el.clientWidth > 0 &&
        s.display !== "inline"
      ) {
        const hidden = s.overflowX !== "visible" || s.textOverflow === "ellipsis";
        issues.push({
          type: hidden ? "text-cut-off" : "text-spills-out",
          el: label(el),
          detail: `content ${el.scrollWidth}px in ${el.clientWidth}px`,
        });
      }
      if (
        s.overflowY !== "visible" &&
        el.scrollHeight > el.clientHeight + 2 &&
        s.overflowY !== "auto" &&
        s.overflowY !== "scroll"
      )
        issues.push({
          type: "text-cut-off-vertically",
          el: label(el),
          detail: `${el.scrollHeight}px in ${el.clientHeight}px (line-clamp?)`,
        });

      const size = parseFloat(s.fontSize);
      const block = ["P", "LI", "DD", "TD", "BLOCKQUOTE"].includes(el.tagName);
      if (size < 16 && (block ? text.length > 30 : text.length > 90))
        issues.push({ type: "body-text-under-16px", el: label(el), detail: `${size}px` });
      // Squeezed: long text in a box only a few characters wide (words then break letter by
      // letter, which no spill check sees).
      if (text.length > 12 && r.width < size * 4 && s.display !== "inline")
        issues.push({
          type: "text-squeezed",
          el: label(el),
          detail: `${Math.round(r.width)}px wide`,
        });
      // Small print: at least 12px (uppercase eyebrows keep their design size).
      if (size < 12 && s.textTransform !== "uppercase")
        issues.push({ type: "small-print-under-12px", el: label(el), detail: `${size}px` });
      if (el.getClientRects().length === 1) textBoxes.push({ el, r });
    }

    if (el.tagName === "IMG") {
      const img = el as HTMLImageElement;
      if (img.complete && img.naturalWidth && s.objectFit === "fill") {
        const natural = img.naturalWidth / img.naturalHeight;
        const shownRatio = r.width / r.height;
        if (Math.abs(natural - shownRatio) / natural > 0.03)
          issues.push({
            type: "image-stretched",
            el: label(el) + ` ${img.currentSrc.split("/").pop()}`,
            detail: `natural ${natural.toFixed(2)} shown ${shownRatio.toFixed(2)}`,
          });
      }
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src"))
        issues.push({ type: "image-broken", el: label(el), detail: img.currentSrc });
    }
  }

  // Tap targets.
  const targets = shown.filter((el) =>
    el.matches(
      "a[href], button, select, textarea, summary, [role='button'], [role='tab'], input:not([type='hidden'])",
    ),
  );
  for (const el of targets) {
    let box = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    // The `tap` utility: an invisible box on ::after that widens the tap area.
    const after = getComputedStyle(el, "::after");
    if (after.content !== "none" && after.position === "absolute") {
      const w = parseFloat(after.width),
        h = parseFloat(after.height);
      if (w && h) box = new DOMRect(box.x, box.y, Math.max(box.width, w), Math.max(box.height, h));
    }
    if (el.matches("input[type='checkbox'], input[type='radio']")) {
      const lab =
        el.closest("label") ?? (el.id ? document.querySelector(`label[for='${el.id}']`) : null);
      if (lab) box = lab.getBoundingClientRect();
    }
    // WCAG inline exception: a link inside a sentence.
    if (s.display === "inline" && el.parentElement && ownText(el.parentElement).length > 0)
      continue;
    if (box.height < 44 - 0.5 || box.width < 44 - 0.5)
      issues.push({
        type: "tap-target-under-44px",
        el: label(el),
        detail: `${Math.round(box.width)}x${Math.round(box.height)}`,
      });
    if (el.matches("input:not([type='checkbox']):not([type='radio']), select, textarea")) {
      if (parseFloat(s.fontSize) < 16)
        issues.push({ type: "field-font-under-16px", el: label(el), detail: s.fontSize });
      const form = el.closest("form");
      if (form && box.width < form.getBoundingClientRect().width * 0.6 && vw < 700)
        issues.push({
          type: "field-not-full-width",
          el: label(el),
          detail: `${Math.round(box.width)} of ${Math.round(form.getBoundingClientRect().width)}`,
        });
    }
  }

  // Overlapping text: two text holders, neither inside the other, whose boxes cross.
  textBoxes.forEach((a, i) =>
    textBoxes.slice(i + 1).forEach((b) => {
      if (a.el.contains(b.el) || b.el.contains(a.el)) return;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w > 4 && h > 4)
        issues.push({
          type: "text-overlaps",
          el: `${label(a.el)} / ${label(b.el)}`,
          detail: `${Math.round(w)}x${Math.round(h)}`,
        });
    }),
  );

  return issues;
}

/** Opens closed accordions and <details> so their content is checked too. */
async function openCollapsed(page: Page) {
  const opened = await page.evaluate(() => {
    document.querySelectorAll("details:not([open])").forEach((d) => d.setAttribute("open", ""));
    // Disclosures only (accordions, "show more"): not menus, popups or the header.
    const triggers = [
      // A disclosure names its panel up front; pickers and popovers name it only once open.
      ...document.querySelectorAll<HTMLElement>("button[aria-expanded='false'][aria-controls]"),
    ].filter(
      (b) =>
        !b.closest("header, nav, [role='dialog']") &&
        !b.hasAttribute("aria-haspopup") &&
        b.getAttribute("role") !== "combobox",
    );
    triggers.slice(0, 80).forEach((b) => b.click());
    return triggers.length;
  });
  if (opened) await page.waitForTimeout(300);
  // A trigger that opened a dialog anyway: close it.
  if (await page.locator("[role='dialog']:visible").count()) await page.keyboard.press("Escape");
}

/** True if a site link resolves to an exported file (page, PDF, image). */
function linkExists(href: string): boolean {
  const url = new URL(href, `http://127.0.0.1:${PORT}`);
  if (url.host !== `127.0.0.1:${PORT}`) return true; // external: not checked here
  const clean = decodeURIComponent(url.pathname).replace(/^\/+|\/+$/g, "");
  if (!clean) return existsSync(join(OUT, "index.html"));
  return [clean, `${clean}.html`, join(clean, "index.html")].some(
    (c) => existsSync(join(OUT, c)) && statSync(join(OUT, c)).isFile(),
  );
}

/**
 * The header at every width, English and Malayalam: the hamburger opens and closes (button,
 * Escape, tap outside), every section expands, every menu link fits on screen, is at least
 * 44px tall and leads to a page that exists, a link navigates, the language switch works, and
 * (641px and up) the utility bar Contact dropdown opens with its links on screen.
 */
async function checkMenus(browser: Browser): Promise<Record<number, Issue[]>> {
  const result: Record<number, Issue[]> = {};
  for (const width of WIDTHS) {
    const issues: Issue[] = (result[width] = []);
    for (const home of ["/", "/ml"]) {
      const fail = (detail: string) => issues.push({ type: "menu", el: home, detail });
      const context = await browser.newContext({
        viewport: { width, height: 800 },
        isMobile: true,
        hasTouch: true,
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      try {
        await page.goto(`http://127.0.0.1:${PORT}${home}`, { waitUntil: "load" });
        // Header, at the top and once scrolled (compact): the wordmark must not run under
        // the Join button.
        for (const y of [0, 1500]) {
          await page.evaluate((top) => window.scrollTo(0, top), y);
          await page.waitForTimeout(400);
          const clash = await page.evaluate(() => {
            const mark = document.querySelector("header .font-wordmark");
            const join = document.querySelector('header a[href$="/get-involved/membership"]');
            if (!mark || !join) return "header wordmark or Join button not found";
            const m = mark.getBoundingClientRect(),
              j = join.getBoundingClientRect();
            return m.right > j.left + 1
              ? `wordmark ends at ${Math.round(m.right)}, Join starts at ${Math.round(j.left)}`
              : "";
          });
          if (clash) fail(`header ${y ? "scrolled" : "at top"}: ${clash}`);
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        const toggle = page.locator("[data-menu-toggle]");
        const nav = page
          .locator("header nav[aria-label]")
          .filter({ has: page.locator("a") })
          .last();
        const isOpen = async () => (await toggle.getAttribute("aria-expanded")) === "true";

        await toggle.click();
        await page.waitForTimeout(250);
        if (!(await isOpen()) || !(await nav.isVisible())) fail("hamburger does not open the menu");

        const box = await nav.boundingBox();
        if (box && (box.x < 0 || box.x + box.width > width + 1))
          fail(`menu panel is ${Math.round(box.width)}px wide at x ${Math.round(box.x)}`);

        // Every section: expand, then check each link in it.
        const triggers = nav.locator("button[aria-expanded]");
        const sections = await triggers.count();
        if (!sections) fail("menu has no expandable sections");
        for (let i = 0; i < sections; i++) {
          const trigger = triggers.nth(i);
          const name = (await trigger.textContent())?.trim() ?? `section ${i + 1}`;
          await trigger.scrollIntoViewIfNeeded();
          await trigger.click();
          await page.waitForTimeout(200);
          if ((await trigger.getAttribute("aria-expanded")) !== "true") {
            fail(`"${name}" does not expand`);
            continue;
          }
          const panelId = await trigger.getAttribute("aria-controls");
          const links = page.locator(`[id="${panelId}"] a`);
          const n = await links.count();
          if (!n) fail(`"${name}" opens with no links`);
          for (let j = 0; j < n; j++) {
            const link = links.nth(j);
            await link.scrollIntoViewIfNeeded();
            const text = (await link.textContent())?.trim() ?? "";
            const r = await link.boundingBox();
            if (!r || !(await link.isVisible())) fail(`"${name}" > "${text}" not visible`);
            else {
              if (r.x < 0 || r.x + r.width > width + 1)
                fail(`"${name}" > "${text}" runs off screen`);
              if (r.height < 43.5) fail(`"${name}" > "${text}" is ${Math.round(r.height)}px tall`);
            }
            const href = (await link.getAttribute("href")) ?? "";
            if (!href || !linkExists(href)) fail(`"${name}" > "${text}" links to missing ${href}`);
          }
        }

        // Escape closes and puts focus back on the menu button.
        await page.keyboard.press("Escape");
        await page.waitForTimeout(200);
        if (await isOpen()) fail("Escape does not close the menu");

        // The button closes it.
        await toggle.click();
        await toggle.click();
        await page.waitForTimeout(200);
        if (await isOpen()) fail("menu button does not close the menu");

        // A tap outside the header closes it.
        await toggle.click();
        await page.waitForTimeout(200);
        // A pointer press on the page body (the menu closes on pointerdown outside the header;
        // a real tap could land on a link and leave the page).
        await page.evaluate(() =>
          document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })),
        );
        await page.waitForTimeout(200);
        if (await isOpen()) fail("tap outside does not close the menu");

        // A link in the menu navigates and closes the menu.
        await toggle.click();
        await page.waitForTimeout(200);
        await triggers.first().click();
        const first = page
          .locator(`[id="${await triggers.first().getAttribute("aria-controls")}"] a`)
          .first();
        const target = (await first.getAttribute("href")) ?? "";
        await Promise.all([
          page.waitForURL((u) => u.pathname === target, { timeout: 10_000 }),
          first.click(),
        ]).catch(() => fail(`menu link to ${target} did not navigate`));

        // The utility bar language switch goes to the other language.
        await page.goto(`http://127.0.0.1:${PORT}${home}`, { waitUntil: "load" });
        const other = home === "/" ? "ml" : "en";
        await Promise.all([
          page.waitForURL(
            (u) => (other === "ml" ? u.pathname.startsWith("/ml") : !u.pathname.startsWith("/ml")),
            {
              timeout: 10_000,
            },
          ),
          page.locator(`header a[hreflang="${other}"], a[hreflang="${other}"]`).first().click(),
        ]).catch(() => fail(`language switch to ${other} did not navigate`));

        // Contact dropdown in the utility bar (641px and up).
        if (width > 640) {
          // The utility bar is the green bar above the header; its only nav is the Contact menu.
          const bar = page.locator(".bg-utility").first().locator("nav");
          await bar.locator("button").first().click();
          await page.waitForTimeout(250);
          const dropdown = bar.locator("ul ul a, [data-state='open'] a");
          const n = await dropdown.count();
          if (!n) fail("Contact dropdown does not open");
          for (let j = 0; j < n; j++) {
            const r = await dropdown.nth(j).boundingBox();
            if (r && (r.x < 0 || r.x + r.width > width + 1))
              fail("Contact dropdown runs off screen");
          }
        }
      } catch (error) {
        fail(String(error).slice(0, 200));
      } finally {
        await context.close();
      }
    }
  }
  return result;
}

async function main() {
  if (!existsSync(join(OUT, "index.html"))) throw new Error("Run pnpm build first.");
  const args = process.argv.slice(2);
  const shots = !args.includes("--no-shots");
  // Paths to check. Git Bash rewrites "/contact" to "C:/Program Files/Git/contact": undo that.
  const only = args
    .filter((a) => !a.startsWith("--"))
    .map((a) => a.replace(/^[A-Za-z]:\/Program Files\/Git(?=\/|$)/, "") || "/");
  const paths = only.length ? only : allPaths();
  mkdirSync(SHOTS, { recursive: true });
  const server = await serve(OUT, PORT);
  const browser = await chromium.launch();
  const report: Record<string, Record<number, Issue[]>> = {};
  const jobs = paths.flatMap((p) => WIDTHS.map((w) => [p, w] as const));
  let done = 0;

  const worker = async () => {
    for (;;) {
      const job = jobs.shift();
      if (!job) return;
      const [path, width] = job;
      const context = await browser.newContext({
        viewport: { width, height: 800 },
        isMobile: true,
        hasTouch: true,
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      const consoleErrors: string[] = [];
      page.on("pageerror", (e) => consoleErrors.push(String(e)));
      const t0 = Date.now();
      const lap = (step: string) => {
        if (process.env.AUDIT_DEBUG) console.log(`${path} ${width} ${step} ${Date.now() - t0}ms`);
      };
      try {
        await page.goto(`http://127.0.0.1:${PORT}${path}`, { waitUntil: "load", timeout: 60_000 });
        lap("loaded");
        await page.evaluate(() => document.fonts.ready);
        lap("fonts");
        // Load lazy images.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 700) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 30));
          }
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(300);
        if (width === SHOT_WIDTH && shots) {
          const name = path === "/" ? "home" : path.slice(1).replace(/\//g, "__");
          await page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: true });
        }
        lap("scrolled");
        await openCollapsed(page);
        lap("opened");
        const issues = await page.evaluate(checkPage);
        lap("checked");
        for (const e of consoleErrors)
          issues.push({ type: "page-error", el: "", detail: e.slice(0, 200) });
        (report[path] ??= {})[width] = issues;
      } catch (error) {
        (report[path] ??= {})[width] = [
          { type: "failed-to-load", el: "", detail: String(error).slice(0, 200) },
        ];
      } finally {
        await context.close();
      }
      if (++done % 100 === 0) console.log(`mobile-audit: ${done} checks done`);
    }
  };
  await Promise.all(Array.from({ length: WORKERS }, worker));
  if (!only.length) report["menus"] = await checkMenus(browser);
  await browser.close();
  server.close();

  writeFileSync(join(SHOTS, "report.json"), JSON.stringify(report, null, 1));

  // Summary: each distinct issue with the widths and pages it appears on.
  const groups = new Map<string, { widths: Set<number>; pages: Set<string>; detail: string }>();
  for (const [path, byWidth] of Object.entries(report))
    for (const [w, issues] of Object.entries(byWidth))
      for (const i of issues) {
        const key = `${i.type} | ${i.el}`;
        const g = groups.get(key) ?? { widths: new Set(), pages: new Set(), detail: i.detail };
        g.widths.add(Number(w));
        g.pages.add(path);
        groups.set(key, g);
      }
  const lines = [...groups.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(
      ([k, g]) =>
        `${k}\n    ${g.detail} | widths ${[...g.widths].sort().join(",")} | ${g.pages.size} pages, e.g. ${[...g.pages].slice(0, 3).join(" ")}`,
    );
  writeFileSync(join(SHOTS, "summary.txt"), lines.join("\n"));
  console.log(
    `mobile-audit: ${paths.length} pages x ${WIDTHS.length} widths, ${groups.size} distinct issues`,
  );
  console.log(`mobile-audit: see ${join(SHOTS, "summary.txt")}`);
}

await main();
