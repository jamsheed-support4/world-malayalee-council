// Batch 3: photo gallery, videos, publications, articles, anniversary archives, FAQ, By-Laws
// and form reference data. Called from scripts/extract-content.ts after batch 2.
// The only changes are those in docs/content-inventory.md §4; each one is logged.
import type {
  Album,
  AnniversaryYear,
  Article,
  ByLaws,
  FaqGroup,
  FormReference,
  Legal,
  LegalDocKey,
  LocalizedText,
  Photo,
  Publications,
  Resources,
  SystemPageKey,
  Video,
} from "../../src/lib/schemas/index.ts";
import { type LegacyData, resolveLegacyHash } from "../../src/lib/legacy-hash-map.ts";
import {
  cleanAuthored,
  cleanText,
  dictionaryLookup,
  isUnknown,
  knownOrNull,
  markContentText,
  note,
  slugify,
} from "./clean.ts";
import { assetExists, lt } from "./records.ts";
import { SUPPLIED_ALBUMS, SUPPLIED_PHOTOS } from "./supplied-gallery.ts";
import {
  evaluate,
  literalAfter,
  pageLiteral,
  pageScript,
  readReference,
  runAssets,
} from "./sources.ts";

type LT = LocalizedText;

const RESOURCES = "WMC Resources.dc.html";
const HISTORY = "WMC History.dc.html";
const CONTACT = "WMC Contact.dc.html";
const INVOLVED = "WMC Get Involved.dc.html";
const LEGAL = "WMC Legal.dc.html";

/**
 * Track my enquiry is hidden in Phase 1 (follow-up 11), so the FAQ answer that sends
 * people there tells them to contact the helpdesk with their reference instead.
 */
const FAQ_REWORDED: Record<string, string> = {
  "Offices aim to reply within 5 working days. You can track progress with your reference number.":
    "Offices aim to reply within 5 working days. If you need to follow up, contact the helpdesk with your reference number.",
};

/** The Malayalam the reference dictionary shows for "Need data from WMC" inside a sentence. */
const ML_NEED_DATA = /WMC-യിൽ നിന്ന് വിവരം ആവശ്യമാണ്/g;

/**
 * Like `lt`, for text with "need data from WMC" inside: the English becomes a {needData}
 * token, and the Malayalam keeps the same token in place of its own phrase.
 */
function ltNeed(en: string, where: string): LT {
  const out = lt(en, where);
  if (out.ml || !/need data from wmc/i.test(en)) return out;
  const ml = dictionaryLookup(en);
  if (!ml || !ml.match(ML_NEED_DATA)) return out;
  const token = ml.replace(ML_NEED_DATA, "{needData}");
  note("unknown value in text → {needData}", `${where} (ml)`, ml, token);
  markContentText(en);
  return { en: out.en, ml: cleanText(token, `${where} (ml)`) };
}

/** Authors' and legal text: em-dashes only; Malayalam from the dictionary when it has one. */
function authored(en: string, where: string): { en: string; ml?: string } {
  const text = cleanAuthored(en, where);
  const ml = dictionaryLookup(en);
  if (!ml) return { en: text };
  markContentText(en);
  return { en: text, ml: cleanAuthored(ml, `${where} (ml)`) };
}

