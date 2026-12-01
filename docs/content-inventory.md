# Content inventory

What content the site has, where each piece comes from in the reference site, and the only changes the build makes to it.

Last updated: 9 November 2026 (batch 3: gallery, videos, publications, articles, anniversary archives, FAQ, By-Laws, form data and message files; counts in section 3). File paths are relative to `reference/` unless they start with `src/` or `docs/`.

**Approach:** the reference website is the source of truth. Content, names and figures follow the reference site exactly as it displays them. The only changes allowed are listed in section 4.

---

## 1. Figures

Every figure is shown exactly as the reference site displays it, except the projects count and the Kerala units count, which are computed from the data.

### Figures in `src/content/stats.json`
These are the values the reference displays in the home page's numbers band and the About page's "at a glance" box. The `source` is the source label the reference shows next to the figure (About page), or `null` where it shows none.

| Key | Value as displayed | Source as displayed | Where the reference shows it |
|---|---|---|---|
| `yearsOfService` | 31 | none | Home ("Years of service") |
| `founded` | 3 July 1995 | By-Laws, Articles XVII and XXIII | About |
| `regionalCouncils` | 6 | By-Laws, Article X §I | Home; About shows it as "Six" |
| `provinces` | 46 | 45 provinces plus Al Ain | Home, About, Global Network summary |
| `countries` | 30+ | WMC records | Home, About, Global Network summary |
| `unitsInKerala` | 20, computed | none | Home ("Units in Kerala"), About ("20 named units"). Not stored in `stats.json`: the data layer counts `units` on the Kerala provinces. The reference's "15+" is not used (decided 10 November 2026). |
| `members` | `null` → "Need data from WMC" | none | Home, Global Network summary. The Malayalam home page shows "സ്ഥിരീകരണം നടക്കുന്നു" ("verification in progress") here, which becomes `<NeedData />` (section 4). |
| `globalConferences` | 15 | WMC records | Home; About shows it as "15 (1995–2026)" |

Components read these through the data layer, never by importing the file. Different wording on different pages ("6" / "Six") belongs in the message files, not in `stats.json`.

Not displayed, so not used: `GLANCE_EN` in `WMC Landing Page.dc.html` lists "Provinces worldwide 47", but no template on the reference renders that list.

### Projects: computed, 28
The Impact page lists 28 project records (`P` in `WMC Impact.dc.html`) across 8 themes and shows "All projects 28", counted from the data. The home mega-menu label "Eight themes, 19 projects" is hard-coded and isn't used; wherever the site shows a project count, it is computed from the project data.

<details><summary>The 28 project records</summary>

