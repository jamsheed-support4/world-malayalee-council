// The only changes extraction makes to reference content (docs/content-inventory.md §4).
// Every change is recorded in the log so it can be reviewed in docs/extraction-log.md.

export type LogEntry = { rule: string; where: string; before: string; after: string };
export const log: LogEntry[] = [];

function record(rule: string, where: string, before: string, after: string): void {
  if (before !== after) log.push({ rule, where, before, after });
}

/**
 * Inventory §2A: the same person spelled differently; the 2026–28 leadership
 * spelling is used everywhere. Keys are other spellings the reference displays.
 */
export const NAME_ALIGN: Readonly<Record<string, string>> = {
  "Johnson Thalachellor": "Johnson Thalachelloor",
  "Dr Jimmy Lonappan Moyalan": "Dr. Jimmy Lonappan Moyalan",
  "Dr Jero Varghese": "Dr. Jero Varghese",
  "Prof. Dr. Lalitha Mathew": "Prof. Lalitha Mathew",
  // WMC, 30 November 2026: the Global Associate Treasurer 2026–28 is "Prof. Sam Luke Mannikarottu"
  // (the reference shows "Prof. Sam Mannikarottu"; Impact shows "Sam Luke Mannikarottu"). Shown
  // everywhere with the full name. Person id stays sam-mannikarottu.
  "Prof. Sam Mannikarottu": "Prof. Sam Luke Mannikarottu",
  "Sam Luke Mannikarottu": "Prof. Sam Luke Mannikarottu",
  "Sasikumar R Nair": "Sasikumar Nair",
  "Jithin Aravindhakshan": "Jithin Aravindakshan",
  "Jolly M. Padayattil": "Jolly M Padayattil",
  "Jolly Padayattil": "Jolly M Padayattil",
  "Johnny Kunnumpuram": "Johny Kunnumpuram",
  "Adv KV Sabu": "Adv. K.V. Sabu",
  "Adv MG Sreejith": "Adv. M.G. Sreejith",
  "R.K Nair": "Dr. R.K. Nair",
  "Dr. R. K. Nair": "Dr. R.K. Nair",
  // The India Region 2024–26 list shows "R.K. Nair" in the same post (Secretary).
  "R.K. Nair": "Dr. R.K. Nair",
  "Ginnymon V Thomas": "Ginnymon Thomas",
  "Ginnymon V. Thomas": "Ginnymon Thomas",
  "Adv. Charles T David": "Adv. Charles T. David",
  "K.V Shaji": "K.V. Shaji",
  "KV Shaji": "K.V. Shaji",
  "KV.Shaji": "K.V. Shaji",
  "Prasad Kuzhikala": "Prasad Kuzhikkala",
  "Dr. Shankar Iyer": "Dr. Sankar Iyer",
  "Shankar Iyer": "Dr. Sankar Iyer",
  "Adv Asha Paul": "Adv. Asha Paul",
  "Benesh Joseph": "Prof. Dr. Benesh Joseph",
  "Sibin K Abraham": "Sibin Abraham",
  "Benoy Joseph": "Benoy Kurien Joseph",
  "Jacob-Ephrem": "Jacob Ephrem",
  // WMC, 19 November 2026: the Mumbai Province President is shown as "Jinu M Jacob" (WMC's
  // spelling), not the reference 2026–28 list's "Jinu Jacob". Person id stays jinu-jacob.
  "Jinu Jacob": "Jinu M Jacob",
  // WMC, 21 November 2026: "Jose Kumpiluvelil" everywhere. Project decision the same day: the
  // Europe Region Secretary 2026–28 and the German Province President 2024–26 are one person.
  // Person id stays jose-kumbiluvelil.
  "Jose Kumbiluvelil": "Jose Kumpiluvelil",
  // WMC, 23 November 2026: the Sharjah Province Treasurer 2026–28 is "Georgy Mohan". Project
  // decision the same day: the same person as the Sharjah Chairman 2024–26 "Mohan George",
  // shown everywhere as "Georgy Mohan". Person id stays mohan-george.
  "Mohan George": "Georgy Mohan",
  // WMC Florida, 22 November 2026: the Florida Province President 2026–28 is "Reshma Puthan"
  // (the reference shows "Reshma Puthen"). Shown everywhere as "Reshma Puthan". Person id stays
  // reshma-puthen.
  "Reshma Puthen": "Reshma Puthan",
  // WMC, 24 November 2026: the North Texas Province President 2026–28 is "Ancy Thalachelloor"
  // (the reference 2026–28 list shows "Ancy Thalachalloor"). Shown everywhere as "Ancy
  // Thalachelloor". Person id stays ancy-thalachalloor.
  "Ancy Thalachalloor": "Ancy Thalachelloor",
  // WMC, 2 December 2026: the Abu Dhabi Province President is "A.M. Shareef Anchal" everywhere.
  // Person id stays a-m-shareef.
  "A.M. Shareef": "A.M. Shareef Anchal",
  "A. M. Shareef Anchal": "A.M. Shareef Anchal",
  // WMC, 2 December 2026 (Middle East 2026–28), same people confirmed by the project owner: the
  // Dubai Chairman and Middle East Joint Secretary 2024–26; the Fujairah Chairman and President
  // 2024–26; the Ras Al Khaimah Chairman of both terms. Person ids stay baiju-k-s,
  // shabu-musthafa and unnikrishnan.
  "Baiju K.S.": "Baiju K S",
  "Baiju KS": "Baiju K S",
  "Shabu Musthafa": "Shabu Mustafa",
  Unnikrishnan: "Unnikrishnan V A",
  Casius: "Casius C. Issac",
  "Denson Chacko": "Denson",
  "Swapna Lekha KT": "Swapnalekha",
  "V Kesavan": "Kesavan V",
  "K. A. Varghese": "K.A. Varghese",
  "Sasikumar N": "K.N. Sasikumar",
  // Project decision, 9 November 2026: the America Region Treasurer 2024–26
  // and the Houston Province President 2026–28 are one person (same photo in the reference).
  "Saji B. Pulimoottil": "Saji B Pulimoottil",
  "Saji Pulimmottil": "Saji B Pulimoottil",
  // Project decision, 16 November 2026 (WMC leadership update, scripts/extract/supplied-leadership.ts):
  // the UK Province President 2026–28 and the Europe Region General Secretary 2024–26 are one person;
  // the German Province Chairman 2026–28 and Vice Chairman 2024–26 are one person; the UK North West
  // Chairman 2024–26 and President (now Chairman) 2026–28 are one person.
  "Babu Thomas Thottapillil": "Babu Thottapilly",
  "Babu Elambaseril": "Babu Elambasseril",
  "Lidheeshraj Thomas": "Lidheshraj Thomas",
};

