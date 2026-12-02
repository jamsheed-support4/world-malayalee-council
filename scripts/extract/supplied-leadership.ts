// 2026–28 leadership supplied by WMC after the reference was built (November 2026 update,
// 44 appointments with photos). Applied by scripts/extract-content.ts after the reference
// lists, so `pnpm extract` stays the only way src/content/ is made.
//
// Decisions confirmed with the project owner, 16 November 2026:
// - The Women's and Youth Forum names in the update are the Europe Region forums, not the
//   Global forums (Sindhu Harikrishnan, Salini Binoy, Krishnakiran Kishan and Jithin
//   Aravindakshan stay as the Global forum office bearers).
// - Same person, one record: Babu Thottapilly (also "Babu Thomas Thottapillil"), Pradeep Joseph
//   (also "Pradeep Joseph Thodupuzha"), Babu Elambasseril (also "Babu Elambaseril"),
//   Lidheshraj Thomas (also "Lidheeshraj (P) Thomas"), Joseph Mathew (German Vice Chairman
//   2024–26). The spellings are aligned in NAME_ALIGN (scripts/extract/clean.ts).
// - Different people: Rajesh Sivathanu Pillai is not Global VP Rajesh Pillai; James Mathew
//   (Europe Associate Treasurer) is not James Mathew (Ajman Treasurer 2024–26).
// - UK North West 2026–28: Lidheshraj Thomas is Chairman (Founder Member) and Sebastian Joseph
//   replaces him as President.
// - Brampton is a new province in the America region (no longer an Ontario search term).
// - An empty seat keeps its reference label ("Chairperson") when the update fills it.
// - Photos: originals in source-images/leadership/<person-id>.<ext>; they replace any earlier
//   photo of the same person (Dhanesh Krishna).
// - Cork Ireland 2026–28 (WMC, 17 November 2026): Secretary Jacob Varghese (no earlier record
//   on the site; WMC's handover sheet names him as the 2024–26 Secretary, also spelled
//   "Jacob Varughese"). WMC confirmed the province has no Chairman at present; its list has no
//   Chairman seat, so nothing is shown for one.
// - Frankfurt 2026–28 (WMC, 17 November 2026): Chairman George Joseph Choorapoykayil, Secretary
//   Manoj Cherian, Treasurer Thomas Johny Devasia fill the empty seats. Confirmed as the same
//   people as the 2024–26 Frankfurt office bearers of the same names (one record each). The
//   About page's Germany pioneer "George Choorapoykayil" is linked to George Joseph
//   Choorapoykayil (FOUNDER_ALIASES in scripts/extract/pages.ts).
// - Global Leadership corrections (WMC, 18 November 2026): the Global Goodwill Ambassador is
//   Andrew Pappachen, the same person as the past Global Chairperson and President (one record;
//   his new photo replaces the earlier one). Joseph Mathew is not the Goodwill Ambassador; he
//   keeps his record and his 2024–26 German Vice Chairman post, and his supplied photo
//   (SUPPLIED_PHOTO_ONLY). The Advisory Board Chairman (Gopala Pillai), the Goodwill Ambassador
//   and the Auditor (Sasikumar Nair) are standalone positions, outside the Office Bearers,
//   Executive Council and Cabinet (rule in src/lib/data/leadership-bodies.ts).
// - Sharjah 2026–28 (WMC, 23 November 2026): Chairman Roy Simon, Secretary Mansoor Rasic,
//   Treasurer Georgy Mohan fill the empty seats (President Jeeja Kishan is already in the
//   reference). Confirmed as the same people as the 2024–26 Sharjah Vice President Roy Simon,
//   Secretary Mansoor Rasic and Chairman "Mohan George" (one record each; "Georgy Mohan" is
//   shown everywhere, NAME_ALIGN in scripts/extract/clean.ts).
// - Florida 2026–28 (WMC Florida, 22 November 2026): Chairman Solomon Dallas, Secretary Sony
//   Kannottuthara, Treasurer Renji Joseph fill the empty seats (the Chairperson label is kept);
//   Vice Chairman Regimon Antony, Vice President Sunny Kaithamattom, Joint Secretary Hinduja
//   Nair and Joint Treasurer Biju Thomas are added after them. President Reshma Puthan is
//   already in the reference as "Reshma Puthen"; shown as "Reshma Puthan" everywhere
//   (NAME_ALIGN), person id stays reshma-puthen, and her supplied photo replaces the reference
//   one. Confirmed as the same people as the 2024–26 Florida President Sony Kannottuthara,
//   Vice President Org. Regimon Antony and Joint Treasurer Biju Thomas (one record each).
//   Solomon Dallas, Renji Joseph, Sunny Kaithamattom and Hinduja Nair are new records.
// - North Texas 2026–28 (WMC, 24 November 2026): Chairman Suku Varghese, Secretary Smita Joseph,
//   Treasurer Cyril Cherian fill the empty seats (the Chairperson label is kept). President Ancy
//   Thalachelloor is already in the reference as "Ancy Thalachalloor"; shown as "Ancy
//   Thalachelloor" everywhere (NAME_ALIGN), person id stays ancy-thalachalloor, and her supplied
//   photo replaces the reference one. Confirmed as the same people as the 2024–26 North Texas
//   Chairman Suku Varghese, Secretary Smita Joseph and Treasurer Cyril Cherian (one record
//   each). Different people: Ancy Thalachelloor is not Global Treasurer Johnson Thalachelloor;
//   Smita Joseph is not Smitha Sony.
// - Philadelphia 2026–28 (WMC, 26 November 2026): Chairperson Aji Panicker, General Secretary
//   Lukose Mathew and Treasurer Mariamma George fill the empty seats (the Chairperson and
//   Secretary labels are kept; "General Secretary" counts as Secretary). President Ninan Mathai
//   is already in the reference; his supplied photo replaces the reference one. The other 21
//   posts are added after CPST in WMC's order. Same people as the 2024–26 Philadelphia
//   committee, one record each: Aji Panicker, Ninan Mathai, Lukose Mathew, Mariamma George,
//   Alice Attupuram, Thomaskutty Varghese, Jose Attupuram, Thomas Daniel and James Peter.
//   Different people: Shibu Mathew is not Shibumon Mathew (North Jersey Treasurer 2024–26).
//   The other 15 are new records.
// - Middle East 2026–28 (WMC, 2 December 2026): Chairman, Secretary and Treasurer of Dubai, Ajman,
//   Umm Al Quwain, Fujairah, Ras Al Khaimah and Bahrain fill the empty seats (the Chairperson
//   label is kept). Replaced: Region Secretary Johnson Baby by Chandra Pratap (the place label is
//   cleared: WMC gave none), Fujairah President Zareena by Binoy Meenadom, Ras Al Khaimah President
//   Anil Thalavady by Anil Placheril; the replaced people keep their records and other posts.
//   Same people, one record each (2024–26): Chandra Pratap (Dubai President), Anil Placheril, Vivek
//   Pillai and Boban Thomas (Ras Al Khaimah), Usha Suresh and Vijesh Kondedath (Bahrain), and,
//   confirmed by the project owner, Baiju K S ("Baiju K.S."), Shabu Mustafa ("Shabu Musthafa")
//   and Unnikrishnan V A ("Unnikrishnan"). The other 12 are new records. Anil Placheril's
//   supplied photo replaces the reference one.
// - Education Forum members 2026–28 (project owner, 2 December 2026; not yet confirmed by WMC,
//   not to be published before WMC confirms): five members, shown as cards in the forum page's
//   Members section (photo, name, one-line title, profile), not in the sidebar Leadership box.
//   Dr. Shemily P. John (Education Forum President 2024–26) keeps her record and is listed as a
//   Member until WMC gives her 2026–28 post. Different people: Dr. V. S. Jayakumar is not
//   Jayakumar Balakrishna (Riyadh). The other four are new records. Titles and profiles
//   supplied the same day (English only). "Dr. Shaiju D. Alfi" is his own spelling (first
//   given as "Dr. Shaiju David Alfi"); his record keeps the id shaiju-david-alfi (PERSON_ID in
//   scripts/extract-content.ts) and the photo file of that name.
// - WMC corrections, 3 December 2026:
//   - Places on the 2026–28 posts (SUPPLIED_PLACES): Christopher Varghese "Bangalore, India",
//     Rajesh Pillai "Middle East" (Umm Al Quwain removed), Chief NEC James John "Bahrain Province".
//     The 2024–26 lists keep the places they showed for that term.
//   - Home page Global Council: the Advisory Board Chairman (Gopala Pillai) and the Goodwill
//     Ambassador (Andrew Pappachen) are shown right after the CPST cards (GLOBAL_AFTER_CPST);
//     display order only, they stay standalone positions. The Auditor (Sasikumar Nair) is alone in
//     "Other Appointed / Honorary Roles".
//   - Middle East Region Secretary 2026–28 is Chandra Pratap (checked: already applied above).
//   - Forum leadership 2026–28: International NRK Forum President Johnson Baby (the Umm Al Quwain
//     Treasurer 2024–26, one record) and Secretary Amaldev O.K (the Bahrain Secretary 2024–26,
//     one record, shown with the reference spelling "Amaldev O.K"); International Health & Medical
//     Forum President Dr. Bibin Baby (new record); International Arts & Cultural Forum President
//     Sooraj Lal (the 2024–26 President "Sooraj Lal T.S.", one record, reference spelling kept);
//     International Education Forum President Dr. Shemily P. John (her record and profile; her
//     Members card now shows the post). The forum card on /forums shows the 2026–28 president
//     (SUPPLIED_FORUM_CARDS). These forum posts are not Executive Council seats (By-Laws: only the
//     Global Women's and Youth Forum President and Secretary are), so each carries
//     `bodiesOverride` and the Executive Council and Cabinet counts stay as they were.
//   - Forum names: the specialised forums take the "International" prefix (SUPPLIED_FORUM_NAMES);
//     the slugs stay. The Women's and Youth Forums keep their names (the site calls them the
//     Global forums, apart from the International ones).