/** Text content of an HTML fragment, as displayed. */
function htmlText(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function between(source: string, start: string, end: string, where: string): string {
  const a = source.indexOf(start);
  const b = source.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw new Error(`${where}: markers not found (${start} … ${end})`);
  return source.slice(a + start.length, b);
}

function all(source: string, pattern: RegExp): string[] {
  return [...source.matchAll(pattern)].map((m) => htmlText(m[1]!));
}

// ---------------------------------------------------------------- Gallery

type RawPhoto = [string, string, string];
type RawAlbum = {
  id: string;
  event: string;
  region: string;
  year: string;
  place?: string;
  sub?: string;
  group?: "region" | "prov" | "forum";
  list?: RawPhoto[];
  real?: boolean;
};

function extractGallery(): { albums: Album[]; referencePhotos: number } {
  const script = pageScript(RESOURCES);
  const GX = evaluate<Record<string, RawPhoto[]>>(literalAfter(script, "const GX ="));
  const JPH = evaluate<string[]>(literalAfter(script, "const JPH ="));
  const TVM24 = evaluate<Array<[string, string, string]>>(literalAfter(script, "const TVM24 ="));
  // Same as the reference's TVMX. The third column is a Souvenir page number, not displayed.
  const TVMX: RawPhoto[] = TVM24.map(([f, c, pg]) => {
    note("remove Souvenir page citation", `gallery tvm2024 ${f}`, `page ${pg}`, "");
    return [`assets/gallery/2024/${f}.jpg`, c, "WMC · Credit only"];
  });
  const ALBUMS = evaluate<RawAlbum[]>(literalAfter(script, "const ALBUMS ="), { GX, TVMX });
  const referencePhotos = ALBUMS.reduce((n, a) => n + (a.list ? a.list.length : JPH.length), 0);
  for (const s of SUPPLIED_ALBUMS) {
    const at = ALBUMS.findIndex((a) => a.id === s.after);
    if (at < 0) throw new Error(`supplied album ${s.album.id}: no album ${s.after}`);
    ALBUMS.splice(at + 1, 0, s.album);
    note("supplied: album added", `gallery ${s.album.id}`, "", s.album.event);
  }
  for (const s of SUPPLIED_PHOTOS) {
    const album = ALBUMS.find((a) => a.id === s.albumId);
    if (!album?.list) throw new Error(`supplied photo ${s.photo[0]}: no album ${s.albumId}`);
    album.list = [...album.list, s.photo];
    note("supplied: photo added", `gallery ${s.albumId}`, "", s.photo[0]);
  }

  const albums = ALBUMS.map((a): Album => {
    const where = `gallery ${a.id}`;
    const photos: Photo[] = a.list
      ? a.list.map(([src, caption, credit], i) => {
          const m = credit.match(/^(.+?) · (Cleared|Credit only|Restricted)$/);
          if (!m) throw new Error(`${where} photo ${i + 1}: credit not understood: ${credit}`);
          return {
            src: assetExists(src, where),
            caption: lt(caption, `${where} photo ${i + 1}`),
            credit: m[1]!,
            rights: m[2] as Photo["rights"],
          };
        })
      : // The conference-cities album: the reference's own captions and credit, as displayed.
        JPH.map((f, i) => ({
          src: assetExists(`assets/opt/journey/${f}.webp`, where),
          caption: lt(`Conference city ${i + 1}, landmark`, `${where} photo ${i + 1}`),
          credit: "WMC archive",
        }));
    if (!photos.length) throw new Error(`${where}: no photos`);
    return {
      id: a.id,
      title: lt(a.event, where),
      ...(a.sub ? { sub: lt(a.sub, `${where} sub`) } : {}),
      region: a.region,
      year: a.year,
      ...(a.place ? { place: lt(a.place, `${where} place`) } : {}),
      ...(a.group ? { group: a.group } : {}),
      photos,
    };
  });
  return { albums, referencePhotos };
}

// ---------------------------------------------------------------- Videos

function extractVideos(): Video[] {
  const script = pageScript(RESOURCES);
  const YT = evaluate<string[]>(literalAfter(script, "const YT ="));
  // The "Video library" list (VID) has no video links, a generic youtube.com link and an
  // unknown speaker: prototype demo text (project decision, 9 November 2026).
  const VID = evaluate<string[][]>(literalAfter(script, "const VID ="));
  for (const v of VID) note("demo text removed", `video library ${v[0]}`, v[1]!, "");
  return YT.map((id, i) => ({ youtubeId: id, label: lt(`WMC video ${i + 1}`, `video ${id}`) }));
}

// ---------------------------------------------------------------- Publications

function extractPublications(): Publications {
  const html = readReference(RESOURCES);
  const where = "publications souvenir";
  const pubs = between(html, '<sc-if value="{{ isPubs }}"', '<section id="biennial-report"', where);
  const img = pubs.match(/<img src="([^"]+)" alt="([^"]+)"/);
  if (!img) throw new Error(`${where}: cover not found`);
  const dd = all(pubs, /<dd[^>]*>([\s\S]*?)<\/dd>/g);
  const dt = all(pubs, /<dt[^>]*>([\s\S]*?)<\/dt>/g);
  if (dt.join() !== "Edition,Date,File") throw new Error(`${where}: details changed: ${dt.join()}`);
  const details = between(pubs, "<details", "</details>", where);
  const paras = all(details, /<p[^>]*>([\s\S]*?)<\/p>/g);
  const board = paras.find((p) => p.startsWith("Editorial board:"));
  const summary = paras[0];
  const quote = details.match(
    /<blockquote[^>]*>([\s\S]*?)<span[^>]*>([\s\S]*?)<\/span><\/blockquote>/,
  );
  if (!board || !summary || !quote) throw new Error(`${where}: summary, board or quote not found`);
  if (!/href="WMC-Souvenir-2026\.pdf"/.test(pubs)) throw new Error(`${where}: PDF link changed`);
  note(
    "large file → hosted URL (config)",
    where,
    "WMC-Souvenir-2026.pdf",
    "file: souvenir2026Pdf (src/lib/config/files.ts)",
  );

  const souvenir: Publications["souvenir"] = {
    title: lt(htmlText(pubs.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)![1]!), `${where} title`),
    edition: lt(dd[0]!, `${where} edition`),
    date: lt(dd[1]!, `${where} date`),
    fileLine: lt(dd[2]!, `${where} file`),
    file: "souvenir2026Pdf",
    cover: { src: assetExists(img[1]!, where), alt: lt(img[2]!, `${where} cover`) },
    summary: lt(summary, `${where} summary`),
    contents: all(details, /<li>([\s\S]*?)<\/li>/g).map((t, i) =>
      lt(t, `${where} contents ${i + 1}`),
    ),
    editorialBoard: lt(board.replace(/^Editorial board:\s*/, ""), `${where} editorial board`),
    quote: {
      text: lt(htmlText(quote[1]!), `${where} quote`),
      attribution: lt(htmlText(quote[2]!), `${where} quote attribution`),
    },
  };

  const rw = "publications biennial report";
  const report = between(html, '<section id="biennial-report"', "</section>", rw);
  const rp = all(report.replace(/<sc-for[\s\S]*<\/sc-for>/, ""), /<p[^>]*>([\s\S]*?)<\/p>/g);
  const [kicker, presentedBy, intro] = rp;
  if (!kicker || !presentedBy || !intro) throw new Error(`${rw}: header not found`);
  const closing = report.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/);
  if (!closing) throw new Error(`${rw}: closing quote not found`);
  type RawSection = {
    title: string;
    intro: string;
    hasIntro: boolean;
    open: boolean;
    rows: Array<{ a: string; b: string }>;
  };
  const BIENNIAL = evaluate<RawSection[]>(literalAfter(pageScript(RESOURCES), "const BIENNIAL ="));
  const biennialReport: Publications["biennialReport"] = {
    kicker: lt(kicker, `${rw} kicker`),
    title: lt(htmlText(report.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)![1]!), `${rw} title`),
    presentedBy: lt(presentedBy, `${rw} presented by`),
    intro: lt(intro, `${rw} intro`),
    sections: BIENNIAL.map((s) => {
      const w = `${rw} · ${s.title}`;
      return {
        title: lt(s.title, w),
        ...(s.hasIntro && s.intro ? { intro: lt(s.intro, `${w} intro`) } : {}),
        open: s.open,
        rows: s.rows.map((r, i) => ({
          text: lt(r.a, `${w} row ${i + 1}`),
          ...(r.b ? { meta: lt(r.b, `${w} row ${i + 1} meta`) } : {}),
        })),
      };
    }),
    closingQuote: lt(htmlText(closing[1]!), `${rw} closing quote`),
  };

  const script = pageScript(RESOURCES);
  type RawGroup = { title: string; items: Array<{ title: string; meta: string; action: string }> };
  const groups = evaluate<RawGroup[]>(literalAfter(script, "pubGroups:")).map((g) => ({
    title: lt(g.title, `publications ${g.title}`),
    items: g.items.map((i) => {
      const w = `publications ${g.title} · ${i.title}`;
      const action = isUnknown(i.action) ? knownOrNull(i.action, `${w} action`) : i.action;
      return {
        title: lt(i.title, w),
        meta: lt(i.meta, `${w} meta`),
        action: action === null ? null : ltNeed(action, `${w} action`),
      };
    }),
  }));
  return { souvenir, biennialReport, groups };
}