const TITLE = /^(?:(?:Prof|Dr|Adv|Mr|Mrs|Shri|Smt)\.?\s+)+/;

/** A name without its titles (Dr., Prof., Adv.). */
export function nameCore(name: string): string {
  return name.replace(TITLE, "").trim();
}

/** Aligns a name field to the 2026–28 spelling. */
export function alignName(name: string, where: string): string {
  const trimmed = name.trim();
  // A bracket after the name ("(late)", a nickname or post) is kept as displayed.
  const match = trimmed.match(/^(.*?)(\s+\([^)]*\))?$/);
  const base = match?.[1] ?? trimmed;
  const aligned = (NAME_ALIGN[base] ?? base) + (match?.[2] ?? "");
  record("name: 2026–28 spelling", where, trimmed, aligned);
  return aligned;
}

/**
 * Aligned in name fields only: in running text "Unnikrishnan" is part of other people's names
 * (Dr. P.V. Unnikrishnan, Saranya Unnikrishnan) or names no post.
 */
const NAME_FIELD_ONLY: ReadonlySet<string> = new Set(["Unnikrishnan"]);

/**
 * In running text only the spelling of the name changes; any title written in
 * the text stays (inventory §2, "Running text keeps its own titles").
 */
const TEXT_ALIGN: ReadonlyArray<readonly [RegExp, string]> = Object.entries(NAME_ALIGN)
  .filter(([from]) => !NAME_FIELD_ONLY.has(from))
  .map(([from, to]) => [nameCore(from), nameCore(to)] as const)
  .filter(([from, to]) => from !== to)
  .sort((a, b) => b[0].length - a[0].length)
  .map(([from, to]) => {
    const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Skip text that already continues with the 2026–28 spelling (e.g. "Casius C. Issac").
    const rest = to.startsWith(from) ? to.slice(from.length) : "";
    const guard = rest ? `(?!${rest.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})` : "";
    return [new RegExp(`(?<![\\w.])${escaped}(?![\\w-])${guard}`, "g"), to] as const;
  });

