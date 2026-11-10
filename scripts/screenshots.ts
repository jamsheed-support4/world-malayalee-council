// Screenshots of the reference mockup and the new site, side by side.
//
//   pnpm build                        (the new site is read from out/)
//   pnpm screenshots                  (all pages; then open screenshots/index.html)
//   pnpm screenshots home provinces   (only pages whose name starts with one of these)
//
// Pages run in small batches with a fresh browser each; a page that fails is logged and
// skipped, and the run goes on. The index lists every page that has shots on disk.
//
// Serves reference/ and out/ on two local ports, opens each page pair in Chromium at
// 320, 768, 1024 and 1440px, and saves a full-page shot of each, plus the open menu
// (hamburger at 320 and 768, first mega-menu at 1024 and 1440). Add pages to PAGES.
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { chromium, type Browser, type Page } from "playwright";

type PagePair = {
  /** Folder name under screenshots/. */
  name: string;
  /** Path inside reference/. */
  reference: string;
  /** Path on the new site. */
  site: string;
  lang: "en" | "ml";
  /** Steps on the reference before the shots (for example, choosing a province in its picker). */
  prepareReference?: (page: Page) => Promise<void>;
  /** An extra shot with an interactive part open (the province picker): one step per side. */
  open?: {
    label: string;
    reference: (page: Page) => Promise<void>;
    site: (page: Page) => Promise<void>;
  };
};

/** A button whose accessible name starts with this text (a picker chip such as "Middle East 13"). */
const startsWith = (text: string) => new RegExp(`^${text}(\\s|$)`);

/**
 * Chooses a province in the reference's hero picker: hover the region to open it (a click
 * right after the hover would toggle it shut again), then click the province.
 */
const pickReferenceProvince = (region: string, province: string) => async (page: Page) => {
  await page
    .getByRole("button", { name: startsWith(region) })
    .first()
    .hover();
  await page.locator('[role="dialog"] button', { hasText: province }).first().click();
  await page.waitForTimeout(500);
};

/** Opens a region of the province picker by hovering its chip (reference and new site). */
const hoverRegion = (region: string) => async (page: Page) => {
  await page
    .getByRole("button", { name: startsWith(region) })
    .first()
    .hover();
  await page.waitForTimeout(400);
};