// ---------------------------------------------------------------- Articles

/** docs/route-map.md table H. Malayalam titles aren't transliterated, so they use their number. */
const ARTICLE_SLUGS: Record<string, string> = {
  "art-1": "celebrating-31-years-of-community-service",
  "art-2": "wmc-and-global-malayalee-community",
  "art-3": "importance-of-community-and-organizations-in-human-development",
  "art-4": "empowering-the-coastal-community",
  "art-5": "pravasi-literature",
  "art-6": "social-and-cultural-organizations-in-the-malayalee-diaspora",
  "art-7": "blurring-my-edges-for-a-clarity-of-self",
  "art-8": "importance-of-estate-planning-using-a-will-and-trust",
};

type RawArticle = {
  id: string;
  title: string;
  author: string;
  lang: "en" | "ml";
  kind: Article["kind"];
  words: number;
  paras: Array<[string, string]>;
};

function extractArticles(): Article[] {
  const raw = runAssets(["assets/wmc-articles.js"]).WMC_ARTICLES as RawArticle[];
  const TYPE: Record<string, Article["blocks"][number]["type"]> = { p: "p", h: "h", q: "quote" };
  return raw.map((a) => {
    const where = `article ${a.id}`;
    const n = Number(a.id.replace(/^art-/, ""));
    const slug = ARTICLE_SLUGS[a.id] ?? (a.lang === "ml" ? `article-${n}` : null);
    if (!slug) throw new Error(`${where}: no slug in route-map table H`);
    return {
      id: a.id,
      slug,
      lang: a.lang,
      kind: a.kind,
      title: cleanAuthored(a.title, `${where} title`),
      author: cleanAuthored(a.author, `${where} author`),
      words: a.words,
      blocks: a.paras.map(([k, t], i) => {
        const type = TYPE[k];
        if (!type) throw new Error(`${where}: unknown paragraph kind ${k}`);
        return { type, text: cleanAuthored(t, `${where} paragraph ${i + 1}`) };
      }),
    };
  });
}

