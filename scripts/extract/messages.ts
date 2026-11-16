// Batch 3: the reference's Malayalam UI strings → src/messages/en.json and ml.json, keyed by
// message id (next-intl / ICU format). Runs after all content is extracted, so strings whose
// Malayalam is already stored with the content (src/content) can be left out.
//
// Sources, in order:
//   1. Home page tables with their own ids: `EN`/`ML` (t.*) and `L_EN`/`L_ML` (L.*).
//   2. Get Involved `EN`/`ML` (ids kept; small functions become ICU messages with arguments).
//   3. assets/wmc-ml-nav.js, the home page `DICT_ML` and assets/wmc-ml-dict.js, keyed by
//      English sentence: each gets a namespace (the page that shows it) and a readable id.
//   4. assets/wmc-ml.js rules (source labels, months, counts) as ICU messages in `Common`.
import { findBannedText } from "../../src/lib/schemas/index.ts";
import { contentTexts, note } from "./clean.ts";
import {
  evaluate,
  literalAfter,
  pageLiteral,
  pageScript,
  readReference,
  runAssets,
} from "./sources.ts";

const LP = "WMC Landing Page.dc.html";
const GI = "WMC Get Involved.dc.html";

/** Public pages and the namespace for strings only they show. */
const PAGES: ReadonlyArray<readonly [string, string]> = [
  [LP, "Home"],
  ["WMC About.dc.html", "About"],
  ["WMC Governance.dc.html", "Governance"],
  ["WMC Global Network.dc.html", "GlobalNetwork"],
  ["WMC Forums.dc.html", "Forums"],
  ["WMC Impact.dc.html", "Impact"],
  ["WMC Events.dc.html", "Events"],
  ["WMC News.dc.html", "News"],
  ["WMC History.dc.html", "History"],
  ["WMC Resources.dc.html", "Resources"],
  ["WMC Contact.dc.html", "Contact"],
  [GI, "GetInvolved"],
  ["WMC Legal.dc.html", "Legal"],
  ["WMC By-Laws.dc.html", "ByLaws"],
];
/** Staff prototypes: never ported (CLAUDE.md). Strings shown only there are left out. */
const STAFF = [
  "WMC Enquiry Desk.dc.html",
  "WMC Content Studio.dc.html",
  "WMC Launch Readiness.dc.html",
];

/** Namespaces this script writes. Anything else in the message files is hand-written and kept. */
export const GENERATED_NAMESPACES = [
  "Common",
  "Nav",
  ...new Set(PAGES.map(([, ns]) => ns)),
] as const;

/** Inventory §4.6: em-dashes in the Malayalam UI strings, with the punctuation that replaces them. */
const UI_DASH_FIXES: ReadonlyArray<readonly [string, string]> = [
  ["യുവനേതാക്കൾ — ", "യുവനേതാക്കൾ, "],
  ["സ്കോളർഷിപ്പ് — ", "സ്കോളർഷിപ്പ്, "],
  ["ശസ്ത്രക്രിയ — ", "ശസ്ത്രക്രിയ, "],
  ["സേവനം വരെ — ", "സേവനം വരെ: "],
  ["യുവനേതൃത്വം വരെ — ", "യുവനേതൃത്വം വരെ: "],
  ["നയിക്കുന്നു — ", "നയിക്കുന്നു, "],
  ["തിരഞ്ഞെടുക്കുക — ", "തിരഞ്ഞെടുക്കുക, "],
];

const UNKNOWN_EN = /need data from wmc|verification in progress/gi;
const UNKNOWN_ML = /സ്ഥിരീകരണം നടക്കുന്നു|WMC-യിൽ നിന്ന് വിവരം ആവശ്യമാണ്/g;

type Tree = { [key: string]: string | Tree };
type Pair = { en: string; ml: string };

export type MessagesReport = {
  written: number;
  bySource: Array<{ source: string; total: number; written: number }>;
  inContent: string[];
  duplicates: number;
  dropped: Array<{ where: string; text: string; why: string }>;
};

const norm = (s: string) => s.replace(/\s+/g, " ").trim();

/** Readable id from English text: the first words in camelCase. */
function idFor(en: string): string {
  const words = en
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .slice(0, 5);
  if (!words.length) return "text";
  const id = words
    .map((w, i) => (i === 0 ? w.toLowerCase() : w[0]!.toUpperCase() + w.slice(1).toLowerCase()))
    .join("")
    .slice(0, 40);
  return /^\d/.test(id) ? `n${id}` : id;
}

