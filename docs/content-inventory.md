# Content inventory

What content the site has, where each piece comes from, which figures conflict between sources, and the clean-up rules `scripts/extract-content` must apply.

Last updated: 7 November 2026. File paths are relative to `reference/` unless they start with `src/` or `docs/`.

---

## 1. Figures the site shows, and where the other numbers come from

Decision 6: use what the current site shows. The other figures are listed here so they can be checked.

### Provinces: **46** (used)
| Figure | Where it comes from |
|---|---|
| **46** (used) | Home stat, About stat ("45 provinces plus Al Ain"), `assets/wmc-network.js` summary, `assets/wmc-finder.js` (46 records), KB §5.1. These 46 are WMC's official list of 41 plus five more: Sussex (Souvenir p33, p60, "newly inaugurated"), Al Ain (added in the mockup; `assets/seo/migration.js` says it is not on the official list), Coimbatore and Dadra and Nagar Haveli & Daman and Diu (Souvenir office-bearer pages p165, p167), and Pune (India Region report, Souvenir p33). |
| 45 | `assets/wmc-units.js` has 45 province records (the 46 without Al Ain). The Souvenir says "45 provinces" on p17 and p21 (handover sheet 2, row 23). The handover recommended showing "45+". |
| 43 | `assets/province-coords.json` has map pins for 43 provinces: WMC's official list of 41 plus Coimbatore and Dadra and Nagar Haveli & Daman and Diu. **Sussex, Pune and Al Ain have no map coordinates.** Coordinates won't be made up, so those three get no pin until WMC or a source supplies a location. |
| 41 | WMC's official province list, `assets/provinces.pdf` (same as `uploads/List of Provinces.pdf`): America 12, Europe 8, Middle East 12, India 9. |
| 42 | Handover sheet 2, row 23: "42 have pages/reports" in the Souvenir. |
| "more than fifty" | Souvenir p28 ("more than fifty Provincial Councils"); this is the text of article art-1 in `assets/wmc-articles.js`. |

Open item: handover sheet 2, row 18 asks WMC to "confirm Pollachi vs Coimbatore". Both are in the 46.

### Countries: **30+** (used)
| Figure | Where it comes from |
|---|---|
| **30+** (used) | Home stat and the "Our global presence" text ("over 30 countries"), About stat, `assets/wmc-network.js` summary, KB §5.1. Souvenir p28: "over 30 countries" (handover sheet 2, row 22, which recommends keeping 30+). |
| 50+ | `WMC Landing Page.dc.html` meta description, `og:description` and `twitter:description` (lines 266, 275, 285); `assets/seo/pages.js` descriptions for `/` and `/global-network`. The figure comes from the founder's article, Souvenir p41 ("more than 50 countries"), which is article art-2 in `assets/wmc-articles.js`. |
| 45+ | History page and KB §5.1: "delegates from 45+ countries" at Trivandrum 2024. This counts delegates, not member countries, so it is a different fact and stays. |
| 53 | `worldmalayaleecouncilglobal.com`, an unverified site (`assets/seo/migration.js`). Not used. |

Action: the new SEO descriptions say 30+. The article texts keep "more than 50" and "more than fifty" because they are the authors' words.

### Projects: **19 projects in 8 themes**. Needs a decision before building.
| Figure | Where it comes from |
|---|---|
| **19** (used) | Only a fixed label: the home mega-menu "Eight themes, 19 projects" (`WMC Landing Page.dc.html` line 380) and KB §2.2 and §4.7. **No list of 19 projects exists in any file.** |
| 28 | `WMC Impact.dc.html` `P` array: 28 project records across the 8 themes. The Impact page displays "All projects 28" (counted from the data). Handover sheet 15 also has 28 rows, but it groups them differently (for example, hospital work is split into two rows). |
| 13 | `assets/impact-p1.json`: an early subset of the Impact records. |
| 6 | Projects with a full detail page in the mockup (`DETAIL`: karunya, altius, mangalyam, poonthura, ihmf, sharjah). |
| 5 | Home page "Impact and flagship projects" list (`PROJECTS` in `WMC Landing Page.dc.html`). |

**Conflict:** the current site shows "19" in the menu, but the Impact page lists and counts 28. Showing 19 means deciding which 9 to leave out, and nothing in the sources says which. The 28 records are listed below. **Needs your call or WMC's:** which 19, or change the label to match the list.

