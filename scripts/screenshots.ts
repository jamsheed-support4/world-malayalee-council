// Screenshots of the reference mockup and the new site, side by side.
//
//   pnpm build          (the new site is read from out/)
//   pnpm screenshots    (writes screenshots/, then open screenshots/index.html)
//
// Serves reference/ and out/ on two local ports, opens each page pair in Chromium at
// 320, 768, 1024 and 1440px, and saves a full-page shot of each, plus the open menu
// (hamburger at 320 and 768, first mega-menu at 1024 and 1440). Add pages to PAGES.
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { chromium, type Page } from "playwright";

type PagePair = {
  /** Folder name under screenshots/. */
  name: string;
  /** Path inside reference/. */
  reference: string;
  /** Path on the new site. */
  site: string;
  lang: "en" | "ml";
};

const PAGES: PagePair[] = [
  { name: "home", reference: "/WMC Landing Page.dc.html", site: "/", lang: "en" },
  { name: "home-ml", reference: "/WMC Landing Page.dc.html", site: "/ml", lang: "ml" },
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

async function main() {
  if (!existsSync(join(ROOT, "out", "index.html"))) {
    console.error("screenshots: out/index.html not found. Run `pnpm build` first.");
    process.exit(1);
  }

  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });

  const servers = await Promise.all([
    serve(join(ROOT, "reference"), REFERENCE_PORT),
    serve(join(ROOT, "out"), SITE_PORT),
  ]);
  const browser = await chromium.launch();
  const rows: string[] = [];

  try {
    for (const pair of PAGES) {
      mkdirSync(join(OUT_DIR, pair.name), { recursive: true });
      for (const width of WIDTHS) {
        const shots: Record<string, string> = {};
        for (const kind of ["reference", "new"] as const) {
          const context = await browser.newContext({
            viewport: { width, height: HEIGHT },
            reducedMotion: "reduce",
          });
          // The reference keeps its language in localStorage.
          if (kind === "reference")
            await context.addInitScript((lang) => {
              try {
                localStorage.setItem("wmc.lang", lang);
              } catch {
                // Storage blocked: the reference shows English.
              }
            }, pair.lang);

          const page = await context.newPage();
          const url =
            kind === "reference"
              ? `http://127.0.0.1:${REFERENCE_PORT}${encodeURI(pair.reference)}`
              : `http://127.0.0.1:${SITE_PORT}${pair.site}`;
          await page.goto(url, { waitUntil: "load" });
          await settle(page);

          const full = `${pair.name}/${width}-${kind}.png`;
          await page.screenshot({ path: join(OUT_DIR, full), fullPage: true });
          shots[`full-${kind}`] = full;

          await page.evaluate(() => window.scrollTo(0, 0));
          await openMenu(page, kind, width).catch(() => undefined);
          const menu = `${pair.name}/${width}-menu-${kind}.png`;
          await page.screenshot({ path: join(OUT_DIR, menu) });
          shots[`menu-${kind}`] = menu;

          await context.close();
          console.log(`screenshots: ${pair.name} ${width}px ${kind}`);
        }
        rows.push(row(`${pair.name}, ${width}px`, shots["full-reference"], shots["full-new"]));
        rows.push(
          row(`${pair.name}, ${width}px, menu open`, shots["menu-reference"], shots["menu-new"]),
        );
      }
    }
  } finally {
    await browser.close();
    for (const s of servers) s.close();
  }

  writeFileSync(join(OUT_DIR, "index.html"), page(rows));
  console.log(`screenshots: done. Open ${join(OUT_DIR, "index.html")}`);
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