export const SUPPLIED_PHOTO_DIR = "source-images/leadership";

/**
 * People whose new photo WMC sent without a change of post (17 November 2026): John Mathai
 * (Global Chairman) and Dr. P. B. Boss (Global Vice President); Joseph Mathew, whose photo came
 * with the Goodwill Ambassador post WMC withdrew on 18 November 2026; Gopala Pillai (Advisory Board
 * Chairman), new photo 18 November 2026; the Mumbai Province 2026–28 office bearers P C Cherian
 * (Chairman), Jinu M Jacob (President), Shiju Thomas (Secretary) and Benny Abraham (Treasurer),
 * photos 19 November 2026 (same people and seats as the reference); the Florida Province President
 * Reshma Puthan, photo 22 November 2026 (same seat as the reference); the North Texas Province
 * President Ancy Thalachelloor, photo 24 November 2026 (same seat as the reference); the
 * Philadelphia Province President Ninan Mathai, photo 26 November 2026 (same seat as the
 * reference). The file in SUPPLIED_PHOTO_DIR
 * is named by person id (or SUPPLIED_PHOTO_FILE) and replaces the reference photo everywhere the
 * person appears.
 */
export const SUPPLIED_PHOTO_ONLY = [
  "john-mathai",
  "p-b-boss",
  "joseph-mathew",
  "gopala-pillai",
  "p-c-cherian",
  "jinu-jacob",
  "shiju-thomas",
  "benny-abraham",
  "reshma-puthen",
  "ancy-thalachalloor",
  "ninan-mathai",
] as const;