const PAGES: PagePair[] = [
  { name: "home", reference: "/WMC Landing Page.dc.html", site: "/", lang: "en" },
  { name: "home-ml", reference: "/WMC Landing Page.dc.html", site: "/ml", lang: "ml" },
  // About (the reference picks the tab from the hash)
  {
    name: "about-story",
    reference: "/WMC About.dc.html#about-story",
    site: "/about/our-story",
    lang: "en",
  },
  {
    name: "about-story-ml",
    reference: "/WMC About.dc.html#about-story",
    site: "/ml/about/our-story",
    lang: "ml",
  },
  {
    name: "about-objectives",
    reference: "/WMC About.dc.html#about-objectives",
    site: "/about/objectives-and-values",
    lang: "en",
  },
  {
    name: "about-founders",
    reference: "/WMC About.dc.html#about-founders",
    site: "/about/founders",
    lang: "en",
  },
  {
    name: "about-identity",
    reference: "/WMC About.dc.html#about-identity",
    site: "/about/who-we-are",
    lang: "en",
  },
  // Governance
  {
    name: "gov-structure",
    reference: "/WMC Governance.dc.html#gov-chart",
    site: "/governance/structure",
    lang: "en",
  },
  {
    name: "gov-leadership",
    reference: "/WMC Governance.dc.html#gov-leaders",
    site: "/governance/leadership",
    lang: "en",
  },
  {
    name: "gov-leadership-ml",
    reference: "/WMC Governance.dc.html#gov-leaders",
    site: "/ml/governance/leadership",
    lang: "ml",
  },
  {
    name: "gov-past",
    reference: "/WMC Governance.dc.html#gov-past",
    site: "/governance/past-leadership",
    lang: "en",
  },
  {
    name: "gov-dallas",
    reference: "/WMC Governance.dc.html#gov-dallas",
    site: "/governance/dallas-2026-committee",
    lang: "en",
  },
  {
    name: "gov-elections",
    reference: "/WMC Governance.dc.html#gov-elections",
    site: "/governance/elections",
    lang: "en",
  },
  {
    name: "gov-nec",
    reference: "/WMC Governance.dc.html#gov-nec",
    site: "/governance/election-commission",
    lang: "en",
  },
  {
    name: "gov-advisory",
    reference: "/WMC Governance.dc.html#gov-advisory",
    site: "/governance/advisory-board",
    lang: "en",
  },
  {
    name: "gov-bylaws-versions",
    reference: "/WMC Governance.dc.html#gov-bylaws",
    site: "/governance/by-laws-versions",
    lang: "en",
  },
  // By-Laws reader
  { name: "bylaws", reference: "/WMC By-Laws.dc.html", site: "/governance/by-laws", lang: "en" },
  {
    name: "bylaws-ml",
    reference: "/WMC By-Laws.dc.html",
    site: "/ml/governance/by-laws",
    lang: "ml",
  },
  // Global Network (the reference picks the view from the hash; its province view starts on
  // the list of provinces, so both province shots compare against that list)
  {
    name: "net-directory",
    reference: "/WMC Global Network.dc.html#net-directory",
    site: "/global-network",
    lang: "en",
  },
  {
    name: "net-region-europe",
    reference: "/WMC Global Network.dc.html#net-region",
    site: "/global-network/europe",
    lang: "en",
  },
  // All provinces: the reference opens North Texas, so click "All" to get its list view.
  {
    name: "net-provinces",
    reference: "/WMC Global Network.dc.html#net-province",
    site: "/global-network/provinces",
    lang: "en",
    prepareReference: async (page) => {
      await page
        .getByRole("button", { name: startsWith("All") })
        .first()
        .click();
      await page.mouse.move(0, 0);
      await page.waitForTimeout(500);
    },
  },
  // Province pages: the reference opens North Texas by default; others are chosen in its picker.
  {
    name: "provinces-north-texas",
    reference: "/WMC Global Network.dc.html#net-province",
    site: "/global-network/america/north-texas",
    lang: "en",
    open: {
      label: "picker open (America)",
      reference: hoverRegion("America"),
      site: hoverRegion("America"),
    },
  },
  {
    name: "provinces-abu-dhabi",
    reference: "/WMC Global Network.dc.html#net-province",
    site: "/global-network/middle-east/abu-dhabi",
    lang: "en",
    prepareReference: pickReferenceProvince("Middle East", "Abu Dhabi"),
    open: {
      label: "picker open (India)",
      reference: hoverRegion("India"),
      site: hoverRegion("India"),
    },
  },
  {
    name: "provinces-dubai",
    reference: "/WMC Global Network.dc.html#net-province",
    site: "/global-network/middle-east/dubai",
    lang: "en",
    prepareReference: pickReferenceProvince("Middle East", "Dubai"),
    open: {
      label: "picker open (Middle East)",
      reference: hoverRegion("Middle East"),
      site: hoverRegion("Middle East"),
    },
  },
  {
    name: "net-find",
    reference: "/WMC Global Network.dc.html#net-find",
    site: "/find",
    lang: "en",
  },
  // Forums
  { name: "forums", reference: "/WMC Forums.dc.html#forum-index", site: "/forums", lang: "en" },
  {
    name: "forum-women",
    reference: "/WMC Forums.dc.html#forum-women",
    site: "/forums/women",
    lang: "en",
  },
];

const WIDTHS = [320, 768, 1024, 1440];
const HEIGHT = 900;
const ROOT = resolve(import.meta.dirname, "..");
const OUT_DIR = join(ROOT, "screenshots");
const REFERENCE_PORT = Number(process.env.REFERENCE_PORT ?? 4100);
const SITE_PORT = Number(process.env.SITE_PORT ?? 4200);

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
};