<details><summary>The 28 records in the Impact page</summary>

karunya (Karunya Bhavanam), north-texas-house (Sponsored houses), wayanad (Wayanad Rehabilitation Fund), tsunami (Tsunami rebuild, Alappad), mangalyam (Mangalyam mass wedding), marriage-aid, heart (Paediatric heart surgeries), hospitals (Government hospital upgrades), cancer-rooms (Kozhikode Cancer Hospital rooms), medical-aid, ihmf (International Health & Medical Forum), mobile-hospital, poonthura, mushroom, livelihood (Sewing machines and livelihood distributions), womens-aid (Global Women's Forum aid), navakerala, scholarships, school-support, altius, ramadan (Desert Ramadan grocery kits), stranded (Stranded NRIs flown home), welfare-other, heritage (Malayalee Arts and Cultural Heritage), go-green, harithajeevanam, diaspora (Diaspora support abroad), sharjah (Sharjah Province programme).
</details>

### Other figures (no conflict to resolve; recorded for completeness)
| Figure | Site shows | Other sources |
|---|---|---|
| Regional Councils | 6 | All sources agree. |
| Units in Kerala | 20 (KB §5.1: 20 named) | Souvenir says "over 15". |
| Members | "Need data from WMC" | Only partial counts: Ajman 92, Riyadh 52, RAK about 120 families (KB §5.1). |
| Global conferences | 15 | All sources agree (handover sheet 7). |

---

## 2. Content types and their sources

`src/content/` will be built from these. Each type gets a Zod schema in `src/lib/schemas/`.

| Content type | Records | Source in `reference/` |
|---|---|---|
| Person + Role (Global Council 2026–28) | 17 per KB §5.2 (16 per handover sheet 3, see [name-conflicts.md](name-conflicts.md)) | `WMC Landing Page.dc.html` (`PRINCIPAL`, `EXECUTIVE`, `FORUM_HEADS`), `WMC Governance.dc.html`, KB §5.2. `HONORARY` is **not** ported as a Global Council group (audit item 4). |
| Roles: past global terms | 17 (2024–26) plus past Chairs and Presidents | `WMC Governance.dc.html`; handover sheets 4 and 5 |
| Roles: regional committees 2026–28 and 2024–26 | 4 regions + Kerala Council | `WMC Global Network.dc.html`; KB §5.3; `assets/wmc-units.js` (`ob`) |
| Roles: province presidents 2026–28, past committees | 46 provinces | `WMC Global Network.dc.html` (`PRES2628` and committees); `assets/wmc-units.js`; handover sheets 11 and 12 |
| Dallas 2026 committee | 22 roles | `WMC Governance.dc.html`; handover sheet 9 |
| Region | 6 | `assets/wmc-network.js` (`REG`) |
| Province | 46 | `assets/wmc-finder.js` + `assets/wmc-units.js` (activities, status) + `assets/province-coords.json` (map pins) |
| Forum | 9 forums + IWCC affiliate | `WMC Forums.dc.html` (`F`); handover sheet 10; `assets/_forums.txt` |
| Project + Theme | 28 records (see §1), 8 themes | `WMC Impact.dc.html` (`P`, `THEMES`, `DETAIL`) |
| News item | 15 | `WMC News.dc.html` (`SAMPLE_NEWS`). The variable is called "sample" but the items are real, sourced news; the word "sample" must not appear on the site. |
| Press coverage | online, social, print lists | `WMC News.dc.html` (`PRESS_ONLINE`, `PRESS_SOCIAL`, `PRESS_PRINT`) |
| Milestone | 15 dated + undated list | `WMC History.dc.html` (`M`, `UNDATED`) |
| Conference | 15 | `WMC History.dc.html` (`CONF`); handover sheet 7 |
| Anniversary archive | | `WMC History.dc.html` (`ANNIV`) |
| Event | 1 (Dallas 2026, past) | `WMC Events.dc.html` (`SAMPLES`) |
| Gallery album / photo | 143+ photos | `WMC Resources.dc.html` (`ALBUMS`, `GX`), `assets/gallery/*` |
| Video | 2 YouTube | `WMC Resources.dc.html` (`YT`) |
| Publication | Souvenir 2026 + others | `WMC Resources.dc.html`; Souvenir PDF hosted on R2 |
| Article | 23 (8 English, 15 Malayalam) | `assets/wmc-articles.js` |
| By-Laws | 23 articles | `assets/bylaws-data.js`; PDF `assets/WMC-By-Laws.pdf` |
| FAQ | 16 Q&A in 6 groups | `WMC Contact.dc.html` |
| Legal page text | 4 policies | `WMC Legal.dc.html` (drafts; final text is "Need data from WMC") |
| Form reference data | countries, dial codes, states | `assets/wmc-geo.js`, `assets/wmc-geo-states.js` |
| Enquiry topics and office routing | 7 topics, 13 offices | `assets/wmc-store.js` (`TOPICS`, `OWNERS`, `officeFor`). Only the data is ported, not the browser-storage logic. |
| UI strings (Malayalam) | about 1,050 | `assets/wmc-ml-dict.js`, `assets/wmc-ml-nav.js` → `src/messages/ml.json` (needs native review) |

---

## 3. Clean-up rules for `scripts/extract-content`

The script applies these while copying content out of `reference/`. `reference/` itself is never edited. Each rule should log what it changed, so the result can be reviewed.

1. **Remove Souvenir page citations.** Drop these fields entirely: `src` on Impact projects (all 28 hold values like `"PDF p.35, p.189"`), `src` on the 6 project detail pages, and the page column on news items (`'p193'` etc.). In free text, remove patterns such as `Souvenir p.`, `PDF p.`, `(p32)`, `p42–45` and "verified against…". The content itself stays.
2. **Replace "TBC" with `null`**, which renders as `<NeedData />`. Known case: the Events page uses `'TBC'` as the month label when a date is missing (`WMC Events.dc.html`). The same goes for the handover's "Pending confirmation" term years (handover sheet 5) and any "to be confirmed", "pending" or "sample" placeholder: `null`.
3. **Delete "verification in progress" strings.** Known cases are in `WMC Landing Page.dc.html`'s Malayalam dictionary: "Amount raised and homes delivered: verification in progress", "Cohort numbers: …", "Villages adopted: …", "Households covered: …", "Surgeries and year: …", and the old impact intro "…shown as verification in progress until confirmed". Delete both the English and the Malayalam entries.
4. **Delete the label "Not on the official 2026–28 poster"** (Chief NEC card, `WMC Governance.dc.html`). Only the label is deleted. Whether the Chief NEC card (James John) belongs on that page under "groupings follow the official poster only" is a separate question for WMC.
5. **Remove editorial guesses.** The India territory text in `assets/wmc-network.js` adds `["Mali" as printed in the By-Laws; probably Maldives.]`. Keep "Mali" as printed and drop the bracketed guess.
6. **Remove demo values.** For example, the no-results search default `'karunya 1994'` in `WMC Legal.dc.html`, and the example.com demo users in `assets/wmc-store.js`.
7. **Normalise names** to the "Use" column in [name-conflicts.md](name-conflicts.md). Names marked "Ask WMC" keep their current spelling until WMC answers. Article text is never changed.
8. **Replace em-dashes (—).** Only punctuation changes; the words stay. En-dashes in ranges (2026–28, 21–24 August) are not em-dashes and stay. Every em-dash in site text:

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
| `assets/seo/pages.js` (all SEO titles) | "World Malayalee Council — One community…" etc. | The titles are rewritten for the new site with ` \| ` or `: ` as separators |

The Malayalam replacements should be checked during the native-language review already planned for the Malayalam strings (KB §8.2). As a final check, the build should fail if any `—` remains in `src/content/` or `src/messages/`.

---

## 4. Forms (decision 3)

- Every form shows a reference `WMC-ENQ-2026-XXXXXX` made in the browser: six random characters, not a sequence. The mockup used digits only; keep digits unless told otherwise. The reference is included in the payload sent through `src/lib/forms/submit.ts`.
- The membership form says it is a registration of interest, not membership approval. No payment fields.
- Newsletter sign-up goes through the same adapter, with a required consent checkbox. No double opt-in in Phase 1.
- Track my enquiry is hidden in Phase 1 (see [route-map.md](route-map.md)).