// ---------------------------------------------------------------- Anniversary archives

function extractAnniversaries(): AnniversaryYear[] {
  type RawItem = { kind: string; title: string; wording: string; note: string };
  const ANNIV = pageLiteral<Array<{ year: number; items: RawItem[] }>>(HISTORY, "const ANNIV =");
  return ANNIV.map((y) => ({
    year: y.year,
    items: y.items.map((i) => {
      const where = `anniversary ${y.year} · ${i.title}`;
      // "To be transcribed from the original" is a status note: the wording is unknown.
      const transcribe = /^to be transcribed/i.test(i.wording);
      if (transcribe) note("status note → <NeedData />", `${where} wording`, i.wording, "null");
      return {
        kind: lt(i.kind, `${where} kind`),
        title: lt(i.title, where),
        wording: transcribe ? null : lt(i.wording, `${where} wording`),
        note: i.note ? ltNeed(i.note, `${where} note`) : null,
      };
    }),
  }));
}

// ---------------------------------------------------------------- FAQ

function extractFaq(): FaqGroup[] {
  const FAQ = pageLiteral<string[][]>(CONTACT, "const FAQ =");
  const groups = new Map<string, FaqGroup>();
  for (const [topic, q, a, src] of FAQ) {
    const where = `faq ${topic} · ${q}`;
    const slug = slugify(topic!);
    if (!groups.has(slug)) groups.set(slug, { slug, title: lt(topic!, `faq ${topic}`), items: [] });
    const reworded = FAQ_REWORDED[a!];
    if (reworded) note("Track my enquiry hidden: answer reworded", `${where} answer`, a!, reworded);
    groups.get(slug)!.items.push({
      question: lt(q!, where),
      answer: lt(reworded ?? a!, `${where} answer`),
      ...(src ? { source: lt(src, `${where} source`) } : {}),
    });
  }
  return [...groups.values()];
}

// ---------------------------------------------------------------- By-Laws

type RawByLaws = Array<{
  num: string;
  n: number;
  title: string;
  id: string;
  sections: Array<{
    hasHead: boolean;
    num: string;
    title: string;
    id: string;
    isEmpty: boolean;
    blocks: Array<{
      text: string;
      mark: string;
      isP: boolean;
      isClause: boolean;
      isBullet: boolean;
      isMark: boolean;
    }>;
  }>;
}>;

function extractByLaws(): ByLaws {
  const raw = runAssets(["assets/bylaws-data.js"]).WMC_BYLAWS as RawByLaws;
  return {
    pdf: assetExists("assets/WMC-By-Laws.pdf", "by-laws"),
    articles: raw.map((a) => ({
      id: a.id.toLowerCase(),
      num: a.num,
      n: a.n,
      title: authored(a.title, `by-laws ${a.id} title`),
      sections: a.sections.map((s) => {
        const where = `by-laws ${s.id}`;
        if (s.isEmpty !== (s.blocks.length === 0)) throw new Error(`${where}: empty flag mismatch`);
        return {
          id: s.id.toLowerCase(),
          ...(s.num ? { num: s.num } : {}),
          ...(s.hasHead && s.title ? { title: authored(s.title, `${where} title`) } : {}),
          empty: s.isEmpty,
          blocks: s.blocks.map((b, i) => {
            const kind = b.isP
              ? "p"
              : b.isClause
                ? "clause"
                : b.isBullet
                  ? "bullet"
                  : b.isMark
                    ? "mark"
                    : null;
            if (!kind) throw new Error(`${where} block ${i + 1}: unknown kind`);
            return {
              kind,
              text: cleanAuthored(b.text, `${where} block ${i + 1}`),
              ...(b.mark ? { mark: b.mark } : {}),
            } as const;
          }),
        };
      }),
    })),
  };
}

