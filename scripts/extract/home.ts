// Home-page-only data from WMC Landing Page.dc.html → src/content/home.json:
// the world map (headquarters, region markers, country dots), the flagship project
// and the projects listed beside it. Everything else on the home page comes from the
// other content files or the message files.
import type { HomeContent, Project } from "../../src/lib/schemas/index.ts";
import { note } from "./clean.ts";
import { pageLiteral, readReference } from "./sources.ts";

const LP = "WMC Landing Page.dc.html";

/** Region marker labels on the map → region slug. */
const MARKER_REGION: Record<string, string> = {
  k101: "europe",
  k102: "middle-east",
  k103: "africa",
  k105: "far-east-australia",
  k107: "india",
};

/** Everything but `legacy`, which comes from WMC's supplied data (scripts/extract/supplied-legacy.ts). */
export function extractHome(projects: Project[]): Omit<HomeContent, "legacy"> {
  const html = readReference(LP);
  const L_EN = pageLiteral<Record<string, string>>(LP, "const L_EN =");
  const L_ML = pageLiteral<Record<string, string>>(LP, "const L_ML =");
  const en = (key: string) => {
    const v = L_EN[key];
    if (!v) throw new Error(`Home: no English text for L.${key}`);
    return v;
  };
  // Labels stay in the message files too, so they are not marked as content text.
  const label = (key: string) => {
    const ml = L_ML[key];
    return ml ? { en: en(key), ml } : { en: en(key) };
  };
  /** Capture group i of a match (the patterns below always capture it). */
  const g = (m: RegExpExecArray | RegExpMatchArray, i: number) => m[i] ?? "";
  const num = (s: string) => Number.parseFloat(s);

  // Country dots: the aria-hidden block of 7px gold dots.
  const countries: HomeContent["map"]["countries"] = [];
  const dot =
    /<span data-cdot="" title="[^"]*" style="position:absolute;left:([\d.]+)%;top:([\d.]+)%;[^"]*width:7px;height:7px">[\s\S]*?\{\{ L\.(k\d+) \}\}/g;
  for (const m of html.matchAll(dot))
    countries.push({ point: { x: num(g(m, 1)), y: num(g(m, 2)) }, label: label(g(m, 3)) });

  // The reference's pink hub sits on New Jersey, where WMC was founded. Project decision
  // (9 November 2026): the Headquarters marker goes on the current head office, Carrollton,
  // Texas (knowledge base: "Founded in New Jersey; head office now Carrollton"), just north of
  // the Dallas province pin; New Jersey stays as a smaller "Founded 1995" point.
  const CARROLLTON = { x: 24.8, y: 35.9 };
  const hq =
    /left:([\d.]+)%;top:([\d.]+)%;transform:translate\(-50%,-50%\);z-index:3">\s*<span[^>]*hubPulse/.exec(
      html,
    );
  if (!hq) throw new Error("Home map: headquarters marker not found");

  // Region markers: the kasavu pins with a label.
  const regionMarkers: HomeContent["map"]["regionMarkers"] = [];
  const marker =
    /left:([\d.]+)%;top:([\d.]+)%;transform:translate\(-50%,-50%\);z-index:3">\s*<img src="assets\/wmc-marker-kasavu-pin\.svg"[\s\S]*?\{\{ L\.(k\d+) \}\}/g;
  for (const m of html.matchAll(marker)) {
    const key = g(m, 3);
    const regionSlug = MARKER_REGION[key];
    if (!regionSlug) throw new Error(`Home map: unknown region marker ${key}`);
    regionMarkers.push({
      regionSlug,
      point: { x: num(g(m, 1)), y: num(g(m, 2)) },
      label: label(key),
    });
  }

  // Flagship: the Mangalyam figure.
  const fig = /<img src="(assets\/opt\/project-mangalyam\.png)"[^>]*alt="([^"]+)"/.exec(html);
  if (!fig) throw new Error("Home projects: flagship image not found");
  const flagshipName = en("k134");
  const flagship = projects.find((p) => p.name.en === flagshipName);
  if (!flagship) throw new Error(`Home projects: flagship "${flagshipName}" not in projects`);

  // Projects listed beside the flagship, matched by name. Their notes carried
  // PDF page citations; the page builds the note from the project's own data.
  const listed = pageLiteral<Array<{ name: string; note: string }>>(LP, "const PROJECTS =");
  const projectIds = listed.map(({ name, note: n }) => {
    const p = projects.find((x) => x.name.en === name);
    if (!p) throw new Error(`Home projects: "${name}" not in projects`);
    note("citation removed", `home PROJECTS ${p.id}`, n, n.replace(/ · PDF p\..*$/, ""));
    return p.id;
  });

  // Hero banner <picture>.
  const heroMobile = /<source media="\(max-width:820px\)" srcset="(assets\/[^"]+)"/.exec(html);
  const heroImg = /<img src="(assets\/hero-[^"]+)" fetchpriority="high"[^>]*alt="([^"]+)"/.exec(
    html,
  );
  if (!heroMobile || !heroImg) throw new Error("Home hero: picture not found");

  note(
    "project decision",
    "home map headquarters",
    `Headquarters at New Jersey (${g(hq, 1)}%, ${g(hq, 2)}%)`,
    `Headquarters at Carrollton, Texas (${CARROLLTON.x}%, ${CARROLLTON.y}%); New Jersey shown as "Founded 1995"`,
  );

  return {
    hero: {
      image: { src: g(heroImg, 1), alt: { en: g(heroImg, 2) } },
      mobile: g(heroMobile, 1),
    },
    map: {
      image: "assets/opt/world-map-gold.webp",
      hq: CARROLLTON,
      founded: { x: num(g(hq, 1)), y: num(g(hq, 2)) },
      regionMarkers,
      countries,
    },
    flagship: { projectId: flagship.id, image: { src: g(fig, 1), alt: { en: g(fig, 2) } } },
    projectIds,
  };
}