/** Souvenir page citations, removed with the punctuation that framed them. */
const CITATIONS: ReadonlyArray<readonly [RegExp, string]> = [
  // "(p127; p134-135 article also by Jolly M. Padayattil)"
  [/\s*\(p\d+(?:[–-]\d+)?;[^)]*\)/g, ""],
  // "(per region report p65)", "(per p109)", "(p135)", "(p196 caption)"
  [/\s*\((?:per\s+)?(?:region report\s+)?p\.?\s?\d+(?:[–-]\d+)?(?:\s+caption)?\)/g, ""],
  // "(January 25, 2025 per p65)" → "(January 25, 2025)"
  [/\s+per\s+(?:region report\s+)?p\d+(?:[–-]\d+)?(?=\))/g, ""],
  // "p127 says last Saturday monthly" → "last Saturday monthly"
  [/\bp\d+(?:[–-]\d+)?\s+says\s+/g, ""],
  // "… · 4 of 6 houses traced · PDF p.35" → "… · 4 of 6 houses traced"
  [/\s*·\s*(?:Souvenir|PDF)\s+p\.?\s?\d+(?:[–-]\d+)?(?:,\s*p\.?\s?\d+(?:[–-]\d+)?)*/g, ""],
  [/\s*\(?(?:Souvenir|PDF)\s+p\.?\s?\d+(?:[–-]\d+)?(?:,\s*p\.?\s?\d+(?:[–-]\d+)?)*\)?/g, ""],
  [/\s*\(?verified against[^).]*[).]?/gi, ""],
];

/** Em-dashes found in organisation data must be added here with their replacement (inventory §4.6). */
const EM_DASH_FIXES: ReadonlyArray<readonly [string, string]> = [];

/** Cleans running text: citations, em-dashes and name spellings. */
export function cleanText(text: string, where: string): string {
  let out = text;
  for (const [pattern, replacement] of CITATIONS) out = out.replace(pattern, replacement);
  record("remove Souvenir page citation", where, text, out);

  let dashed = out;
  for (const [from, to] of EM_DASH_FIXES) dashed = dashed.split(from).join(to);
  if (dashed.includes("—"))
    throw new Error(`Em-dash without a listed replacement at ${where}: ${dashed}`);
  record("replace em-dash", where, out, dashed);

  let aligned = dashed;
  for (const [pattern, to] of TEXT_ALIGN) aligned = aligned.replace(pattern, to);
  record("name in text: 2026–28 spelling", where, dashed, aligned);
  return aligned.trim();
}

const UNKNOWN = [
  /^need data from wmc$/i,
  /^tbc$/i,
  /^verification in progress$/i,
  /^സ്ഥിരീകരണം നടക്കുന്നു$/,
];

/** True when a displayed value stands for missing data (rendered with <NeedData />). */
export function isUnknown(value: string | null | undefined): boolean {
  if (value == null) return true;
  const v = value.trim();
  return v === "" || UNKNOWN.some((re) => re.test(v));
}