// ---------------------------------------------------------------- Form reference data

function extractForms(): FormReference {
  type Geo = {
    countries: Array<{ name: string; dial: string }>;
    dialCodes: string[];
    getStates: (name: string) => { label: string; list: string[] } | null;
  };
  const w = runAssets(["assets/wmc-geo-states.js", "assets/wmc-geo.js"]);
  const geo = w.WMC_GEO as Geo;
  // Copy out of the sandbox (plain JSON), keeping the reference's order.
  const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
  const states: FormReference["states"] = {};
  for (const c of geo.countries) {
    const s = geo.getStates(c.name);
    if (s) states[c.name] = plain(s);
  }

  const store = readReference("assets/wmc-store.js");
  const storeData = runAssets(["assets/wmc-store.js"]).WMCStore as {
    TOPICS: Record<string, string>;
    OWNERS: string[];
  };
  const regionOffice = evaluate<Record<string, string>>(literalAfter(store, "var OFFICES ="));
  const topicOffice = evaluate<Record<string, string>>(literalAfter(store, "var TOPIC_OFFICE ="));
  note(
    "staff tools and demo data left out",
    "wmc-store.js",
    "seedDemo: 12 demo enquiries with example people",
    "",
  );
  note(
    "staff tools and demo data left out",
    "wmc-store.js",
    "browser-storage enquiry and newsletter logic",
    "",
  );

  type Cat = { key: string; label: string; office: string; hint: string };
  const CATS = pageLiteral<Cat[]>(CONTACT, "const CATS =");
  const REGIONS = pageLiteral<string[]>(CONTACT, "const REGIONS =");
  const OFFICES = pageLiteral<Array<{ office: string; for: string; email: string }>>(
    CONTACT,
    "const OFFICES =",
  );
  const PROJECTS = pageLiteral<string[]>(INVOLVED, "const PROJECTS =");

  return {
    countries: plain(geo.countries),
    dialCodes: plain(geo.dialCodes),
    states,
    defaultStateLabel: "State / province / region",
    enquiryTopics: Object.entries(storeData.TOPICS).map(([key, label]) => ({
      key,
      label: lt(label, `enquiry topic ${key}`),
    })),
    contactCategories: CATS.map((c) => ({
      key: c.key,
      label: lt(c.label, `contact category ${c.key}`),
      office: lt(c.office, `contact category ${c.key} office`),
      hint: lt(c.hint, `contact category ${c.key} hint`),
    })),
    contactRegions: REGIONS.map((r) => lt(r, "contact region")),
    offices: OFFICES.map((o) => ({
      office: lt(o.office, `office ${o.office}`),
      for: lt(o.for, `office ${o.office} for`),
      email: o.email,
    })),
    routing: {
      topicOffice: plain(topicOffice),
      regionOffice: plain(regionOffice),
      fallback: "Global Helpdesk",
      owners: plain(storeData.OWNERS),
    },
    supportProjects: PROJECTS.map((p) => lt(p, "support project")),
  };
}

// ---------------------------------------------------------------- Legal and system pages

type RawSection = { title: string; paras: string[]; list: string[]; note: string };
type RawDoc = {
  title: string;
  watermark: string;
  lede: string;
  history: string;
  short: string[];
  sections: RawSection[];
};
type RawState = {
  big: string;
  watermark: string;
  kicker: string;
  title: string;
  body: string;
  tipsTitle: string;
  tips: string[];
  foot: string;
  status?: boolean;
  retry?: boolean;
};