/** Static file server. "/x" resolves to x, x.html or x/index.html, like Cloudflare Pages. */
function serve(dir: string, port: number): Promise<Server> {
  const base = resolve(dir);
  const find = (urlPath: string): string | null => {
    const clean = normalize(decodeURIComponent(urlPath)).replace(/^[\\/]+/, "");
    const file = resolve(base, clean);
    if (file !== base && !file.startsWith(base + sep)) return null;
    for (const candidate of [file, `${file}.html`, join(file, "index.html")]) {
      if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
    }
    return null;
  };

  const server = createServer(async (req, res) => {
    const path = new URL(req.url ?? "/", "http://localhost").pathname;
    const file = find(path) ?? find("404.html");
    if (!file) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(file.endsWith("404.html") && !path.endsWith("404.html") ? 404 : 200, {
      "content-type": TYPES[extname(file).toLowerCase()] ?? "application/octet-stream",
    });
    res.end(await readFile(file));
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok(server)));
}

/** Waits until the page has finished loading, its fonts are ready and the reference loader is gone. */
async function settle(page: Page) {
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await page
    .locator("#wmc-loader")
    .waitFor({ state: "detached", timeout: 10_000 })
    .catch(() => undefined);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

/** Opens the menu that fits the width: the hamburger up to 900px, else the first mega-menu. */
async function openMenu(page: Page, kind: "reference" | "new", width: number) {
  if (width <= 900) {
    const burger = kind === "reference" ? "[data-burger]" : "[data-menu-toggle]";
    await page.locator(burger).first().click();
  } else {
    const trigger =
      kind === "reference" ? "[data-mainnav] [data-dd] > a" : "header nav button[aria-expanded]";
    await page.locator(trigger).first().hover();
  }
  await page.waitForTimeout(400);
}

const BATCH = 3;
const TIMEOUT = 90_000;

type Kind = "reference" | "new";
type View = "full" | "menu" | "open";

const shotFile = (pair: PagePair, width: number, view: View, kind: Kind) =>
  `${pair.name}/${width}${view === "full" ? "" : `-${view}`}-${kind}.png`;
const shotPath = (pair: PagePair, width: number, view: View, kind: Kind) =>
  join(OUT_DIR, shotFile(pair, width, view, kind));

/** Shots of one page pair at every width. Throws if the page cannot be shot. */
async function shoot(browser: Browser, pair: PagePair) {
  rmSync(join(OUT_DIR, pair.name), { recursive: true, force: true });
  mkdirSync(join(OUT_DIR, pair.name), { recursive: true });
  for (const width of WIDTHS) {
    for (const kind of ["reference", "new"] as const) {
      const context = await browser.newContext({
        viewport: { width, height: HEIGHT },
        reducedMotion: "reduce",
      });
      context.setDefaultTimeout(TIMEOUT);
      // The reference keeps its language in localStorage.
      if (kind === "reference")
        await context.addInitScript((lang) => {
          try {
            localStorage.setItem("wmc.lang", lang);
          } catch {
            // Storage blocked: the reference shows English.
          }
        }, pair.lang);
      try {
        const page = await context.newPage();
        const url =
          kind === "reference"
            ? `http://127.0.0.1:${REFERENCE_PORT}${encodeURI(pair.reference)}`
            : `http://127.0.0.1:${SITE_PORT}${pair.site}`;
        const load = async () => {
          await page.goto(url, { waitUntil: "load", timeout: TIMEOUT });
          await settle(page);
          if (kind === "reference" && pair.prepareReference) {
            await pair.prepareReference(page);
            await settle(page);
          }
        };
        await load();
        await page.screenshot({ path: shotPath(pair, width, "full", kind), fullPage: true });

        if (pair.open) {
          await page.evaluate(() => window.scrollTo(0, 0));
          const step = kind === "reference" ? pair.open.reference : pair.open.site;
          await step(page).catch((error: unknown) =>
            console.warn(`screenshots: ${pair.name} ${width}px ${kind}: ${String(error)}`),
          );
          await page.screenshot({ path: shotPath(pair, width, "open", kind) });
          await load();
        }

        await page.evaluate(() => window.scrollTo(0, 0));
        await openMenu(page, kind, width).catch(() => undefined);
        await page.screenshot({ path: shotPath(pair, width, "menu", kind) });
      } finally {
        await context.close();
      }
      console.log(`screenshots: ${pair.name} ${width}px ${kind}`);
    }
  }
}

/** Index rows for every page that has shots on disk, and the pages that failed. */
function indexRows(failed: Map<string, string>): string[] {
  const rows: string[] = [];
  for (const pair of PAGES) {
    const error = failed.get(pair.name);
    if (error) rows.push(`<section><h2>${pair.name}: failed</h2><pre>${error}</pre></section>`);
    const views: Array<[View, string]> = [["full", ""]];
    if (pair.open) views.push(["open", `, ${pair.open.label}`]);
    views.push(["menu", ", menu open"]);
    for (const width of WIDTHS)
      for (const [view, label] of views) {
        const reference = shotFile(pair, width, view, "reference");
        const site = shotFile(pair, width, view, "new");
        if (existsSync(join(OUT_DIR, reference)) || existsSync(join(OUT_DIR, site)))
          rows.push(row(`${pair.name}, ${width}px${label}`, reference, site));
      }
  }
  return rows;
}

async function main() {
  if (!existsSync(join(ROOT, "out", "index.html"))) {
    console.error("screenshots: out/index.html not found. Run `pnpm build` first.");
    process.exit(1);
  }

  // Page names from the command line (or SHOTS=a,b): pages whose name starts with one of them.
  const only = [...process.argv.slice(2), ...(process.env.SHOTS?.split(",") ?? [])].filter(Boolean);
  const pairs = only.length ? PAGES.filter((p) => only.some((o) => p.name.startsWith(o))) : PAGES;
  if (!pairs.length) {
    console.error(`screenshots: no page matches ${only.join(", ")}`);
    process.exit(1);
  }
  // A full run starts clean; a partial run keeps the other pages' shots.
  if (!only.length) rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });

  const servers = await Promise.all([
    serve(join(ROOT, "reference"), REFERENCE_PORT),
    serve(join(ROOT, "out"), SITE_PORT),
  ]);
  const failed = new Map<string, string>();
  try {
    // Small batches, each with a fresh browser, so one long run doesn't build up memory.
    for (let i = 0; i < pairs.length; i += BATCH) {
      const browser = await chromium.launch();
      try {
        for (const pair of pairs.slice(i, i + BATCH)) {
          try {
            await shoot(browser, pair);
          } catch (error) {
            failed.set(pair.name, String(error));
            console.error(`screenshots: ${pair.name} failed, continuing: ${String(error)}`);
          }
        }
      } finally {
        await browser.close();
      }
    }
  } finally {
    for (const s of servers) s.close();
  }

  writeFileSync(join(OUT_DIR, "index.html"), page(indexRows(failed)));
  console.log(`screenshots: done. Open ${join(OUT_DIR, "index.html")}`);
  if (failed.size) {
    console.error(`screenshots: ${failed.size} page(s) failed: ${[...failed.keys()].join(", ")}`);
    process.exitCode = 1;
  }
}