karunya (Karunya Bhavanam), north-texas-house (Sponsored houses), wayanad (Wayanad Rehabilitation Fund), tsunami (Tsunami rebuild, Alappad), mangalyam (Mangalyam mass wedding), marriage-aid, heart (Paediatric heart surgeries), hospitals (Government hospital upgrades), cancer-rooms (Kozhikode Cancer Hospital rooms), medical-aid, ihmf (International Health & Medical Forum), mobile-hospital, poonthura, mushroom, livelihood (Sewing machines and livelihood distributions), womens-aid (Global Women's Forum aid), navakerala, scholarships, school-support, altius, ramadan (Desert Ramadan grocery kits), stranded (Stranded NRIs flown home), welfare-other, heritage (Malayalee Arts and Cultural Heritage), go-green, harithajeevanam, diaspora (Diaspora support abroad), sharjah (Sharjah Province programme).
</details>

### Other figures in text
- **SEO descriptions** (`<meta name="description">`, Open Graph, Twitter, and `assets/seo/pages.js` for `/` and `/global-network`) say "more than 50 countries". They are changed to "30+ countries" so they match what the pages show (section 4, change 7).
- **Article texts** keep their own figures ("more than 50", "more than fifty"), because they are the authors' words.
- **History:** "delegates from 45+ countries" at Trivandrum 2024 is kept as displayed.

### Map pins
Pin positions are taken from the reference as it displays them:
- **Home page map:** the pins written into `WMC Landing Page.dc.html` (`data-cdot`, positions as left/top percentages). This includes Sussex (49.93, 24.41), Pune (69.92, 45.44) and Al Ain (64.86, 41.72).
- **Global Network map:** `assets/province-coords.json` (43 provinces). The reference has no pins for Sussex, Pune and Al Ain on this map, and that stays as it is.

The Wikipedia coordinates worked out earlier are no longer used.

---

## 2. Name spellings

Names are used exactly as the reference site displays them. When the reference shows **the same person** spelled differently in two places, the spelling from the **2026–28 leadership section** is used everywhere.

What counts as the "2026–28 leadership section": the Global Council 2026–28 (home page and Governance), and the 2026–28 committees on the Global Network page (regional committees, the Kerala Council, province presidents and province committees).

What counts as "the same person": the reference itself treats the two spellings as one person. It either uses one photo for both (its photo lookups map both spellings to one file), or shows the same post in the same body in both terms. Where the reference doesn't show that, each place keeps the spelling it displays.

### A. Same person, spelled the 2026–28 way everywhere
| Use (2026–28 leadership section) | Other spellings the reference displays (replaced) | Evidence it's one person |
|---|---|---|
| Johnson Thalachelloor | Johnson Thalachellor (America Region 2024–26 committee) | America Region President 2024–26 is shown both ways (Impact and Global Network use the 2026–28 spelling) |
| Dr. Jimmy Lonappan Moyalan | Dr Jimmy Lonappan Moyalan (activity text) | Same International Health & Medical Forum role shown both ways |
| Dr. Jero Varghese | Dr Jero Varghese (Middle East 2024–26 committee) | Middle East Region Secretary 2024–26 shown both ways |
| Prof. Lalitha Mathew | Prof. Dr. Lalitha Mathew (Forums, Governance past leadership, home page, Resources) | Same photo |
| Prof. Sam Luke Mannikarottu | Prof. Sam Mannikarottu (2026–28 leadership section and most pages); Sam Luke Mannikarottu (Impact, mass wedding project) | New York Province President shown both ways. WMC, 30 November 2026: shown as "Prof. Sam Luke Mannikarottu"; person id stays `sam-mannikarottu` |
| Sasikumar Nair | Sasikumar R Nair (Governance past leadership, home page, Resources) | Same photo |
| Jithin Aravindakshan | Jithin Aravindhakshan (activity text) | The activity text names him as elected to the global committee |
| Jolly M Padayattil | Jolly M. Padayattil; Jolly Padayattil (Events, Forums, Impact, home page) | Europe Region President 2024–26 shown both ways |
| Johny Kunnumpuram | Johnny Kunnumpuram (America Region 2024–26 committee) | America Region Vice President (Admin) 2024–26 shown both ways |
| Adv. K.V. Sabu | Adv KV Sabu (India Region 2024–26) | Same post in both terms |
| Adv. M.G. Sreejith | Adv MG Sreejith (India Region 2024–26) | Same post in both terms |
| Dr. R.K. Nair | R.K Nair; Dr. R. K. Nair (India Region 2024–26) | Same photo, same post |
| Ginnymon Thomas | Ginnymon V Thomas; Ginnymon V. Thomas (India Region 2024–26) | Same post in both terms |
| Adv. Charles T. David | Adv. Charles T David (India Region report text) | Same post (Associate Secretary 2026–28) |
| K.V. Shaji | K.V Shaji; KV Shaji; KV.Shaji (Central Kerala 2024–26) | Same photo |
| Prasad Kuzhikkala | Prasad Kuzhikala (Kerala Council 2024–26, Resources) | Same photo |
| Dr. Sankar Iyer | Dr. Shankar Iyer; Shankar Iyer (India Region news text, activity text) | Same photo |
| Adv. Asha Paul | Adv Asha Paul (Kerala Council 2024–26) | Same post in both terms |
| Prof. Dr. Benesh Joseph | Benesh Joseph | Same photo |
| Sibin Abraham | Sibin K Abraham (Cork Ireland 2024–26) | Same photo |
| Benoy Kurien Joseph | Benoy Joseph (Alberta 2024–26) | Same post (Alberta President) |
| Jacob Ephrem | Jacob-Ephrem (California 2024–26) | Same post (California President) |
| Jinu M Jacob | Jinu Jacob (2026–28 list) | Same post (Mumbai President). WMC, 19 November 2026: shown as "Jinu M Jacob"; person id stays `jinu-jacob` |
| Georgy Mohan | Mohan George (Sharjah 2024–26) | Sharjah Chairman 2024–26, Treasurer 2026–28. WMC, 23 November 2026: shown as "Georgy Mohan"; person id stays `mohan-george` |
| Reshma Puthan | Reshma Puthen (2026–28 list) | Same post (Florida President). WMC Florida, 22 November 2026: shown as "Reshma Puthan"; person id stays `reshma-puthen` |
| Ancy Thalachelloor | Ancy Thalachalloor (2026–28 list) | Same post (North Texas President); the reference shows "Ancy Thalachelloor" in the Governance Dallas committee and North Texas 2024–26, same photo. WMC, 24 November 2026: shown as "Ancy Thalachelloor"; person id stays `ancy-thalachalloor` |
| A.M. Shareef Anchal | A.M. Shareef (province president card); A. M. Shareef Anchal (activity text) | Same post, same photo (Abu Dhabi President). WMC, 2 December 2026: shown as "A.M. Shareef Anchal" everywhere; person id stays `a-m-shareef` |
| Baiju K S | Baiju K.S. (Middle East Region 2024–26); Baiju KS (activity text) | Middle East Joint Secretary 2024–26, Dubai Chairman 2026–28. Confirmed by the project owner, 2 December 2026; person id stays `baiju-k-s` |
| Shabu Mustafa | Shabu Musthafa (Fujairah 2024–26) | Fujairah President 2024–26, Chairman 2026–28. Confirmed by the project owner, 2 December 2026; person id stays `shabu-musthafa` |
| Unnikrishnan V A | Unnikrishnan (Ras Al Khaimah 2024–26) | Same post (Ras Al Khaimah Chairman). Confirmed by the project owner, 2 December 2026; person id stays `unnikrishnan`. Name fields only: running text with "Unnikrishnan" is not changed |
| Casius C. Issac | Casius (Delhi 2024–26) | Same post (Delhi President) |
| Denson | Denson Chacko (Jeddah 2024–26) | Same post (Jeddah President) |
| Swapnalekha | Swapna Lekha KT (North Kerala 2024–26) | Same post (North Kerala President) |
| Kesavan V | V Kesavan (North Central Kerala 2024–26) | Same post |
| K.A. Varghese | K. A. Varghese (Mysuru 2024–26) | Same post |
| K.N. Sasikumar | Sasikumar N (South Kerala 2024–26) | Same post |
| Saji B Pulimoottil | Saji B. Pulimoottil; Saji Pulimmottil (America Region 2024–26) | Same photo; project decision, 9 November 2026 |
| Babu Thottapilly | Babu Thomas Thottapillil (UK Province President 2026–28) | Same person; WMC leadership update, 16 November 2026 |
| Babu Elambasseril | Babu Elambaseril (German Province Vice Chairman 2024–26) | Same person; WMC leadership update, 16 November 2026 |
| Lidheshraj Thomas | Lidheeshraj Thomas (UK North West Chairman 2024–26); "Lidheeshraj P Thomas" in the update | Same person; WMC leadership update, 16 November 2026 |
| Jose Kumpiluvelil | Jose Kumbiluvelil (Europe Region Secretary 2026–28) | WMC, 21 November 2026: spelled "Jose Kumpiluvelil" everywhere. Same person as the German Province President 2024–26 (project decision, 21 November 2026); person id stays `jose-kumbiluvelil` |

Running text (news items, activity lines) keeps its own titles: for example, "Asha Paul" in an attendee list stays without "Adv.". Only the spelling of the name itself is aligned.

### B. Kept exactly as displayed in each place
The reference doesn't show these as one person, or none of the spellings is in a 2026–28 leadership section:
- **Different posts, not shown as one person:** Gregory Medayil (Global Council 2026–28) / Joseph Gregory Medayil (Governance past leadership 2024–26, Resources); Smitha Sony / Smithamol G. Thomas; Shybu Joseph / Shybu Joseph Kattikatt / Shybu Joseph Kattikkattu; Jayakumar Balakrishna / Jayakumar Balakrishnan; Anil Thalavady / Anil Thalavadi; Babu Thangalathil / Babu Thanglathil.
- **Running text that names no post:** Shalini Binoy (activity text; the Global Council shows Salini Binoy); Dr. P.B. Boss and Dr. P.B. Bose (attendee lists and news text; the Global Council shows Dr. P. B. Boss). "Dr. P.B. Boss" differs only in spacing, so it is linked to the person Dr. P. B. Boss (project decision, 9 November 2026) while the text keeps its own spelling; "Dr. P.B. Bose" is not linked.
- **No 2026–28 entry:** Raju Kunnakkatt / Kunnakkattu / Kunnakattu; Jose Puthusery / Puthussery; George Joseph Choorapoykayil / George Choorapoykayil; Dileep Ravuthar Thamarakkulam / Dileep Ravuthar; Alice Manchery / Mancherry; Chinu / Chinnu Padayattil; Gopala Pillai / Gopal Pillai; Sooraj Lal T.S. / Sooraj Lal.
- **Authored articles** (`wmc-articles.js`) are never changed, so for example "N.K. Seshan" and "E.C.G. Sudarsan" stay in article text, while About and Governance show "Dr. T.N. Seshan IAS" and "E.C.G. Sudarshan" as the reference does.

Background research on all of these (sources outside the reference site) is in [name-conflicts.md](name-conflicts.md), which is parked.

---

## 3. Content types and where they come from

`src/content/` will be built from these. Each type gets a Zod schema in `src/lib/schemas/`.

| Content type | Records | Source in `reference/` |
|---|---|---|
| Person + Role (Global Council 2026–28) | 17 (as displayed: 4 principal, 9 executive, 4 forum office bearers) | `WMC Landing Page.dc.html` (`PRINCIPAL`, `EXECUTIVE`, `FORUM_HEADS`), `WMC Governance.dc.html`. `HONORARY` is not rendered on the reference, so it isn't used. |
| Roles: past global terms | 2024–26 Council plus past Chairs and Presidents | `WMC Governance.dc.html` |
| Roles: regional committees 2026–28 and 2024–26 | 4 regions + Kerala Council | `WMC Global Network.dc.html` (`REG2628`, `IND2628`, `kcCards`, `FORMER2426`); `assets/wmc-units.js` (`ob`) |
| Roles: province presidents 2026–28, committees, previous term | 46 provinces | `WMC Global Network.dc.html` (`PRES2628`, `FULL2628`); `assets/wmc-units.js` |
| Dallas 2026 committee | 22 roles | `WMC Governance.dc.html` |
| Region | 6 | `assets/wmc-network.js` (`REG`) |
| Province | 46 | `assets/wmc-finder.js` + `assets/wmc-units.js` (activities, status) |
| Map pins | home map pins; 43 Global Network pins | `WMC Landing Page.dc.html` (`data-cdot`); `assets/province-coords.json` |
| Forum | 9 forums + IWCC affiliate | `WMC Forums.dc.html` (`F`) |
| Project + Theme | 28 records, 8 themes, 7 with a detail page | `WMC Impact.dc.html` (`P`, `THEMES`, `DETAIL`). The 7th detail page is `womens-aid` (Global Women's Forum aid), slug `global-womens-forum-aid`. |
| News item | 25 | `WMC Landing Page.dc.html` (`NEWS`). The News page is embedded in the home page, which loads this list into the CMS store; the News page then shows these 25 and hides its own `SAMPLE_NEWS` (15). Old ids n1 … n15 map to these items as in route-map table F. |
| Press coverage | 4 online, 5 social, 11 print clippings, 5 topics | `WMC News.dc.html` (`PRESS_ONLINE`, `PRESS_SOCIAL`, `PRESS_PRINT`, `PRESS_TOPICS`). `SAMPLE_PRESS` is demo text and isn't used. |
| Milestone | 15 dated + 5 undated, 5 categories | `WMC History.dc.html` (`M`, `UNDATED`, `CATS`, `MPH`) |
| Conference | 15 | `WMC History.dc.html` (`CONF`, `IMG`, `IMG2`); landmark alt text and journey card text from the home page journey section |
| Anniversary archive | 3 items (2026, 2025, 1995) | `WMC History.dc.html` (`ANNIV`) → `anniversaries.json` |
| Event | 15, each with its own page | `WMC Events.dc.html` (`SAMPLES`) |
| Gallery album / photo | 28 albums, 143 photos | `WMC Resources.dc.html` (`ALBUMS`, `GX`, `TVM24`, `JPH`), `assets/gallery/*`, `assets/x/gallery/*` → `gallery.json` |
| Video | 2 YouTube | `WMC Resources.dc.html` (`YT`) → `videos.json`. The 3-item `VID` list is demo text and isn't used. |
| Publication | Souvenir 2026; Biennial Report 2024–26 (8 sections); 6 list items in 4 groups | `WMC Resources.dc.html` (template, `BIENNIAL`, `pubGroups`) → `publications.json`. Souvenir PDF hosted on R2 (`src/lib/config/files.ts`). |
| Article | 23 (8 English, 15 Malayalam) | `assets/wmc-articles.js` → `articles.json` |
| By-Laws | 23 articles, 81 sections, 431 blocks | `assets/bylaws-data.js` → `bylaws.json`; PDF `assets/WMC-By-Laws.pdf` |
| FAQ | 16 Q&A in 6 groups | `WMC Contact.dc.html` (`FAQ`) → `faq.json` |
| Legal page text | 4 policies | `WMC Legal.dc.html` (as displayed) |
| Stats | 8 figures | `src/content/stats.json` (section 1) |
| Form reference data | 185 countries, 173 dial codes, states for 182 countries | `assets/wmc-geo.js`, `assets/wmc-geo-states.js` → `forms.json` |
| Enquiry topics and office routing | 7 topics, 13 offices; 5 contact categories, 2 designation emails | `assets/wmc-store.js` (`TOPICS`, `OWNERS`, `OFFICES`, `TOPIC_OFFICE`), `WMC Contact.dc.html` (`CATS`, `REGIONS`, `OFFICES`) → `forms.json`. Only the data is ported, not the browser-storage logic. |
| UI strings (Malayalam) | 1,359 messages per language | `assets/wmc-ml-dict.js`, `assets/wmc-ml-nav.js`, home page `EN`/`ML`, `L_EN`/`L_ML`, `DICT_ML`, Get Involved `EN`/`ML`, `assets/wmc-ml.js` rules → `src/messages/en.json` and `ml.json`, keyed by message id. Strings already stored with the content are left out. |

---

## 4. The only changes the build makes (`scripts/extract-content`)

The script copies content out of `reference/` and makes only these changes. `reference/` itself is never edited. Each change is logged so the result can be reviewed.

1. **Remove Souvenir page citations.** Drop `src` on the Impact projects (all 28 hold values like `"PDF p.35, p.189"`) and on the 6 project detail pages, and the page column on news items (`'p193'` etc.). In text, remove patterns such as `Souvenir p.`, `PDF p.`, `(p32)` and "verified against…". The content itself stays.
2. **Replace with `<NeedData />`:**
   - "TBC": the Events page's month label when a date is missing (`WMC Events.dc.html`);
   - "verification in progress", in English and Malayalam ("സ്ഥിരീകരണം നടക്കുന്നു"): for example the Malayalam members figure on the home page, and the project-figure lines in the home page's Malayalam strings;
   - "need data from WMC" inside a longer sentence: stored as a `{needData}` token in the text (for example "Amount {needData}."). Where it stands for a missing field value (a project amount, a date), that field is also stored as `null` in its own property;
   - "Not on the official 2026–28 poster": the note on the Chief NEC card (`WMC Governance.dc.html`). The card itself stays as the reference shows it.
3. **Leave out the staff tools and test logins:** Enquiry Desk, Content Studio, Launch Readiness, the Member login placeholder, staff links in the top bar and footer, the test accounts, and the demo users in `assets/wmc-store.js`.
4. **Compute the projects count** from the data (28). The hard-coded "19" isn't used. **Compute the Kerala units count** from the unit records (20): the India region text lists each Kerala province's named units; they are stored as `units` on the province and counted. The "15+" figure isn't used.
5. **Align spellings of the same person** to the 2026–28 leadership section (section 2A).
6. **Replace em-dashes (—).** Only punctuation changes; the words stay. En-dashes in ranges (2026–28, 21–24 August) are not em-dashes and stay. Every em-dash in the reference's text:

| Where | Text around it | Replace with |
|---|---|---|
| `assets/wmc-articles.js` (English) | "achieving generativity—the drive to contribute…" | `: ` → "generativity: the drive…" |
| `assets/wmc-articles.js` (English) | "social capital—the networks of trust…" | `: ` → "social capital: the networks…" |
| `assets/wmc-articles.js` (English) | "15th Biennial Global Conference 2026—may you have a wonderful time in Dallas" | `; ` → "Conference 2026; may you…" |
| `assets/wmc-articles.js` (Malayalam) | "…ഒരു കൂട്ടായ ശബ്ദം നൽകുക — ഇതായിരുന്നു…" | `: ` |
| `assets/wmc-articles.js` (Malayalam) | "…വാട്ടസ്ആപ്പില്ലാത്ത ദിനങ്ങൾ — അന്ന് ലോകമല…" | `, ` |
| `WMC Landing Page.dc.html` (Malayalam UI) | "…യുവനേതാക്കൾ — കേരളത്തിലും…" | `, ` |
| `WMC Landing Page.dc.html` (Malayalam UI) | "…₹25 ലക്ഷം സ്കോളർഷിപ്പ് — കൗൺസിലിന്റെ ഏറ്റവും വലിയ…" | `, ` |
| `WMC Landing Page.dc.html` (Malayalam UI) | "…സൗജന്യ ഹൃദയ ശസ്ത്രക്രിയ — കേരള കൗൺസിലും…" | `, ` |
| `WMC Landing Page.dc.html` (Malayalam UI, `focusSub`) | "…സേവനം വരെ — ആഗോള മലയാളി സമൂഹത്തി…" | `: ` |
| `WMC Landing Page.dc.html` (Malayalam UI, `projectsSub`) | "…യുവനേതൃത്വം വരെ — WMC-യുടെ പ്രധാന പദ്ധതികൾ" | `: ` |
| `WMC Landing Page.dc.html` (Malayalam UI) | "…ലോകമെമ്പാടും നയിക്കുന്നു — ദിശ നിശ്ചയ…" | `, ` |
| `WMC Get Involved.dc.html` (Malayalam UI, `provinceHelp`) | "…പ്രവിശ്യ തിരഞ്ഞെടുക്കുക — അടുത്തുള്ളതോ…" | `, ` |
| `assets/seo/pages.js` and the page `<title>` | "World Malayalee Council — One community, beyond borders" and the other titles | ` \| ` or `: ` as the separator; the words stay |

The build should fail if any `—` remains in `src/content/` or `src/messages/`.

7. **Remove designer notes, guesses and demo text left over from the prototype; SEO text must match what the page shows.** Known cases:
   - **Region territory (India):** `assets/wmc-network.js` adds `[“Mali” as printed in the By-Laws; probably Maldives.]` after the territory list. The bracketed note is removed and only the confirmed territory is shown, as the By-Laws print it: "India, Srilanka, Mali, Bangladesh, Myanmar, Nepal, Pakistan, Afghanistan, Uzbekistan."
   - **No-results page:** the reference fills in the demo term "karunya 1994" (`WMC Legal.dc.html`). The site shows the visitor's actual search term from `/search?q=`.
   - **SEO descriptions:** "more than 50 countries" becomes "30+ countries" in the home and Global Network descriptions (meta description, Open Graph, Twitter), matching the figure the pages show.

Authors' articles and the By-Laws are checked with their own rule (`AuthoredText` in `src/lib/schemas/resources.ts`): em-dashes, page citations and "Need data from WMC" are refused, but not the placeholder words, because the By-Laws' own text says "pending payment of the Global dues". The extractor also checks that no word in them changes.

Everything else (wording, figures in page text) stays exactly as the reference displays it.

---

## 5. Forms

Phase 1 has no backend, so forms work as decided earlier:
- Every form shows a reference `WMC-ENQ-2026-XXXXXX` made in the browser: six random digits, not a sequence. The reference is included in the payload sent through `src/lib/forms/submit.ts`.
- The membership form says it is a registration of interest, not membership approval. No payment fields.
- Newsletter sign-up and unsubscribe go through the same adapter, with a consent checkbox on sign-up. No double opt-in in Phase 1.
- Track my enquiry is hidden in Phase 1 (see [route-map.md](route-map.md)).