/** Returns null for unknown values and logs the replacement. */
export function knownOrNull(value: string | null | undefined, where: string): string | null {
  if (isUnknown(value)) {
    if (value && value.trim()) record("unknown value → <NeedData />", where, value, "null");
    return null;
  }
  return value!.trim();
}

/**
 * "Amount need data from WMC." → "Amount {needData}.": an unknown value inside a longer
 * displayed string. The renderer swaps the token for <NeedData /> (src/lib/schemas/common.ts).
 */
export function inlineNeedData(text: string, where: string): string {
  const out = text.replace(/\bneed data from WMC\b/gi, "{needData}");
  record("unknown value in text → {needData}", where, text, out);
  return out;
}

/** Records a change made by hand in the extractor (a designer note removed, etc.). */
export function note(rule: string, where: string, before: string, after: string): void {
  record(rule, where, before, after);
}

// ---------------------------------------------------------------- Malayalam

/**
 * English texts whose Malayalam is stored with the content (src/content). The message
 * files leave these out, so the same translation isn't kept in two places.
 */
export const contentTexts = new Set<string>();

export function markContentText(...texts: string[]): void {
  for (const t of texts) contentTexts.add(t.replace(/\s+/g, " ").trim());
}

let dictionary: Map<string, string> = new Map();

export function setDictionary(entries: Map<string, string>): void {
  dictionary = entries;
}

/** The reference dictionary's Malayalam for an English text, without cleaning. */
export function dictionaryLookup(en: string): string | undefined {
  return dictionary.get(en.replace(/\s+/g, " ").trim());
}

/**
 * English text with its Malayalam, when the reference's Malayalam dictionary
 * has an exact entry for it (the Malayalam site is rendered from that lookup).
 */
export function localized(en: string, where: string): { en: string; ml?: string } {
  const text = cleanText(en, where);
  const ml = dictionary.get(en.trim()) ?? dictionary.get(text);
  if (!ml) return { en: text };
  markContentText(en, text);
  const mlClean = cleanText(ml, `${where} (ml)`);
  return { en: text, ml: mlClean };
}

/** Like `localized`, for values that may be unknown. */
export function localizedOrNull(
  value: string | null | undefined,
  where: string,
): { en: string; ml?: string } | null {
  const known = knownOrNull(value, where);
  return known === null ? null : localized(known, where);
}

// ---------------------------------------------------------------- Authored text

/**
 * Inventory §4.6: every em-dash in authors' articles, with its replacement. Each key is the
 * text around the dash, so only that one place changes.
 */
const AUTHORED_DASH_FIXES: ReadonlyArray<readonly [string, string]> = [
  ["generativity—the", "generativity: the"],
  ["social capital—the", "social capital: the"],
  ["Conference 2026—may", "Conference 2026; may"],
  ["ശബ്ദം നൽകുക — ഇതായിരുന്നു", "ശബ്ദം നൽകുക: ഇതായിരുന്നു"],
  ["ദിനങ്ങൾ — അന്ന്", "ദിനങ്ങൾ, അന്ന്"],
];

/** Letters and digits only: the words of a text, without punctuation or spacing. */
const words = (s: string) => s.replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();

/**
 * Authors' and legal text (articles, By-Laws): only em-dashes change, never words or names.
 * Fails if a dash has no listed replacement or if any word would change.
 */
export function cleanAuthored(text: string, where: string): string {
  let out = text;
  for (const [from, to] of AUTHORED_DASH_FIXES) out = out.split(from).join(to);
  if (out.includes("—"))
    throw new Error(`Em-dash without a listed replacement at ${where}: ${out}`);
  if (words(out) !== words(text)) throw new Error(`Words changed at ${where}`);
  record("replace em-dash", where, text, out);
  return out;
}

// ---------------------------------------------------------------- Slugs

/** "Baden Württemberg" → "baden-wurttemberg"; "&" reads as "and". */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