function extractLegal(): Legal {
  const script = pageScript(LEGAL);
  const dates = /const UPDATED = '([^']+)', UPDATED_ISO = '([^']+)', REVIEW = '([^']+)';/.exec(
    script,
  );
  if (!dates) throw new Error(`${LEGAL}: UPDATED / UPDATED_ISO / REVIEW not found`);
  const [, updated = "", updatedIso = "", review = ""] = dates;
  const S = (title: string, paras?: string[], list?: string[], note?: string): RawSection => ({
    title,
    paras: paras ?? [],
    list: list ?? [],
    note: note ?? "",
  });
  const DOCS = pageLiteral<Record<LegalDocKey, RawDoc>>(LEGAL, "const DOCS =", {
    S,
    UPDATED: updated,
    REVIEW: review,
  });
  const docs = (Object.keys(DOCS) as LegalDocKey[]).map((key) => {
    const d = DOCS[key];
    const at = `legal ${key}`;
    return {
      key,
      title: lt(d.title, `${at} title`),
      lede: lt(d.lede, `${at} lede`),
      watermark: d.watermark,
      short: d.short.map((s, i) => lt(s, `${at} in short ${i + 1}`)),
      sections: d.sections.map((s) => {
        const where = `${at} · ${s.title}`;
        return {
          id: slugify(s.title),
          title: lt(s.title, where),
          paras: s.paras.map((p, i) => lt(p, `${where} paragraph ${i + 1}`)),
          list: s.list.map((l, i) => lt(l, `${where} item ${i + 1}`)),
          ...(s.note ? { note: lt(s.note, `${where} note`) } : {}),
        };
      }),
      history: lt(d.history, `${at} history`),
    };
  });

  const STATES = pageLiteral<Record<SystemPageKey, RawState>>(LEGAL, "const STATES =");
  note(
    "demo text removed",
    "legal maintenance status",
    "Started 23 September 2026, 21:00 UTC · Expected back 23 September 2026, 23:00 UTC · What’s changing: Security updates and faster page loading",
    "status box left out (prototype example times)",
  );
  note(
    "demo text removed",
    "legal noresults search term",
    "karunya 1994",
    "the visitor's own search term",
  );
  const system = (Object.keys(STATES) as SystemPageKey[]).map((key) => {
    const s = STATES[key];
    const at = `system ${key}`;
    return {
      key,
      ...(s.big ? { big: s.big } : {}),
      watermark: s.watermark,
      kicker: lt(s.kicker, `${at} kicker`),
      ...(s.title ? { title: lt(s.title, `${at} title`) } : {}),
      body: lt(s.body, `${at} body`),
      tipsTitle: lt(s.tipsTitle, `${at} tips title`),
      tips: s.tips.map((x, i) => lt(x, `${at} tip ${i + 1}`)),
      ...(s.foot ? { foot: lt(s.foot, `${at} foot`) } : {}),
    };
  });

  const POPULAR = pageLiteral<Array<[string, string]>>(LEGAL, "const POPULAR =");
  const popular = POPULAR.map(([label, hash]) => {
    const action = resolveLegacyHash(hash, EMPTY_LEGACY);
    if (action.kind !== "redirect") throw new Error(`Popular page ${hash} has no path`);
    // Built without marking the text as content: the footer and menus use the same
    // labels as messages, which must stay in the message files.
    const ml = dictionaryLookup(label);
    const where = `popular page ${label}`;
    const text = {
      en: cleanText(label, where),
      ...(ml ? { ml: cleanText(ml, `${where} (ml)`) } : {}),
    };
    return { label: text, path: action.path };
  });

  type RawCookie = { key: string; name: string; desc: string; examples: string; locked?: boolean };
  const CK = pageLiteral<RawCookie[]>(LEGAL, "const CK =");
  const cookies = CK.map((c) => ({
    key: c.key,
    name: lt(c.name, `cookie ${c.key}`),
    desc: lt(c.desc, `cookie ${c.key} description`),
    examples: lt(c.examples, `cookie ${c.key} examples`),
    locked: !!c.locked,
  }));

  return {
    updated: updatedIso,
    review: lt(review, "legal review"),
    docs,
    system,
    popular,
    cookies,
  };
}

/** The Popular pages are fixed paths, so the hash resolver needs no record ids. */
const EMPTY_LEGACY: LegacyData = {
  projects: {},
  news: {},
  events: [],
  milestones: [],
  conferenceYears: [],
  themes: [],
};

// ---------------------------------------------------------------- All

export type ResourcesReport = { referencePhotos: number };

export function extractResources(): { resources: Resources; report: ResourcesReport } {
  const { albums, referencePhotos } = extractGallery();
  return {
    resources: {
      gallery: albums,
      videos: extractVideos(),
      publications: extractPublications(),
      articles: extractArticles(),
      anniversaries: extractAnniversaries(),
      faq: extractFaq(),
      bylaws: extractByLaws(),
      forms: extractForms(),
      legal: extractLegal(),
    },
    report: { referencePhotos },
  };
}