const row = (title: string, reference?: string, site?: string) => `
<section>
  <h2>${title}</h2>
  <div class="pair">
    <figure><figcaption>Reference</figcaption><a href="${reference}"><img src="${reference}" alt="Reference, ${title}" loading="lazy"></a></figure>
    <figure><figcaption>New site</figcaption><a href="${site}"><img src="${site}" alt="New site, ${title}" loading="lazy"></a></figure>
  </div>
</section>`;

const page = (rows: string[]) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>WMC screenshot comparison</title>
<style>
  body { margin: 0; padding: 24px; font: 15px/1.5 system-ui, sans-serif; background: #fbf9f3; color: #1f2a2a; }
  h1 { margin: 0 0 8px; font-size: 22px; }
  section { margin: 0 0 40px; }
  h2 { margin: 0 0 10px; font-size: 16px; }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
  figure { margin: 0; background: #fff; border: 1px solid #eadfbc; padding: 8px; }
  figcaption { font-weight: 600; margin-bottom: 6px; }
  img { display: block; max-width: 100%; height: auto; }
</style>
</head>
<body>
<h1>Reference vs new site</h1>
<p>Generated ${new Date().toISOString()}. Click an image to open it at full size.</p>
${rows.join("\n")}
</body>
</html>
`;

await main();