/** Supplied photo files not named by person id. */
export const SUPPLIED_PHOTO_FILE: Readonly<Record<string, string>> = {
  "jinu-jacob": "jinu-m-jacob",
  "mohan-george": "georgy-mohan",
  "reshma-puthen": "reshma-puthan",
  "ancy-thalachalloor": "ancy-thalachelloor",
  "shabu-musthafa": "shabu-mustafa",
  unnikrishnan: "unnikrishnan-v-a",
};

export type SuppliedAppointment = {
  /** Name as the site shows it (final spelling). */
  name: string;
  /** Person id, only where another person has the same name. */
  personId?: string;
  /** Position as supplied, used when the line is added to the list. */
  position: string;
  bodyId: string;
  groupId: string;
  /** Fill the empty seat with this label (the label stays as the reference shows it). */
  seat?: string;
  /** Replace the person in the seat with this label. */
  replaces?: string;
  note?: string;
  /**
   * With `replaces`: the new holder's place; null clears the previous holder's. On an added post:
   * the post's place (a forum member's one-line title).
   */
  place?: string | null;
  /** Leadership bodies the post does not count towards, against the derived rule. */
  bodiesOverride?: { remove: ReadonlyArray<"office-bearers" | "executive-council" | "cabinet"> };
};

/** Not an Executive Council or Cabinet seat (a specialised forum's office bearer). */
const NOT_ON_COUNCIL = { bodiesOverride: { remove: ["executive-council", "cabinet"] } } as const;

/**
 * Place corrections on a post (WMC, 3 December 2026), in every list that shows it. The post is
 * found by person, body, term and position as the data holds it. `confirmed`: WMC confirmed the
 * appointment, so the reference's poster note (<NeedData />) is dropped.
 */
export const SUPPLIED_PLACES = [
  {
    personId: "christopher-varghese",
    bodyId: "global-council",
    termId: "2026-28",
    position: "General Secretary",
    place: "Bangalore, India",
  },
  {
    personId: "rajesh-pillai",
    bodyId: "global-council",
    termId: "2026-28",
    position: "Vice President – Organisation",
    place: "Middle East",
  },
  {
    personId: "james-john",
    bodyId: "election-commission",
    termId: "2026-28",
    position: "Chief NEC",
    place: "Bahrain Province",
    confirmed: true,
  },
] as const;

