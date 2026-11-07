# WMC reference audit: routes, data files, conflicts

## Context
Before building anything, the user asked for an audit of `reference/` covering (a) every route in the old hash router and the path URL it should become, (b) every data file in `reference/assets/` and the content types in it, and (c) anything in the mockup that conflicts with CLAUDE.md. No code is written. This file is the deliverable. The route table becomes `src/lib/legacy-hash-map.ts` and the route tree; the data inventory drives `scripts/extract-content` and `src/lib/schemas/`.

Sources read: CLAUDE.md, `reference/WMC Project Knowledge Base.md`, the router in `WMC Landing Page.dc.html` (`routeFromHash` / `openFromHash`, lines 2434–2465), the `sync()` hash parser in each sub-page, `assets/seo/pages.js` (the mockup's own hash-to-path table), `assets/seo/_redirects` and `migration.js`, and every data file in `assets/`.

Audit date: 7 November 2026. Below the decisions, the report is kept as originally written. Where it says "decision needed", the decisions below apply.

## Decisions (7 November 2026)

1. **Old home-page hashes** (`#council`, `#regions` and the rest) keep scrolling to the section on the home page. They are not redirected.
2. **One canonical URL per page.** `/impact` is canonical, with projects at `/impact/[slug]`, and `/projects` redirects to `/impact`. `/global-network` is the directory page, and `/global-network/directory` redirects to it. Every other variant (old hashes, old `_redirects` targets, `pages.js` paths) redirects to the canonical URL. The full mapping is in [route-map.md](route-map.md).
3. **Track my enquiry is hidden in Phase 1.** Forms show a client-generated reference `WMC-ENQ-2026-XXXXXX` (random, not sequential) and include it in the submission sent through the form adapter (`src/lib/forms/submit.ts`). Newsletter sign-up goes through the same adapter with the consent checkbox. There is no double opt-in until Phase 2.
4. **Em-dashes are removed everywhere, articles included.** Only punctuation changes, never the author's words. Each occurrence and its replacement is listed in [content-inventory.md](content-inventory.md).
5. **Names** follow this priority: official 2026–28 poster, then WMC-confirmed facts in the knowledge base, then `handover.json`, then the Souvenir. Every variant and the chosen spelling is in [name-conflicts.md](name-conflicts.md). Anything the rule can't settle is marked "Ask WMC".
6. **Fact conflicts** use what the current site shows: 46 provinces, 30+ countries, 19 projects in 8 themes. Where the other figures come from is in [content-inventory.md](content-inventory.md).
7. **Content clean-up at extraction:** remove Souvenir page citations, replace "TBC" with `<NeedData />`, delete "verification in progress" strings, and delete the "Not on the official 2026–28 poster" label.
8. **CLAUDE.md** now points to the real knowledge base file name, `reference/WMC Project Knowledge Base.md`.

## Decisions, second round (7 November 2026)

9. **Projects:** show all 28. The hard-coded "19" label is removed.
10. **Counts rule** (now in CLAUDE.md): never hard-code a count anywhere on the site. Every count is computed from the data.
11. **Name ranking, corrected** (now in CLAUDE.md, applied in [name-conflicts.md](name-conflicts.md)). For 2026–28 roles: poster > 2026–28 lists in the mockup > handover > Souvenir. For 2024–26 and older roles: handover > Souvenir. Never shorten a name; if sources differ only because one is the fuller form, keep the fuller form.
12. **Open questions don't block the build.** The site uses the spelling it shows now until WMC answers [questions-for-wmc.md](questions-for-wmc.md).
13. **Map pins** for Sussex, Pune and Al Ain use public coordinates; the source is recorded in [content-inventory.md](content-inventory.md).
14. **Unsubscribe** goes through the same form adapter.
15. **Editor:** `.vscode/settings.json` opens `reference/` read-only, so no formatter or save action can change it.

## Decisions, third round (7 November 2026)

16. **Final name rule** (CLAUDE.md, applied in [name-conflicts.md](name-conflicts.md)):
    1. Explicitly WMC-confirmed facts in the knowledge base win over everything.
    2. 2026–28 roles: official poster, exactly as printed > 2026–28 lists in the mockup > handover > Souvenir.
    3. 2024–26 and older roles: handover > Souvenir.
    4. "Never shorten" only decides between sources at the same level, never against a higher one.

    As a result: Prof. Lalitha Mathew, Gregory Medayil and Sasikumar Nair follow the poster, and Dr. T.N. Seshan IAS stands.
17. **Stats rule:** "30+" countries is a stated figure, not a computed count. Organisation figures WMC publishes live in `src/content/stats.json` with a `source`, and are read through the data layer. The counts rule applies only to counts of records we hold.

## Change of approach (7 November 2026)

This replaces decisions 5, 6, 10, 11, 12, 13 and 16, and the content parts of decision 7.

18. **The reference website is the source of truth.** It is rebuilt as it is. Content, names and figures follow the reference site exactly as it displays them.
19. **Same person spelled differently** in two places on the reference: use the spelling from the 2026–28 leadership section. The cases are listed in [content-inventory.md](content-inventory.md), section 2.
20. **Only these changes are allowed:** remove em-dashes; remove Souvenir page citations; replace "TBC", "verification in progress" and "Not on the official 2026–28 poster" with `<NeedData />`; leave out the staff tools and test logins; compute the projects count from the data (28).
21. **Figures:** `src/content/stats.json` holds the figures exactly as the reference displays them (years 31, Regional Councils 6, provinces 46, countries 30+, Units in Kerala 15+, members "Need data from WMC", conferences 15).
22. **Map pins** come from the reference as displayed. The Wikipedia coordinates are no longer used.
23. [name-conflicts.md](name-conflicts.md) and [questions-for-wmc.md](questions-for-wmc.md) are parked: kept for reference, not used for the build.

24. **Approved readings:** Joseph Gregory Medayil and both A.M. Shareef spellings stay as displayed; Units in Kerala 15+; 46 provinces; no Global Network map pins for Sussex, Pune and Al Ain.
25. **Prototype leftovers are removed** (added to the allowed changes in CLAUDE.md): the "probably Maldives" note goes from the territory text, the no-results page shows the visitor's own search term instead of "karunya 1994", and the SEO descriptions say "30+ countries" to match the pages.

Unchanged: the route map and redirects (decisions 1 and 2), the Phase 1 form handling (decision 3, including Track my enquiry hidden and unsubscribe through the adapter), and the editor setting (decision 15).

---

## (a) Hash routes and new paths

How the old router works: `routeFromHash` matches a prefix to pick a view (one of 16 page components). Each page then reads the rest of the hash in its own `sync()`. Any hash that matches nothing falls back to Home and scrolls to the element with that id.

Basis for the new paths: `assets/seo/pages.js` already gives a path for 56 hashes, and the mockup wins under CLAUDE.md. Where pages.js only has a template path (for example `/global-network/europe` for every region), I've proposed a dynamic route. Slugs are taken from `_redirects` wherever an old-site 301 already points at them. **Proposed** marks a path that is not in the mockup. Every path below also exists under `/ml/...`.

### Home and global overlays (`WMC Landing Page.dc.html`)
| Old hash | New path | Notes |
|---|---|---|
| `#top`, empty | `/` | |
| `#about` `#council` `#regions` `#forums` `#projects` `#journey` `#news` `#events` `#join` `#finder` `#faq` `#helpdesk` `#newsletter` | stay as anchors on `/` (`/#council` etc.) | These are real section ids on the home page. pages.js also maps them to pages (`#council`→`/governance`, `#regions`→`/global-network`, `#projects`→`/projects`, `#journey`→`/history`, `#join`→`/get-involved`, `#helpdesk`→`/contact`, `#faq`→`/faq`). **Decision needed:** scroll on home (recommended, matches mockup behaviour) or redirect. |
| `#prov` `#nl` `#ftzz` `#wmc-loader` | none | Internal ids only (province picker, newsletter form, loader). |
| `#enquiry-membership` | `/get-involved/membership` | The mockup already rewrites these five to `#gi-*`. |
| `#enquiry-province` | `/get-involved/start-a-province` | Proposed slug |
| `#enquiry-volunteer` | `/get-involved/volunteer` | Proposed |
| `#enquiry-partner` | `/get-involved/partner` | Proposed |
| `#enquiry-support` | `/get-involved/support-a-project` | Proposed |
| `#enquiry`, `#enquiry-general`, `#enquiry-event` | enquiry dialog on the current page (no route) | Legacy hash opens the dialog. Optional deep link `/contact?topic=event`. |
| `#search` | `/search` | Proposed. Pagefind results page. The empty state is `#lg-noresults`. |
| `#login` | none, redirect to `/` | Member login placeholder (auth is out of scope). |
| `#privacy` `#terms` `#a11y` | `/privacy` `/terms` `/accessibility` | Used in `SEARCH_INDEX` but not handled by the router, so they currently fall through to Home. |
| `#desk` `#cms` `#launch` | not ported, redirect to `/` | Staff prototypes. |

### By-Laws reader (`WMC By-Laws.dc.html`)
| Old hash | New path |
|---|---|
| `#bylaws`, `#top-of-bylaws` | `/governance/by-laws` |
| `#art-I` … `#art-XXIII`, `#art-IV-s-II` (article/section ids from `bylaws-data.js`) | `/governance/by-laws#art-iv-s-ii` (anchor kept, lowercase) |

### About (`#about-*`)
| `#about-story` | `/about/our-story` (and `/about` resolves to it) |
|---|---|
| `#about-objectives` | `/about/objectives-and-values` |
| `#about-founders` | `/about/founders` |
| `#about-identity` | `/about/who-we-are` |

### Governance (`#gov-*`)
| `#gov-chart` | `/governance/structure` |
|---|---|
| `#gov-leaders` | `/governance/leadership` (`/governance` resolves here; pages.js gives `/governance` the "Global Council 2026–28" H1) |
| `#gov-past` | `/governance/past-leadership` |
| `#gov-dallas` | `/governance/dallas-2026-committee` |
| `#gov-elections` | `/governance/elections` |
| `#gov-nec` | `/governance/election-commission` |
| `#gov-advisory` | `/governance/advisory-board` |
| `#gov-bylaws` | `/governance/by-laws-versions` (pages.js). This is the version/download tab, separate from the reader. |

### Global Network (`#net-*`, regions and provinces are held in component state, not in the hash)
| `#net-directory` | `/global-network` (pages.js also lists `/global-network/directory`; recommend one canonical) |
|---|---|
| `#net-region` (+ selected region) | `/global-network/[region]` with 6 slugs: `america`, `europe`, `middle-east`, `india`, `far-east-australia`, `africa` |
| Kerala Council (inside the India region) | `/global-network/india/kerala-council` (from `_redirects`) |
| `#net-province` (+ selected province) | `/global-network/[region]/[province]`, 46 pages. Slugs come from `_redirects` where they exist (`north-texas`, `philadelphia`, `dammam`, `al-ain`, `ras-al-khaimah`…); otherwise they are slugified from `wmc-finder.js` names (`german`, `uk-north-west`, `cork-ireland`, `baden-wurttemberg`, `dadra-and-nagar-haveli-and-daman-and-diu`, `south-kerala`…). |
| `#net-find` | `/find` |

### Forums (`#forum-*`)
| `#forum-index` | `/forums` |
|---|---|
| `#forum-women` `#forum-youth` `#forum-education` `#forum-nrk` `#forum-legal` `#forum-business` `#forum-tourism` | `/forums/{same key}` |
| `#forum-health` | `/forums/health-medical` (slug from `_redirects`) |
| `#forum-arts` | `/forums/art-culture` (slug from `_redirects`) |

### Our Impact (`#impact-*`)
| `#impact-index` | `/impact` (pages.js also has `/projects` for the home section, and the sitemap lists `/projects`; recommend `/projects` → 301 `/impact`) |
|---|---|
| `#impact-theme-{welfare, housing, education, women, health, culture, environment, networks}` | `/impact/themes/{key}` (proposed) |
| `#impact-project-{karunya, altius, mangalyam, poonthura, ihmf, sharjah}` (the only 6 with a `DETAIL` page) | `/impact/{slug}`, e.g. `/impact/karunya-bhavanam` (pages.js) |
| `#impact-project` (bare, from home) | `/impact/karunya-bhavanam` |

### News & Media (`#media-*`)
| `#media-news` | `/news` |
|---|---|
| `#media-press` | `/news/press-coverage` |
| `#media-article-{n1…n15}` | `/news/{yyyy}/{slug-from-title}` (pattern from `_redirects`) |

### History (`#hist-*`)
| `#hist-milestones` | `/history` |
|---|---|
| `#hist-conferences` | `/history/conferences` |
| `#hist-anniversary` | `/history/anniversary-archives` |
| `#hist-m-{founding, first-province, journal, dingden, gibs, altius, split, gc2016, ihmf, youth, trademark, tvm2024, anniv30, india2026, dallas}` | `/history/milestones/{id}` (proposed) |
| `#hist-c-{1995 … 2026}` (15 years) | `/history/conferences/{year}` (proposed; `_redirects` uses `/history/2026-dallas` instead, see conflicts) |

### Events (`#ev-*`)
| `#ev-upcoming` | `/events` |
|---|---|
| `#ev-past` | `/events/past` |
| `#ev-page-{id}` (only `dallas-2026` exists) | `/events/dallas-2026` |

### Resources (`#res-*`)
| `#res-gallery` | `/resources/photos` |
|---|---|
| `#res-video` | `/resources/videos` |
| `#res-publications` | `/resources/publications` |
| `#res-articles` | `/resources/articles`; the in-page reader becomes `/resources/articles/[slug]` (proposed, 23 pages) |

### Get Involved (`#gi-*`)
| `#gi-membership` | `/get-involved/membership` |
|---|---|
| `#gi-province` | `/get-involved/start-a-province` |
| `#gi-ambassador` | `/get-involved/ambassador` |
| `#gi-volunteer` | `/get-involved/volunteer` |
| `#gi-partner` | `/get-involved/partner` |
| `#gi-support` | `/get-involved/support-a-project` |
| (index, `#join`) | `/get-involved` |

### Contact (`#ct-*`; the hash may carry `?query`)
| `#ct-contact` | `/contact` |
|---|---|
| `#ct-track` | `/contact/track` |
| `#ct-faq` | `/faq` |
| `#ct-newsletter` | `/newsletter` |
| `#ct-unsubscribe` | `/newsletter/unsubscribe` (proposed) |

### Legal and system (`#lg-*`; any unknown key shows 404)
| `#lg-privacy` `#lg-terms` `#lg-accessibility` `#lg-cookies` | `/privacy` `/terms` `/accessibility` `/cookies` |
|---|---|
| `#lg-404` | `not-found` page (`404.html` in the static export) |
| `#lg-500` | error boundary page |
| `#lg-maintenance` | `/maintenance` (noindex, not linked) |
| `#lg-noresults?q=` | empty state of `/search?q=` |

---

## (b) Data files in `reference/assets/`

### Content data (feeds `src/content/` through `scripts/extract-content`)
| File | Global / shape | Content types inside |
|---|---|---|
| `wmc-finder.js` | `WMC_FINDER.provinces` [name, region, country, aliases] ×46; `territory` {region: keyword string} | Province (light), RegionTerritory search terms |
| `wmc-units.js` | `WMC_UNITS`: 52 units keyed by name, `{name, region, type, country, chair, pres, sec, tre, e2628, status, src, ob[[group, role, name, photo]], acts[[text,…]]}` | OrgUnit (Region ×4, Province ×45, Council ×1 Kerala, Forum ×2 Women's), past-term Roles 2024–26, Activities 2024–26, 2026–28 election notes |
| `wmc-network.js` | builds `WMC_NETWORK` from finder + units: `regions` (6: key, name, territory), `provinces` (slug id, council, status, `formed`, prev, acts), `statuses`, `summary`, `ambassadors: []`, `contactFor()` | Region, Province, Status enum, NetworkSummary figures |
| `province-coords.json` | {name: [x%, y%]} ×43 | Map pin positions |
| `wmc-articles.js` | `WMC_ARTICLES` ×23 `{id, title, byline, author, role, lang, kind, paras[[type, text]], words}` | Article (8 EN, 15 ML) |
| `bylaws-data.js` | `WMC_BYLAWS` ×23 `{num, n, title, id, sections[{num, title, id, isEmpty, blocks[{text, isP, isClause, isBullet, mark}]}], search}` | ByLawArticle → Section → Block |
| `bylaws.json` | older version of the same 23 articles `{num, title, intro, sections}` | ByLawArticle (superseded) |
| `impact-p1.json` | 13 rows [id, name, themes[], region, status, desc, src] | Project (early subset of the 28 in `WMC Impact.dc.html`) |
| `handover.json` | IT handover workbook exported as 19 sheets of rows: Read Me, Checklist, Website Corrections, Leadership 2026–28, Past Global 2024–26, Past Chairs & Presidents, Youth Forum, Conference Timeline, History & Milestones, Dallas 2026 Committee, Forums, Regions & Provinces, Regional-Provincial OB (359 rows), Activities 2024–26 (260), Verification Notes, Projects, News Items, Articles, Still Pending | Raw source for People, Roles, Conferences, Milestones, Committees, Forums, Projects, News. Best cross-check source; full of Souvenir page refs. |

### Reference and form data
| `wmc-geo.js` | `WMC_GEO`: countries ×185 {name, dial}, dialCodes, states for 24 countries, `dialFor/getStates/guessCountry` | Country, DialCode, StateList |
|---|---|---|
| `wmc-geo-states.js` | `WMC_GEO_STATES` (182 countries → state list), `WMC_GEO_LABELS` (28 countries → "State"/"Emirate"…) | StateList, label per country |
| `wmc-store.js` | `WMCStore`: `TOPICS` (7), `OWNERS` (13 designation offices), `STATUSES`, `PRIORITIES`, `officeFor(topic, region)` routing; demo seeds with example.com users | EnquiryTopic, office routing (reuse); the rest is a localStorage backend (drop) |

### Malayalam
| `wmc-ml-dict.js` / `ml-dict.json` | 1,048 English→Malayalam pairs, keyed by the full English sentence | Translation strings (seed for `ml.json`) |
|---|---|---|
| `wmc-ml-nav.js` | 52 nav/menu pairs | Translation strings |
| `ml-src.json` | 1,051 English source strings | Translation input list |
| `wmc-ml.js` | runtime engine (`tr`, `apply`, text-node replacement) + "Need data" auto-red flag | Code only, not ported |

### SEO and migration
| `seo/pages.js` | `WMC_SEO.pages` ×56 {hash, path, h1, title, description, priority, freq}; origin, share image | SEO meta per route (basis for part a) |
|---|---|---|
| `seo/migration.js` + `migration-inventory.csv` | 63 rows {old URL, title, kind, decision, new URL, historical, note}; includes related domains | Migration inventory |
| `seo/_redirects`, `redirects-nginx.conf`, `redirects.htaccess` | same 53 old-site 301s in three formats | Redirects (`_redirects` format works on Cloudflare Pages) |
| `seo/sitemap.xml` | 16 URLs | Sitemap (to be regenerated) |
| `seo/robots.txt`, `robots-staging.txt`, `staging-headers.txt` | production/staging robots and noindex header guidance | |

### Working files (not content)
`articles-src.txt` (tagged text of the Souvenir articles docx, source for `wmc-articles.js`), `_forums.txt` (forum write-up, 3 Nov 2026, from `_forums.pdf`), `bylaws.txt` / `bylaws-new.txt` (text of the original and redesigned By-Laws PDFs), `_refs.json` (228 image paths referenced), `_used.json` (209), `_todo.json` (189 images to process), `_nonwebp.json` (32 member photos without WebP).

### Documents
`WMC-By-Laws.pdf` (2 MB, redesigned, the public download), `bylaws.pdf` (original), `provinces.pdf` (official province list), `_forums.pdf`. The Souvenir PDF (63.7 MB) sits in `reference/`, not `assets/`.

### Data that lives inside the `.dc.html` pages, not in `assets/`
The extract script must also pull these: Landing `PRINCIPAL / EXECUTIVE / FORUM_HEADS / HONORARY`, `FORUMS`, `PROJECTS`, `NEWS`, `EVENTS`, journey; Governance past leadership, Dallas committee, NEC, advisory, photo map `PH`; Network regional committees 2026–28 and province presidents 2026–28; Forums `F` (10); Impact `THEMES` (8), `P` (28 projects), `DETAIL` (6); News `SAMPLE_NEWS` (15), `PRESS_ONLINE / SOCIAL / PRINT`; History `M` (15 milestones), `UNDATED`, `CONF` (15), `ANNIV`; Events `SAMPLES` (1); Resources `ALBUMS`, `GX`, `YT` (2), `BIENNIAL`, publications; Contact FAQ (16); Get Involved `ROUTES` (6); Legal page texts.

---

## (c) Mockup vs CLAUDE.md conflicts

### Content rules
1. **Souvenir page citations are shown on screen.** `WMC Impact.dc.html` renders `{{ p.src }}` and `Source: {{ d.src }}`, and all 28 projects carry values like `"PDF p.35, p.189…"`. News items carry `p193` etc. (mapped to "WMC records" before display, so not shown). Must strip on extract.
2. **Em-dashes:** 6 in Landing Malayalam strings, 1 in Get Involved Malayalam, 5 inside the authored articles in `wmc-articles.js`, and in almost every SEO title in `seo/pages.js` ("World Malayalee Council — One community…"), plus migration notes. **Decision needed:** should authored article text be changed too?
3. **Banned labels:** Events shows `'TBC'` as the month when a date is missing. The Landing ML dictionary still has "verification in progress" strings. The Governance NEC card shows the note "Not on the official 2026–28 poster" for Chief NEC James John, which also conflicts with "groupings follow the official poster only". `wmc-network.js` shows an editorial guess in the India territory: `["Mali" as printed in the By-Laws; probably Maldives.]`. `migration.js` notes say "Status to be confirmed" (staff-only).
4. **Leadership outside the poster:** Landing `HONORARY` (Chief NEC, Advisory Board chair, Goodwill Ambassador, three forum presidents) is not on the poster. It isn't rendered as a tab, but it is pushed into the CMS payload. Don't port it as a Global Council group.
5. **Fact conflicts inside the mockup:** pages.js descriptions say "more than 50 countries", while the home page and KB say 30+. The About description mentions "vision", but the Vision is not approved. The KB says 19 projects, but Impact has 28. Province counts: finder 46, units 45 (no Al Ain), map coords 43 (missing Sussex, Pune, Al Ain). Per CLAUDE.md the mockup files win, but these need WMC to confirm.
6. **Name spellings differ between sources:** `Johnson Thalachelloor` (poster) vs `Johnson Thalachellor` (units); `Ancy Thalachalloor` (KB) vs `Ancy Thalachelloor` (units); province names differ across files (`German/Germany`, `UK North West/Northwest UK`, `Mysuru/Mysore`, `Alberta/Southern Alberta`, `Cork Ireland/Cork`, `Baden Württemberg/Baden-Württemberg`); founder "Dr. T.N. Seshan IAS" (WMC-confirmed) vs "N.K. Seshan" (as printed). We need one canonical spelling per person and province.
7. **Contact details:** the office phone `+1 214 684 3449` appears on Contact and Landing; confirm it's an office line, not personal. `wmc-network.js` uses `helpdesk@worldmalayaleecouncil.org`, which is not in the KB's email list (info@, wmcglobalnrk@). The footer social icons link to generic platform homepages (URLs unknown); they should be hidden or shown with `<NeedData />`.
8. **Placeholders:** `name@example.com` input placeholders (fine), and a demo search default `'karunya 1994'` on the no-results page (remove).

### Scope (Phase 1 is frontend only)
9. Staff links in the utility bar and footer: Helpdesk `#desk`, Operations `#cms`, Administration, Member login `#login`, Staff sign-in. Test credentials are in the Enquiry Desk and Content Studio. Drop all of it.
10. **Track my enquiry, reference numbers `WMC-ENQ-2026-NNNNNN`, newsletter double opt-in and unsubscribe** all depend on `wmc-store.js` saving to localStorage. With a third-party form service and no backend, tracking can't work in Phase 1. **Decision needed:** ship `/contact/track` showing a "coming soon" state, or hide it until Phase 2. The same goes for where reference numbers come from.
11. Home text overrides come from Content Studio data in localStorage (`siteText()` / `WMCCms`). Drop this; content comes from `src/lib/data/*`.
12. Language choice is saved in localStorage (`wmc.lang`). It is replaced by `/ml/` paths through next-intl.

### Architecture and stack
13. **URL schemes disagree within the mockup.** `_redirects` / `migration.js` targets (`/global-network/america/philadelphia`, `/forums/art-culture`, `/forums/health-medical`, `/history/2026-dallas`, `/news/2026/<slug>`, `/news/videos`, `/history/office-bearers`, `/media/...`) don't match the page keys (`forum-arts`, `forum-health`, `hist-c-2026`, `res-video`) or the pages.js template paths. Five old-site news articles in `_redirects` don't exist in the mockup's news list (n1–n15), and `/media/*` targets have no route. Part (a) reconciles these; the redirect file must be updated to match.
14. Duplicate paths for one page in pages.js: `/impact` vs `/projects`; `/global-network` vs `/global-network/directory`; `/governance` vs `/governance/leadership`; `/governance/by-laws` vs `/governance/by-laws-versions`.
15. The mockup uses inline styles everywhere and Google Fonts `<link>`s. These become Tailwind tokens and `next/font`. Expected, but no style markup ports one-to-one.
16. The KB colour palette has many shades not in CLAUDE.md's token list (`#B08A29`, `#7C6A3A`, `#D8C79F`, `#E6D9AE`, `#EFE7D4`, `#14231D`, `#33443C`, `#6B7A72`, `#E2307C`, `#A2270F` form errors, amber `#8A4B00/#FDF0DC`, status-badge colours). The KB also has extra breakpoints (≤860/820, ≤480/400/360). Recommend adding them as tokens.
17. The Souvenir viewer is an `<iframe src="WMC-Souvenir-2026.pdf">` using a local file; it becomes an R2 URL. The KB says the PDF isn't in the project, but it is in `reference/` (63.7 MB). YouTube embeds use iframes. No new dependencies are needed for either.
18. Article ids `art-1…art-23` share the `art-` prefix with By-Laws anchors, which the old router sends to the By-Laws view. The legacy map must treat `#art-<roman>` as By-Laws only.

### Docs
19. CLAUDE.md pointed to `reference/WMC_Project_Knowledge_Base.md`, but the file is `reference/WMC Project Knowledge Base.md`. (Fixed 7 November 2026.)
20. The PRD in `uploads/` suggests `/en/` and `/ml/`. CLAUDE.md and the mockup's hreflang use `/` and `/ml/`. Keep CLAUDE.md.

### Other files in `reference/`
`WMC Website Export.dc.html` and `wnfn.html` are identical (the bundle builder). `WMC Website (standalone)….html` is a 31 MB single-file build. `index.html` redirects to the landing page. `google64cc1132b4b76213.html` is the Search Console verification file and should be copied to `public/`. `uploads/` holds the source docs (PRD, step-by-step brief, handover xlsx, articles docx, By-Laws and province PDFs, logo PDF, two screen recordings) and about 400 images.

---

## Next steps (after approval)
- Fix the KB filename reference in CLAUDE.md, or note it.
- Settle the marked decisions: home anchors vs redirects; canonical choice for the duplicate paths; Track-my-enquiry in Phase 1; em-dashes in authored articles; canonical name spellings.
- Write `src/lib/legacy-hash-map.ts` from part (a) and an updated `public/_redirects` from item 13.
- Build `scripts/extract-content` from part (b), stripping page citations, banned labels and em-dashes, and failing on Zod errors.

## Verification
No code yet, so nothing to run. Spot-check method used: router regexes read directly from `WMC Landing Page.dc.html:2434-2465` and each page's `sync()`; counts produced by scripts that only read the files.
