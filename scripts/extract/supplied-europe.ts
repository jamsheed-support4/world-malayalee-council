// Europe Region corrections and updates supplied by WMC (21 November 2026). Applied by
// scripts/extract-content.ts after the reference content, so `pnpm extract` stays the only
// way src/content/ is made. Every change is logged in docs/extraction-log.md.
//
// - The region covers all the countries of Europe, not only the UK, Ireland and Germany;
//   Germany is its first and main province (new intro; the Malayalam is a draft in
//   scripts/extract/ml-drafts.ts, listed in docs/malayalam-review.md).
// - "Area covered" on eight province pages, as WMC wrote them. Frankfurt is unchanged.
//   The areas are also search terms for the province finder; a city WMC now places in another
//   province (Limerick: Cork Ireland; Manchester, Liverpool: UK) is no longer a search term of
//   the province that had it.
// - Two 2025 region activities. "Sasikumar" is plain text, not linked to any person record.
// - "Jose Kumbiluvelil" (Europe Region Secretary 2026–28) is spelled "Jose Kumpiluvelil"
//   (NAME_ALIGN in scripts/extract/clean.ts). Project decision, 21 November 2026: he and the
//   German Province President 2024–26 "Jose Kumpiluvelil" are one person; the record keeps the
//   id jose-kumbiluvelil and its photo (PERSON_ID in scripts/extract-content.ts).

export const EUROPE_REGION = "europe";

export const EUROPE_INTRO = {
  before:
    "The Europe Regional Council co-ordinates the provinces from Ireland and the United Kingdom to Germany, where WMC’s first province was formed in 1995.",
  en: "The Europe Regional Council co-ordinates WMC’s provinces across all the countries of Europe. Its first and main province is in Germany, where WMC’s first province was formed in 1995.",
};

/** Area covered, by province slug, as WMC gave it. */
export const EUROPE_AREAS: Readonly<Record<string, readonly string[]>> = {
  german: ["Düsseldorf", "Cologne", "Dortmund", "Essen"],
  "baden-wurttemberg": ["Tübingen", "Stuttgart", "Karlsruhe", "Heidelberg"],
  belfast: ["Northern Ireland"],
  ireland: ["Dublin", "Galway"],
  "cork-ireland": ["Limerick", "Waterford"],
  uk: ["Birmingham", "Manchester", "Liverpool"],
  sussex: ["Brighton", "Crawley", "East and West Sussex"],
  "uk-north-west": ["Preston", "Chester"],
};

/** Extra spellings typed into the finder for an area with an accent. */
export const AREA_SEARCH_SPELLINGS: Readonly<Record<string, readonly string[]>> = {
  Düsseldorf: ["dusseldorf", "duesseldorf"],
  Tübingen: ["tubingen", "tuebingen"],
};

/** Region activities added after the reference's 2024–26 list. */
export const EUROPE_ACTIVITIES: readonly string[] = [
  "Women's Day celebration on 8 March 2025, with Health Minister Veena George and Smt. Daleema MLA as chief guests.",
  "Meeting at Cheru Resmi Centre, Poonthura, Trivandrum, on 10 August 2025 to welcome WMC members. Jolly Thadathil, Mercy Thadathil and Sasikumar were honoured with a Ponnada, and the Europe Region donated a cheque of ₹1 lakh to the ongoing Poonthura project.",
];