/**
 * Forum display names (WMC, 3 December 2026): the specialised forums take the "International"
 * prefix. Keyed by slug; the slugs and URLs stay. Malayalam: scripts/extract/ml-drafts.ts.
 */
export const SUPPLIED_FORUM_NAMES: Readonly<Record<string, string>> = {
  education: "International Education Forum",
  "art-culture": "International Arts & Cultural Forum",
  nrk: "International NRK Forum",
  legal: "International Legal Forum",
  business: "International Business Forum (WMCCI)",
  tourism: "International Tourism Forum",
};

/**
 * Forum cards (/forums and the forum page's photo) show the 2026–28 president (WMC, 3 December
 * 2026). `detail` is the card's line after the name: the president's place.
 */
export const SUPPLIED_FORUM_CARDS = [
  { forumSlug: "nrk", personId: "johnson-baby", detail: "Umm Al Quwain, Middle East" },
  { forumSlug: "health-medical", personId: "bibin-baby", detail: "UK" },
  { forumSlug: "art-culture", personId: "sooraj-lal-t-s", detail: "Dubai Province, Middle East" },
  { forumSlug: "education", personId: "shemily-p-john", detail: "Bahrain" },
] as const;

/**
 * Roles WMC gives an office bearer besides the post (WMC, 30 November 2026), shown as a line on the
 * Global Office Bearer card only. Display text: they give no Executive Council or Cabinet seat. The
 * Housing Project is not linked to any project page (docs/follow-ups.md, section 26).
 */
export const SUPPLIED_ADDITIONAL_ROLES = [
  {
    personId: "sam-mannikarottu",
    position: "Associate Treasurer",
    text: "Coordinator, WMC Housing Project",
  },
] as const;

/** Lists the update adds. Shown on the body's page (`shownOn`), like the reference's lists. */
export const SUPPLIED_GROUPS = [
  {
    id: "province-brampton-2026-28",
    title: "Provincial committee",
    shownOn: "province-brampton",
    termId: "2026-28",
  },
  {
    id: "region-europe-2026-28-forums",
    title: "Europe Region Forums",
    shownOn: "region-europe",
    termId: "2026-28",
  },
  {
    id: "global-honorary-2026-28",
    title: "Other Appointed / Honorary Roles",
    shownOn: "global-honorary",
    termId: "2026-28",
  },
  {
    id: "forum-education-2026-28",
    title: "2026–28",
    shownOn: "forum-education",
    termId: "2026-28",
  },
  // Forum office bearers 2026–28 (3 December 2026), listed before the forum's 2024–26 list.
  {
    id: "forum-nrk-2026-28",
    title: "2026–28",
    shownOn: "forum-nrk",
    termId: "2026-28",
    before: "forum-nrk-2024-26",
  },
  {
    id: "forum-health-medical-2026-28",
    title: "2026–28",
    shownOn: "forum-health-medical",
    termId: "2026-28",
    before: "forum-health-medical-2024-26",
  },
  {
    id: "forum-art-culture-2026-28",
    title: "2026–28",
    shownOn: "forum-art-culture",
    termId: "2026-28",
    before: "forum-art-culture-2024-26",
  },
  {
    id: "forum-education-2026-28-office-bearers",
    title: "2026–28",
    shownOn: "forum-education",
    termId: "2026-28",
    before: "forum-education-2024-26",
  },
] as const;

/**
 * Home page Global Council (WMC correction, 3 December 2026): the Auditor (Sasikumar Nair) is not
 * a Global Office Bearer, as on the Global Leadership page. He is alone in "Other Appointed /
 * Honorary Roles", right after the Executive and before the forum office bearers (moved out of
 * the Executive).
 */
export const GLOBAL_STANDALONE_LIST = {
  id: "global-council-2026-28-other-appointed",
  title: "Other Appointed / Honorary Roles",
  after: "global-council-2026-28-executive",
  entries: [{ from: "global-council-2026-28-executive", position: "Auditor", move: true }],
} as const;

/**
 * Home page Global Council (WMC, 3 December 2026): the Advisory Board Chairman and the Goodwill
 * Ambassador are shown right after the CPST cards (Chairman, President, General Secretary,
 * Treasurer), before the Vice Chairmen. Copied from their own lists; display order only, they
 * are still standalone positions (not Office Bearers, Executive Council or Cabinet).
 */
export const GLOBAL_AFTER_CPST = {
  into: "global-council-2026-28-principal-officers",
  entries: [
    { from: "advisory-board-2026-28", position: "Chairman, Advisory Board" },
    { from: "global-honorary-2026-28", position: "Global Goodwill Ambassador" },
  ],
} as const;

/** Lists shown as a forum's Members section (cards with profiles) instead of in its sidebar. */
export const SUPPLIED_FORUM_MEMBERS = [
  { forumSlug: "education", groupId: "forum-education-2026-28" },
] as const;