/** ICU: an apostrophe right before a brace, hash or tag would start a quoted section. */
const icu = (s: string) => s.replace(/'(?=[{}#<|])/g, "''");

export function buildMessages(): { en: Tree; ml: Tree; report: MessagesReport } {
  const en: Tree = {};
  const ml: Tree = {};
  const report: MessagesReport = {
    written: 0,
    bySource: [],
    inContent: [],
    duplicates: 0,
    dropped: [],
  };
  const emitted = new Set<string>();

  const drop = (where: string, text: string, why: string) => {
    report.dropped.push({ where, text, why });
    note(`message not used: ${why}`, where, text, "");
  };

  /** Cleans one pair; returns null (and logs why) when it isn't used. */
  function clean(where: string, pair: Pair): Pair | null {
    let e = norm(pair.en);
    let m = norm(pair.ml);
    for (const [from, to] of UI_DASH_FIXES) m = m.split(from).join(to);
    if (m !== norm(pair.ml)) note("replace em-dash", `${where} (ml)`, norm(pair.ml), m);
    if (e.includes("—") || m.includes("—"))
      throw new Error(`Em-dash without a listed replacement at ${where}`);
    const e2 = e.replace(UNKNOWN_EN, "{needData}");
    const m2 = m.replace(UNKNOWN_ML, "{needData}");
    if (e2 !== e) note("unknown value in text → {needData}", where, e, e2);
    if (m2 !== m) note("unknown value in text → {needData}", `${where} (ml)`, m, m2);
    [e, m] = [e2, m2];
    // The Kerala units figure is computed from the unit records (decided 10 November 2026):
    // the page passes it as {unitsInKerala}.
    const e3 = e.replace(/\b15\+ units\b/, "{unitsInKerala} units");
    const m3 = m.replace("15+ യൂണിറ്റുകൾ", "{unitsInKerala} യൂണിറ്റുകൾ");
    if (e3 !== e) note("figure computed from the unit records", where, e, e3);
    if (m3 !== m) note("figure computed from the unit records", `${where} (ml)`, m, m3);
    [e, m] = [e3, m3];
    // The provinces figure on the home map legend comes from stats.json (Brampton was added in
    // November 2026, scripts/extract/supplied-leadership.ts): the page passes it as {provinces}.
    const e4 = e.replace(
      /^Province in the official WMC list \(46\)$/,
      "Province in the official WMC list ({provinces})",
    );
    const m4 = m.replace(/^(WMC ഔദ്യോഗിക പട്ടികയിലെ പ്രവിശ്യ) \(46\)$/, "$1 ({provinces})");
    if (e4 !== e) note("figure read from stats.json", where, e, e4);
    if (m4 !== m) note("figure read from stats.json", `${where} (ml)`, m, m4);
    [e, m] = [e4, m4];
    if (/^\{needData\}$/.test(e) || /^\{needData\}$/.test(m)) {
      drop(where, pair.en, "the whole value is unknown (the page renders <NeedData />)");
      return null;
    }
    if (/\bp\.?\s?\d+\b|Souvenir p/.test(e) && /\bp\d|Souvenir|PDF/.test(e)) {
      drop(where, pair.en, "Souvenir page citation");
      return null;
    }
    const banned = findBannedText(e) ?? findBannedText(m);
    if (banned) {
      drop(where, pair.en, `placeholder, demo text or designer note (${banned})`);
      return null;
    }
    return { en: icu(e), ml: icu(m) };
  }

  function put(ns: string, path: string[], value: Pair): void {
    const set = (tree: Tree, v: string) => {
      let node = (tree[ns] ??= {}) as Tree;
      for (const p of path.slice(0, -1)) node = (node[p] ??= {}) as Tree;
      const last = path[path.length - 1]!;
      if (last in node) throw new Error(`Duplicate message ${ns}.${path.join(".")}`);
      node[last] = v;
    };
    set(en, value.en);
    set(ml, value.ml);
    emitted.add(norm(value.en));
    report.written++;
  }

  const usedIds = new Map<string, Set<string>>();
  /** A readable id not yet used in the namespace (first words; a number added if taken). */
  function uniqueId(ns: string, base: string): string {
    const ids = usedIds.get(ns) ?? new Set(Object.keys((en[ns] as Tree | undefined) ?? {}));
    usedIds.set(ns, ids);
    let id = base;
    for (let n = 2; ids.has(id) || (en[ns] as Tree | undefined)?.[id] !== undefined; n++)
      id = `${base}${n}`;
    ids.add(id);
    return id;
  }

  // ------------------------------------------------ 1–2. Tables with their own ids

  /** Flattens a table value into messages: strings, arrays (numbered), objects, functions. */
  function addTable(
    ns: string,
    source: string,
    enT: Record<string, unknown>,
    mlT: Record<string, unknown>,
    skipContent: boolean,
  ) {
    let total = 0;
    let written = 0;
    const walk = (path: string[], e: unknown, m: unknown) => {
      const where = `${source} ${path.join(".")}`;
      if (typeof e === "string") {
        total++;
        if (typeof m !== "string") throw new Error(`${where}: no Malayalam`);
        if (skipContent && contentTexts.has(norm(e))) {
          report.inContent.push(norm(e));
          return;
        }
        const c = clean(where, { en: e, ml: m });
        if (c) {
          // The home page's numbered ids (k0 … k286) say nothing; give those a readable id.
          const last = path.at(-1)!;
          const id = /^k\d+$/.test(last) ? uniqueId(ns, idFor(norm(e))) : last;
          put(ns, [...path.slice(0, -1), id], c);
          written++;
        }
      } else if (Array.isArray(e)) {
        e.forEach((x, i) =>
          walk([...path.slice(0, -1), `${path.at(-1)}${i + 1}`], x, (m as unknown[])[i]),
        );
      } else if (typeof e === "function") {
        for (const [suffix, args] of functionCalls(e as (...a: unknown[]) => unknown)) {
          const r = (e as (...a: unknown[]) => unknown)(...args);
          const rm = (m as (...a: unknown[]) => unknown)(...args);
          const parts = Array.isArray(r) ? r : [r];
          const partsMl = Array.isArray(rm) ? rm : [rm];
          const names = parts.length === 2 ? ["Title", "Text"] : parts.map((_, i) => String(i + 1));
          parts.forEach((x, i) =>
            walk([...path.slice(0, -1), `${path.at(-1)}${names[i]}${suffix}`], x, partsMl[i]),
          );
        }
      } else if (e && typeof e === "object") {
        for (const [k, v] of Object.entries(e))
          walk([...path, k], v, (m as Record<string, unknown>)[k]);
      }
    };
    for (const [k, v] of Object.entries(enT)) {
      if (k === "code") continue;
      walk([k], v, mlT[k]);
    }
    report.bySource.push({ source, total, written });
  }

  const lpScript = pageScript(LP);
  const T_EN = pageLiteral<Record<string, unknown>>(LP, "const EN =");
  addTable(
    "Home",
    "home t",
    T_EN,
    evaluate(literalAfter(lpScript, "const ML ="), { EN: T_EN }),
    false,
  );
  addTable(
    "Home",
    "home L",
    pageLiteral<Record<string, string>>(LP, "const L_EN ="),
    pageLiteral<Record<string, string>>(LP, "const L_ML ="),
    true,
  );
  const G_EN = pageLiteral<Record<string, unknown>>(GI, "const EN =");
  addTable(
    "GetInvolved",
    "get involved",
    G_EN,
    evaluate(literalAfter(pageScript(GI), "const ML ="), { EN: G_EN }),
    false,
  );
  note("message not used: not rendered", "home GLANCE_EN / GLANCE_ML", "at-a-glance list", "");
  note(
    "message not used: not rendered",
    "global network ML",
    "Malayalam page titles for the prototype's search index (search uses Pagefind)",
    "",
  );

  // ------------------------------------------------ 3. Tables keyed by English sentence

  const haystacks = new Map<string, string>();
  const textOf = (file: string) => {
    if (!haystacks.has(file))
      haystacks.set(file, readReference(file).replace(/\\'/g, "'").replace(/\s+/g, " "));
    return haystacks.get(file)!;
  };
  const shownOn = (text: string, files: readonly string[]) =>
    files.filter((f) => textOf(f).includes(text));
  function addKeyed(source: string, entries: Record<string, string>, fixedNs?: string) {
    let total = 0;
    let written = 0;
    for (const [rawEn, rawMl] of Object.entries(entries)) {
      total++;
      const e = norm(rawEn);
      const where = `${source} "${e.slice(0, 60)}"`;
      if (contentTexts.has(e)) {
        report.inContent.push(e);
        continue;
      }
      if (emitted.has(e)) {
        report.duplicates++;
        continue;
      }
      let ns = fixedNs;
      if (!ns) {
        const pages = shownOn(
          e,
          PAGES.map(([f]) => f),
        );
        if (!pages.length && shownOn(e, STAFF).length) {
          drop(where, e, "shown only in the staff tools");
          continue;
        }
        ns = pages.length === 1 ? PAGES.find(([f]) => f === pages[0])![1] : "Common";
      }
      const c = clean(where, { en: e, ml: rawMl });
      if (!c) continue;
      if (emitted.has(norm(c.en))) {
        report.duplicates++;
        continue;
      }
      put(ns, [uniqueId(ns, idFor(e))], c);
      written++;
    }
    report.bySource.push({ source, total, written });
  }

  const one = (file: string) => {
    const parts = runAssets([file]).WMC_ML_PENDING as Array<Record<string, string>>;
    return Object.assign({}, ...parts) as Record<string, string>;
  };
  addKeyed("wmc-ml-nav.js", one("assets/wmc-ml-nav.js"), "Nav");
  addKeyed("home DICT_ML", pageLiteral<Record<string, string>>(LP, "const DICT_ML ="));
  addKeyed("wmc-ml-dict.js", one("assets/wmc-ml-dict.js"));

  // ------------------------------------------------ 4. wmc-ml.js rules as ICU messages

  // The label <NeedData /> renders (CLAUDE.md: exactly "Need data from WMC"), with the
  // reference dictionary's Malayalam. The only message allowed to contain it.
  const dict = one("assets/wmc-ml-dict.js");
  const needDataMl = dict["Need data from WMC"];
  if (!needDataMl) throw new Error("No Malayalam for Need data from WMC");
  const rules: Array<[string[], Pair]> = [
    [["needData"], { en: "Need data from WMC", ml: needDataMl }],
    [["sourceLabel"], { en: "Source: {source}", ml: "ഉറവിടം: {source}" }],
    [["sourceList"], { en: "Source, {source}", ml: "ഉറവിടം, {source}" }],
    [["countOf"], { en: "{shown} of {total} projects", ml: "{total}-ൽ {shown} പദ്ധതികൾ" }],
    [["countOfItems"], { en: "{shown} of {total} items", ml: "{total}-ൽ {shown} ഇനങ്ങൾ" }],
  ];
  const nouns: Array<[string, string, string, string, string]> = [
    ["provinces", "province", "provinces", "പ്രവിശ്യ", "പ്രവിശ്യകൾ"],
    ["projects", "project", "projects", "പദ്ധതി", "പദ്ധതികൾ"],
    ["people", "person", "people", "പേർ", "പേർ"],
    ["items", "item", "items", "ഇനം", "ഇനങ്ങൾ"],
    ["questions", "question", "questions", "ചോദ്യം", "ചോദ്യങ്ങൾ"],
    ["photos", "photo", "photos", "ചിത്രം", "ചിത്രങ്ങൾ"],
  ];
  for (const [key, one1, many, mlOne, mlMany] of nouns)
    rules.push([
      ["count", key],
      {
        en: `{count, plural, one {# ${one1}} other {# ${many}}}`,
        ml: `{count, plural, one {# ${mlOne}} other {# ${mlMany}}}`,
      },
    ]);
  const MON = evaluate<Record<string, string>>(
    literalAfter(readReference("assets/wmc-ml.js"), "var MON ="),
  );
  for (const [month, mlMonth] of Object.entries(MON))
    rules.push([["months", month.toLowerCase()], { en: month, ml: mlMonth }]);
  for (const [path, pair] of rules) put("Common", path, pair);
  report.bySource.push({ source: "wmc-ml.js rules", total: rules.length, written: rules.length });
  note(
    "message not used: Souvenir page citation",
    "wmc-ml.js",
    "Souvenir page-number rules (“Souvenir 2026 p…”)",
    "",
  );

  report.inContent = [...new Set(report.inContent)];
  return { en, ml, report };
}

/** Argument sets for a table function: placeholders, plus a variant for an empty optional text. */
function functionCalls(fn: (...a: unknown[]) => unknown): Array<[string, unknown[]]> {
  const param = fn.toString().match(/^\(?\s*(\w+)\s*\)?\s*=>/)?.[1];
  const NAMES: Record<string, string> = { c: "country", r: "region" };
  if (param === "p") {
    const proxy = new Proxy({}, { get: (_, k) => `{${String(k)}}` });
    return [["", [proxy]]];
  }
  const name = param ? NAMES[param] : undefined;
  if (!name) throw new Error(`Message function not understood: ${fn.toString().slice(0, 80)}`);
  const withArg: [string, unknown[]] = ["", [`{${name}}`]];
  const without = fn("");
  const withValue = fn(`{${name}}`);
  // Only add the empty variant when the text differs beyond the argument itself.
  const differs = JSON.stringify(without) !== JSON.stringify(withValue).split(`{${name}}`).join("");
  return differs ? [withArg, [`No${name[0]!.toUpperCase()}${name.slice(1)}`, [""]]] : [withArg];
}