/**
 * Short profiles, by person id, shown when a member card opens. null: not supplied yet
 * (<NeedData />). English only; Malayalam pages show the English text.
 */
export const SUPPLIED_PROFILES: Readonly<Record<string, string | null>> = {
  "shemily-p-john":
    "Dr. Shemily P. John is Head of the General Studies Unit at University College of Bahrain.",
  "k-gopinath-menon":
    "Dr. K. Gopinath Menon has been Principal of The New Indian School since 2016. He has 30 years in education, including 18 years as a principal, among them 12 years with the Peevees Group of Schools in Saudi Arabia. He began his career at the B K Birla Centre for Education near Mumbai. He holds an MA in English, an MSc in Psychology, a B.Ed. and a Doctorate in Education, and has worked with CBSE-empanelled agencies on curriculum planning and delivery. His honours include Excellence Awards from Education India, Next Education, Pearson Group, Youreka and CBSE, the Jewel of India Award from the KTK Foundation, and the Bharat Gaurav Puraskar.",
  "anand-r-nair":
    "Dr. Anand R. Nair is Principal of Birla Public School, Qatar, with three decades of experience in higher education and school administration. A postgraduate in commerce, he holds an MPhil and a PhD in Business Logistics Process Modelling from the University of Mumbai. He has served as Vice-Principal and Principal at colleges in Mumbai and the GCC. Recognised for his leadership, team-building and administrative excellence, he is a motivational speaker and researcher, serves on an international editorial board, and supports an NGO educating street children.",
  "v-s-jayakumar":
    "Dr. V. S. Jayakumar is former Professor and Head of the Department of Physics at Mar Ivanios College, Trivandrum. He has been a research guide in physics and Chairman of the Board of Studies, University of Kerala, and is a research professional in molecular physics. He is currently Hon. Secretary of ICOPVS, and is passionately involved in educational excellence initiatives through the WMC Education Forum.",
  "shaiju-david-alfi":
    "Dr. Shaiju D. Alfi is an educator and advocate for human dignity and empowerment. With formal training in Business, Law, Sociology and International Social Work, he combines academic work with action across India and internationally.",
};

/**
 * The Europe Region forum wings' 2026–28 lists on the Women's and Youth Forum pages. The
 * posts are the ones added to region-europe-2026-28-forums; `prefix` is dropped from the
 * supplied position there, as the wing card already names the forum.
 */
export const SUPPLIED_FORUM_WINGS = [
  {
    id: "forum-women-europe-2026-28",
    title: "Europe Region Women’s Forum",
    shownOn: "forum-women",
    bodyId: "forum-women-europe",
    prefix: "Women’s Forum ",
  },
  {
    id: "forum-youth-europe-2026-28",
    title: "Europe Region Youth Forum",
    shownOn: "forum-youth",
    bodyId: "forum-youth-europe",
    prefix: "Youth Forum ",
  },
] as const;

/** The body that holds honorary posts appointed by the Global Council (Global Goodwill Ambassador). */
export const HONORARY_BODY = {
  id: "global-honorary",
  name: "Other Appointed / Honorary Roles",
  parentId: "global-council",
} as const;

/** Brampton Province, added by WMC in November 2026. Unknown values stay empty or null. */
export const BRAMPTON = {
  name: "Brampton Province",
  short: "Brampton",
  region: "america",
  country: "Canada",
  aliases: ["brampton"],
  /** Inserted after this province in the list. */
  after: "ontario",
} as const;

const P = (slug: string) => ({ bodyId: `province-${slug}`, groupId: `province-${slug}-2026-28` });
const EUROPE = { bodyId: "region-europe", groupId: "region-europe-2026-28" };
const EDUCATION = { bodyId: "forum-education", groupId: "forum-education-2026-28" };

export const SUPPLIED_APPOINTMENTS: SuppliedAppointment[] = [
  // Brampton Province (new)
  { name: "Sunilkumar Sankunny", position: "Chairman", ...P("brampton") },
  { name: "Bindu Sunil", position: "President", ...P("brampton") },
  { name: "Sumi Raj", position: "Secretary", ...P("brampton") },
  { name: "Joys Augustine", position: "Treasurer", ...P("brampton") },
  // Ireland Province
  { name: "Roy Mathew Perayil", position: "Chairman", seat: "Chairperson", ...P("ireland") },
  { name: "George Purappanthanam", position: "Secretary", seat: "Secretary", ...P("ireland") },
  { name: "Cyril Thengumpallil", position: "Treasurer", seat: "Treasurer", ...P("ireland") },
  // German Province
  { name: "Babu Elambasseril", position: "Chairman", seat: "Chairperson", ...P("german") },
  { name: "Jens Kumpiluvelil", position: "Secretary", seat: "Secretary", ...P("german") },
  { name: "Rhythwik Muthachikandy", position: "Treasurer", seat: "Treasurer", ...P("german") },
  // Sussex Province (President Jeena John is already in the reference)
  { name: "Rakesh D Nair", position: "Chairman", seat: "Chairperson", ...P("sussex") },
  { name: "Jeena John", position: "President", seat: "President", ...P("sussex") },
  { name: "Subin Philip", position: "Secretary", seat: "Secretary", ...P("sussex") },
  { name: "Maria Varghese", position: "Treasurer", seat: "Treasurer", ...P("sussex") },
  // Baden-Württemberg Province
  {
    name: "Rajesh Sivathanu Pillai",
    position: "Chairman",
    seat: "Chairperson",
    ...P("baden-wurttemberg"),
  },
  { name: "Dhanesh Krishna", position: "President", seat: "President", ...P("baden-wurttemberg") },
  { name: "Thomson Kaipada", position: "Secretary", seat: "Secretary", ...P("baden-wurttemberg") },
  {
    name: "Anson Jose Chakiyath",
    position: "Treasurer",
    seat: "Treasurer",
    ...P("baden-wurttemberg"),
  },
  // UK Province
  { name: "Saibin Palatty", position: "Chairman", seat: "Chairperson", ...P("uk") },
  { name: "Babu Thottapilly", position: "President", seat: "President", ...P("uk") },
  { name: "Sruthy Gomez", position: "Secretary", seat: "Secretary", ...P("uk") },
  { name: "Rahul Manoharan", position: "Treasurer", seat: "Treasurer", ...P("uk") },
  // Belfast Province
  { name: "Anil Paul Kunnakattu", position: "Chairman", seat: "Chairperson", ...P("belfast") },
  { name: "Pradeep Joseph", position: "President", seat: "President", ...P("belfast") },
  { name: "Joby George", position: "Secretary", seat: "Secretary", ...P("belfast") },
  { name: "Sunny Kattappana", position: "Treasurer", seat: "Treasurer", ...P("belfast") },
  // UK North West Province
  {
    name: "Lidheshraj Thomas",
    position: "Chairman",
    seat: "Chairperson",
    note: "Founder Member",
    ...P("uk-north-west"),
  },
  { name: "Sebastian Joseph", position: "President", replaces: "President", ...P("uk-north-west") },
  { name: "Simon Mathew", position: "Secretary", seat: "Secretary", ...P("uk-north-west") },
  { name: "Sajith Thomas", position: "Treasurer", seat: "Treasurer", ...P("uk-north-west") },
  // Europe Region
  { name: "Raju Kunnakattu", position: "Vice Chairman", ...EUROPE },
  { name: "Antony Thevarpadam", position: "Vice Chairman", ...EUROPE },
  { name: "Johnson Thengumpallil", position: "Vice Chairman", ...EUROPE },
  { name: "Thomas Arambankudy", position: "Vice President", ...EUROPE },
  { name: "George Kurian Kollamparambil", position: "Vice President", ...EUROPE },
  { name: "Deepu Sreedhar", position: "Vice President", ...EUROPE },
  { name: "Jaison Joseph", position: "Associate Secretary", ...EUROPE },
  {
    name: "James Mathew",
    personId: "james-mathew-europe",
    position: "Associate Treasurer",
    ...EUROPE,
  },
  // Europe Region Women's and Youth Forums
  {
    name: "Liya Cherian",
    position: "Women’s Forum President",
    bodyId: "forum-women-europe",
    groupId: "region-europe-2026-28-forums",
  },
  {
    name: "Amaya Sony",
    position: "Women’s Forum Secretary",
    bodyId: "forum-women-europe",
    groupId: "region-europe-2026-28-forums",
  },
  {
    name: "Paul Varghese",
    position: "Youth Forum President",
    bodyId: "forum-youth-europe",
    groupId: "region-europe-2026-28-forums",
  },
  {
    name: "Alrin Regi",
    position: "Youth Forum Secretary",
    bodyId: "forum-youth-europe",
    groupId: "region-europe-2026-28-forums",
  },
  // Honorary (18 November 2026)
  {
    name: "Andrew Pappachen",
    position: "Global Goodwill Ambassador",
    bodyId: "global-honorary",
    groupId: "global-honorary-2026-28",
  },
  // Kerala Council
  {
    name: "Lissy Biju",
    position: "Treasurer",
    seat: "Treasurer",
    bodyId: "kerala-council",
    groupId: "kerala-council-2026-28",
  },
  // Cork Ireland Province (17 November 2026)
  { name: "Jacob Varghese", position: "Secretary", ...P("cork-ireland") },
  // Frankfurt Province (17 November 2026; President Benesh Joseph is already in the reference)
  {
    name: "George Joseph Choorapoykayil",
    position: "Chairman",
    seat: "Chairperson",
    ...P("frankfurt"),
  },
  { name: "Manoj Cherian", position: "Secretary", seat: "Secretary", ...P("frankfurt") },
  { name: "Thomas Johny Devasia", position: "Treasurer", seat: "Treasurer", ...P("frankfurt") },
  // Sharjah Province (23 November 2026; President Jeeja Kishan is already in the reference)
  { name: "Roy Simon", position: "Chairman", seat: "Chairperson", ...P("sharjah") },
  { name: "Mansoor Rasic", position: "Secretary", seat: "Secretary", ...P("sharjah") },
  { name: "Georgy Mohan", position: "Treasurer", seat: "Treasurer", ...P("sharjah") },
  // Florida Province (22 November 2026; President Reshma Puthan is already in the reference)
  { name: "Solomon Dallas", position: "Chairman", seat: "Chairperson", ...P("florida") },
  { name: "Sony Kannottuthara", position: "Secretary", seat: "Secretary", ...P("florida") },
  { name: "Renji Joseph", position: "Treasurer", seat: "Treasurer", ...P("florida") },
  { name: "Regimon Antony", position: "Vice Chairman", ...P("florida") },
  { name: "Sunny Kaithamattom", position: "Vice President", ...P("florida") },
  { name: "Hinduja Nair", position: "Joint Secretary", ...P("florida") },
  { name: "Biju Thomas", position: "Joint Treasurer", ...P("florida") },
  // North Texas Province (24 November 2026; President Ancy Thalachelloor is already in the reference)
  { name: "Suku Varghese", position: "Chairman", seat: "Chairperson", ...P("north-texas") },
  { name: "Smita Joseph", position: "Secretary", seat: "Secretary", ...P("north-texas") },
  { name: "Cyril Cherian", position: "Treasurer", seat: "Treasurer", ...P("north-texas") },
  // Philadelphia Province (26 November 2026; President Ninan Mathai is already in the reference)
  { name: "Aji Panicker", position: "Chairperson", seat: "Chairperson", ...P("philadelphia") },
  { name: "Lukose Mathew", position: "General Secretary", seat: "Secretary", ...P("philadelphia") },
  { name: "Mariamma George", position: "Treasurer", seat: "Treasurer", ...P("philadelphia") },
  { name: "Alice Attupuram", position: "Vice Chairperson", ...P("philadelphia") },
  { name: "Jessy Mathew", position: "Vice Chairperson", ...P("philadelphia") },
  { name: "Thomaskutty Varghese", position: "Vice President", ...P("philadelphia") },
  { name: "Jose Attupuram", position: "Vice President", ...P("philadelphia") },
  { name: "Shibu Mathew", position: "Joint Secretary", ...P("philadelphia") },
  { name: "Jithin Jay", position: "Joint Treasurer", ...P("philadelphia") },
  { name: "Thomas Daniel", position: "Auditor", ...P("philadelphia") },
  { name: "Sujish Thomas Jacob", position: "Accountant", ...P("philadelphia") },
  { name: "James Peter", position: "PRO", ...P("philadelphia") },
  { name: "Nirmala Thomaskutty", position: "Women Forum Chairperson", ...P("philadelphia") },
  { name: "Leethu Jithin", position: "Women Forum Secretary", ...P("philadelphia") },
  { name: "Angelin Mathew", position: "Youth Forum Secretary", ...P("philadelphia") },
  { name: "Dhan Thomas", position: "Youth Forum Coordinator", ...P("philadelphia") },
  { name: "Shyla Rajan", position: "Program Coordinator", ...P("philadelphia") },
  {
    name: "Thankachen Samuel",
    position: "Program Coordinator (Hospitality)",
    ...P("philadelphia"),
  },
  { name: "Achamma Thomas", position: "Food Coordinator", ...P("philadelphia") },
  { name: "Babu Varghese", position: "Food Coordinator", ...P("philadelphia") },
  { name: "Benny Mathew", position: "Media & Tour Coordinator", ...P("philadelphia") },
  { name: "Siju Sada", position: "IT Coordinator", ...P("philadelphia") },
  { name: "George Jacob", position: "Charity Coordinator", ...P("philadelphia") },
  { name: "Prasad Baby", position: "Reception", ...P("philadelphia") },
  // Middle East Region and provinces (2 December 2026)
  {
    name: "Chandra Pratap",
    position: "Region Secretary",
    replaces: "Region Secretary",
    place: null,
    bodyId: "region-middle-east",
    groupId: "region-middle-east-2026-28",
  },
  { name: "Baiju K S", position: "Chairman", seat: "Chairperson", ...P("dubai") },
  { name: "Saranya Unnikrishnan", position: "Secretary", seat: "Secretary", ...P("dubai") },
  { name: "Sijo Jose", position: "Treasurer", seat: "Treasurer", ...P("dubai") },
  { name: "Shaji DR", position: "Chairman", seat: "Chairperson", ...P("ajman") },
  { name: "Keny Dsilva", position: "Secretary", seat: "Secretary", ...P("ajman") },
  { name: "B Kiran", position: "Treasurer", seat: "Treasurer", ...P("ajman") },
  { name: "Ramesh K Achuthan", position: "Chairman", seat: "Chairperson", ...P("umm-al-quwain") },
  { name: "Lijesh Sahadevan", position: "Secretary", seat: "Secretary", ...P("umm-al-quwain") },
  { name: "Navab Menath", position: "Treasurer", seat: "Treasurer", ...P("umm-al-quwain") },
  { name: "Shabu Mustafa", position: "Chairman", seat: "Chairperson", ...P("fujairah") },
  { name: "Sirajudeen", position: "Secretary", seat: "Secretary", ...P("fujairah") },
  { name: "Bahas Hussain", position: "Treasurer", seat: "Treasurer", ...P("fujairah") },
  { name: "Binoy Meenadom", position: "President", replaces: "President", ...P("fujairah") },
  { name: "Unnikrishnan V A", position: "Chairman", seat: "Chairperson", ...P("ras-al-khaimah") },
  { name: "Vivek Pillai", position: "Secretary", seat: "Secretary", ...P("ras-al-khaimah") },
  { name: "Boban Thomas", position: "Treasurer", seat: "Treasurer", ...P("ras-al-khaimah") },
  { name: "Anil Placheril", position: "President", replaces: "President", ...P("ras-al-khaimah") },
  { name: "Raghu Prakasan", position: "Chairman", seat: "Chairperson", ...P("bahrain") },
  { name: "Vijesh Kondedath", position: "Secretary", seat: "Secretary", ...P("bahrain") },
  { name: "Usha Suresh", position: "Treasurer", seat: "Treasurer", ...P("bahrain") },
  // Education Forum members 2026–28 (2 December 2026). `place` is the card's one-line title;
  // null: not supplied (<NeedData />). Dr. Shemily P. John is the forum's President 2026–28
  // (WMC, 3 December 2026): her card shows the post.
  {
    name: "Dr. Shemily P. John",
    position: "President",
    place: "Head of General Studies Unit, University College of Bahrain",
    ...NOT_ON_COUNCIL,
    ...EDUCATION,
  },
  {
    name: "Dr. K. Gopinath Menon",
    position: "Member",
    place: "Principal, The New Indian School",
    ...EDUCATION,
  },
  {
    name: "Dr. Anand R. Nair",
    position: "Member",
    place: "Principal, Birla Public School, Qatar",
    ...EDUCATION,
  },
  {
    name: "Dr. V. S. Jayakumar",
    position: "Member",
    place:
      "Former Professor & Head, Department of Physics, Mar Ivanios College, Trivandrum; Hon. Secretary, ICOPVS",
    ...EDUCATION,
  },
  {
    name: "Dr. Shaiju D. Alfi",
    position: "Member",
    place: "Academic | Legal Luminary | Global Leader",
    ...EDUCATION,
  },
  // Forum office bearers 2026–28 (WMC, 3 December 2026), in the forum page's Leadership box.
  {
    name: "Johnson Baby",
    position: "President",
    place: "Umm Al Quwain, Middle East",
    bodyId: "forum-nrk",
    groupId: "forum-nrk-2026-28",
    ...NOT_ON_COUNCIL,
  },
  {
    name: "Amaldev O.K",
    position: "Secretary",
    bodyId: "forum-nrk",
    groupId: "forum-nrk-2026-28",
    ...NOT_ON_COUNCIL,
  },
  {
    name: "Dr. Bibin Baby",
    position: "President",
    place: "UK",
    bodyId: "forum-health-medical",
    groupId: "forum-health-medical-2026-28",
    ...NOT_ON_COUNCIL,
  },
  {
    name: "Sooraj Lal T.S.",
    position: "President",
    place: "Dubai Province, Middle East",
    bodyId: "forum-art-culture",
    groupId: "forum-art-culture-2026-28",
    ...NOT_ON_COUNCIL,
  },
  // The same seat as her Members card above (one post, two lists).
  {
    name: "Dr. Shemily P. John",
    position: "President",
    place: "Bahrain",
    bodyId: "forum-education",
    groupId: "forum-education-2026-28-office-bearers",
  },
];
