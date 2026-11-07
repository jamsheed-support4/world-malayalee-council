# Route map

Each page has exactly one canonical URL. Everything else that pointed at a page redirects to that URL: old mockup hashes, old-site URLs from `reference/assets/seo/_redirects`, and paths from `reference/assets/seo/pages.js`.

Last updated: 7 November 2026. Source: [audit.md](audit.md) part (a), plus the decisions recorded there.

## How to read this

- **Canonical** paths are the English URLs. Every canonical path also exists in Malayalam under `/ml` (for example `/ml/governance/leadership`). `/` is English and `/ml` is Malayalam.
- **Path redirects** (old site and path variants) go in `public/_redirects` as 301s. Cloudflare Pages reads this file in a static export. Each one is also added with the `/ml` prefix wherever the target has a Malayalam version.
- **Hash redirects** can't be done on the server, because browsers never send the hash. They go in `src/lib/legacy-hash-map.ts`. The home page (`/` and `/ml`) reads `location.hash` on load and calls `location.replace()` with the mapped path, keeping the language of the page it is on.
- `[slug]` values are listed in the tables near the end. If a name in [name-conflicts.md](name-conflicts.md) changes after WMC replies, the slug changes too and the old slug gets a 301.

---

## 1. Canonical routes (Phase 1)

| Canonical path | Page | Notes |
|---|---|---|
| `/` | Home | |
| `/about/our-story` | About: Our story | |
| `/about/objectives-and-values` | About: Objectives and values | |
| `/about/founders` | About: Founders and pioneers | |
| `/about/who-we-are` | About: Organisational identity | |
| `/governance/leadership` | Global Council 2026–28 | |
| `/governance/structure` | Organisation chart | |
| `/governance/past-leadership` | Past leadership | |
| `/governance/dallas-2026-committee` | Dallas 2026 committee | |
| `/governance/elections` | How leaders are chosen | |
| `/governance/election-commission` | Nomination and Election Commission | |
| `/governance/advisory-board` | Advisory Board | |
| `/governance/by-laws` | By-Laws reader | Article and section anchors `#art-i`, `#art-iv-s-ii` |
| `/governance/by-laws-versions` | By-Laws version, download and archive tab | A separate page from the reader (as in the mockup) |
| `/global-network` | Directory of regions and provinces | |
| `/global-network/[region]` | Region page | 6 regions, see table A |
| `/global-network/india/kerala-council` | Kerala Council | |
| `/global-network/[region]/[province]` | Province page | 46 provinces, see table B |
| `/find` | Find your community | |
| `/forums` | Forums index | |
| `/forums/[forum]` | Forum page | 9 forums, see table C |
| `/impact` | Our impact: all projects | |
| `/impact/themes/[theme]` | Projects by theme | 8 themes, see table D |
| `/impact/[slug]` | Project detail | The 6 projects that have a detail page in the mockup, see table E |
| `/news` | WMC news | |
| `/news/press-coverage` | Press coverage | |
| `/news/[year]/[slug]` | News article | 15 items, see table F |
| `/history` | Milestones since 1995 | |
| `/history/milestones/[id]` | Milestone detail | 15 milestones, see table G |
| `/history/conferences` | Global conferences | |
| `/history/conferences/[year]` | Conference detail | 1995, 1998, 2000, 2002, 2004, 2006, 2008, 2010, 2012, 2014, 2016, 2018, 2022, 2024, 2026 |
| `/history/anniversary-archives` | Anniversary archives | |
| `/events` | Upcoming events | |
| `/events/past` | Past events | |
| `/events/[slug]` | Event page | Only `dallas-2026` exists |
| `/resources/photos` | Photo gallery | |
| `/resources/videos` | Video library | |
| `/resources/publications` | Publications and reports | |
| `/resources/articles` | Articles and perspectives | |
| `/resources/articles/[slug]` | Article reader | 23 articles, see table H |
| `/get-involved` | Get involved | |
| `/get-involved/membership` | Register membership interest | |
| `/get-involved/start-a-province` | Start a province | |
| `/get-involved/ambassador` | Become an Ambassador | |
| `/get-involved/volunteer` | Volunteer | |
| `/get-involved/partner` | Partner with WMC | |
| `/get-involved/support-a-project` | Support a project | |
| `/contact` | Contact and helpdesk | |
| `/faq` | Frequently asked questions | |
| `/newsletter` | Newsletter sign-up | Goes through the form adapter with a consent checkbox; no double opt-in in Phase 1 |
| `/newsletter/unsubscribe` | Unsubscribe | Mockup page `#ct-unsubscribe`. It's kept as a form through the same adapter (my assumption, since the decision only covers sign-up). |
| `/search` | Site search (Pagefind) | Empty state comes from the mockup's `#lg-noresults` |
| `/privacy` | Privacy policy | |
| `/terms` | Terms of use | |
| `/accessibility` | Accessibility statement | |
| `/cookies` | Cookie preferences | |
| `/maintenance` | Maintenance page | `noindex`, not linked |
| `404.html` | Not found | Next.js `not-found` |
| (error boundary) | Server error | Mockup `#lg-500`. A static export has no real 500, so this is the client error boundary. |

**Not built in Phase 1:** Track my enquiry (`/contact/track`, hidden per decision 3), Member login, and the staff tools (Enquiry Desk, Content Studio, Launch Readiness).

The enquiry dialog is not a route. It opens on the current page. A deep link `/contact?topic=<topic>` preselects the topic on the contact form.

---

## 2. Old mockup hashes → canonical (client-side, `src/lib/legacy-hash-map.ts`)

Matching works in this order: exact match, then pattern, then "home section anchor", then fall back to `/`.

### Home and global
| Old hash | Goes to |
|---|---|
| `#top`, empty | `/` (no redirect) |
| `#about` `#council` `#regions` `#forums` `#projects` `#journey` `#news` `#events` `#join` `#finder` `#faq` `#helpdesk` `#newsletter` | **No redirect.** Stays on `/` and scrolls to the section (decision 1). The new home page keeps these ids. |
| `#prov` `#nl` `#ftzz` `#wmc-loader` | No redirect. These are internal ids; if not found on the page, stay on `/`. |
| `#enquiry-membership` | `/get-involved/membership` |
| `#enquiry-province` | `/get-involved/start-a-province` |
| `#enquiry-volunteer` | `/get-involved/volunteer` |
| `#enquiry-partner` | `/get-involved/partner` |
| `#enquiry-support` | `/get-involved/support-a-project` |
| `#enquiry`, `#enquiry-general` | `/` with the enquiry dialog open (topic: general) |
| `#enquiry-event` | `/` with the enquiry dialog open (topic: event) |
| `#search` | `/search` |
| `#login` | `/` (Member login is out of scope) |
| `#privacy` | `/privacy` |
| `#terms` | `/terms` |
| `#a11y` | `/accessibility` |
| `#desk` `#cms` `#launch` | `/` (staff tools are not ported) |

### By-Laws
| Old hash | Goes to |
|---|---|
| `#bylaws`, `#top-of-bylaws` | `/governance/by-laws` |
| `#art-<roman>` (e.g. `#art-XVII`) | `/governance/by-laws#art-xvii` |
| `#art-<roman>-s-<roman>` (e.g. `#art-IV-s-II`) | `/governance/by-laws#art-iv-s-ii` |

Match only Roman numerals here (`^art-[IVXL]+(-s-[IVXL]+)?$`). Article ids such as `art-1` belong to the articles reader and are never sent to the By-Laws page.

### About
| `#about-story` | `/about/our-story` |
|---|---|
| `#about-objectives` | `/about/objectives-and-values` |
| `#about-founders` | `/about/founders` |
| `#about-identity` | `/about/who-we-are` |

### Governance
| `#gov-chart` | `/governance/structure` |
|---|---|
| `#gov-leaders` | `/governance/leadership` |
| `#gov-past` | `/governance/past-leadership` |
| `#gov-dallas` | `/governance/dallas-2026-committee` |
| `#gov-elections` | `/governance/elections` |
| `#gov-nec` | `/governance/election-commission` |
| `#gov-advisory` | `/governance/advisory-board` |
| `#gov-bylaws` | `/governance/by-laws-versions` |

### Global Network
| `#net-directory` | `/global-network` |
|---|---|
| `#net-region` | `/global-network/america` (the mockup's default region is America: `rgn: 'America'` in `WMC Global Network.dc.html`; `pages.js` used Europe as its example) |
| `#net-province` | `/global-network` (the hash doesn't carry which province was picked) |
| `#net-find` | `/find` |

### Forums
| `#forum-index` | `/forums` |
|---|---|
| `#forum-women` `#forum-youth` `#forum-education` `#forum-nrk` `#forum-legal` `#forum-business` `#forum-tourism` | `/forums/<same key>` |
| `#forum-health` | `/forums/health-medical` |
| `#forum-arts` | `/forums/art-culture` |
| any other `#forum-*` | `/forums` |

### Impact
| `#impact-index` | `/impact` |
|---|---|
| `#impact-theme-<theme>` | `/impact/themes/<theme>` (table D) |
| `#impact-project` (bare) | `/impact/karunya-bhavanam` |
| `#impact-project-<id>` | `/impact/<slug>` (table E). Unknown ids go to `/impact`. |

### News & Media
| `#media-news` | `/news` |
|---|---|
| `#media-press` | `/news/press-coverage` |
| `#media-article-<id>` | `/news/<year>/<slug>` (table F). Unknown ids go to `/news`. |

### History
| `#hist-milestones` | `/history` |
|---|---|
| `#hist-conferences` | `/history/conferences` |
| `#hist-anniversary` | `/history/anniversary-archives` |
| `#hist-m-<id>` | `/history/milestones/<id>` (table G) |
| `#hist-c-<year>` | `/history/conferences/<year>` |

### Events
| `#ev-upcoming` | `/events` |
|---|---|
| `#ev-past` | `/events/past` |
| `#ev-page-<id>` | `/events/<id>` (only `dallas-2026`). Unknown ids go to `/events`. |

### Resources
| `#res-gallery` | `/resources/photos` |
|---|---|
| `#res-video` | `/resources/videos` |
| `#res-publications` | `/resources/publications` |
| `#res-articles` | `/resources/articles` |

### Get Involved
| `#gi-membership` | `/get-involved/membership` |
|---|---|
| `#gi-province` | `/get-involved/start-a-province` |
| `#gi-ambassador` | `/get-involved/ambassador` |
| `#gi-volunteer` | `/get-involved/volunteer` |
| `#gi-partner` | `/get-involved/partner` |
| `#gi-support` | `/get-involved/support-a-project` |

### Contact (the old hash may carry `?query`, which is dropped)
| `#ct-contact` | `/contact` |
|---|---|
| `#ct-track` | `/contact` (Track my enquiry is hidden in Phase 1) |
| `#ct-faq` | `/faq` |
| `#ct-newsletter` | `/newsletter` |
| `#ct-unsubscribe` | `/newsletter/unsubscribe` |

### Legal and system
| `#lg-privacy` | `/privacy` |
|---|---|
| `#lg-terms` | `/terms` |
| `#lg-accessibility` | `/accessibility` |
| `#lg-cookies` | `/cookies` |
| `#lg-maintenance` | `/maintenance` |
| `#lg-noresults?q=<q>` | `/search?q=<q>` |
| `#lg-404`, `#lg-500`, any other `#lg-*` | `/` (these were demo views of system pages) |

---

## 3. Path redirects (`public/_redirects`, all 301)

### 3a. Variants of our own paths (from `pages.js`, the sitemap and the planned redirect targets)
| From | To | Why |
|---|---|---|
| `/about` | `/about/our-story` | `pages.js` listed both |
| `/governance` | `/governance/leadership` | `pages.js` listed both; leadership is first in the menu |
| `/global-network/directory` | `/global-network` | Decision 2 |
| `/global-network/province` | `/global-network` | `pages.js` template path |
| `/projects` | `/impact` | Decision 2; `/projects` was in `sitemap.xml` |
| `/resources` | `/resources/photos` | No index page in the mockup |
| `/contact/track` | `/contact` | Hidden in Phase 1 (remove this redirect when Phase 2 adds the page) |
| `/history/2026-dallas` | `/events/dallas-2026` | Old `_redirects` target |
| `/history/office-bearers` | `/governance/past-leadership` | `migration.js` target |
| `/news/videos` | `/resources/videos` | `migration.js` target |

Each of these is repeated with the `/ml` prefix (for example `/ml/projects → /ml/impact`).

### 3b. Old site URLs (from `reference/assets/seo/_redirects`, targets updated)
"Changed" marks rows whose target differs from the mockup's file.

| From | To | |
|---|---|---|
| `/register.html` | `/events` | |
| `/memberships/events/1/register` | `/events/dallas-2026` | Changed (was `/history/2026-dallas`) |
| `/WyndhamDFWAirportWMC.jpg` | `/events/dallas-2026` | Changed (was `/media/2026-dallas-venue.jpg`; Phase 1 has no media library route) |
| `/image1.png` | `/events/dallas-2026` | Changed (was `/media/archive/2026-cover-1.png`) |
| `/image2.png` | `/events/dallas-2026` | Changed (was `/media/archive/2026-cover-2.png`) |
| `/confrence.mp4` | `/resources/videos` | Changed (was `/media/archive/2026-conference-promo.mp4`) |
| `/wmc/` | `/` | |
| `/wmc/index.php/about-wmc/` | `/about/our-story` | Changed (was `/about`) |
| `/wmc/index.php/teams/` | `/governance/leadership` | Changed (was `/governance`) |
| `/wmc/index.php/regions/` | `/global-network` | |
| `/wmc/index.php/regions/america-region/` | `/global-network/america` | |
| `/wmc/index.php/regions/america-region/philadelphia/` | `/global-network/america/philadelphia` | |
| `/wmc/index.php/regions/america-region/florida/` | `/global-network/america/florida` | |
| `/wmc/index.php/regions/america-region/houston/` | `/global-network/america/houston` | |
| `/wmc/index.php/north-texas-province/` | `/global-network/america/north-texas` | |
| `/wmc/index.php/regions/europe-region/` | `/global-network/europe` | |
| `/wmc/index.php/regions/middle-east/` | `/global-network/middle-east` | |
| `/wmc/index.php/regions/middle-east/ajman-province/` | `/global-network/middle-east/ajman` | |
| `/wmc/index.php/regions/middle-east/sharjah-province/` | `/global-network/middle-east/sharjah` | |
| `/wmc/index.php/regions/middle-east/damam/` | `/global-network/middle-east/dammam` | |
| `/wmc/index.php/regions/middle-east/riyadh/` | `/global-network/middle-east/riyadh` | |
| `/wmc/index.php/regions/middle-east/bahrain/` | `/global-network/middle-east/bahrain` | |
| `/wmc/index.php/regions/middle-east/dubai/` | `/global-network/middle-east/dubai` | |
| `/wmc/index.php/regions/middle-east/ras-al-khaimah/` | `/global-network/middle-east/ras-al-khaimah` | |
| `/wmc/index.php/regions/middle-east/jeddah/` | `/global-network/middle-east/jeddah` | |
| `/wmc/index.php/regions/middle-east/umm-al-quwain/` | `/global-network/middle-east/umm-al-quwain` | |
| `/wmc/index.php/regions/middle-east/abu-dhabi/` | `/global-network/middle-east/abu-dhabi` | |
| `/wmc/index.php/regions/middle-east/oman/` | `/global-network/middle-east/oman` | |
| `/wmc/index.php/regions/middle-east/al-ain/` | `/global-network/middle-east/al-ain` | |
| `/wmc/index.php/regions/far-east-australia/` | `/global-network/far-east-australia` | |
| `/wmc/index.php/regions/india/` | `/global-network/india` | |
| `/wmc/index.php/regions/kerala-council/` | `/global-network/india/kerala-council` | |
| `/wmc/index.php/services/` | `/get-involved` | |
| `/wmc/index.php/events/` | `/events` | |
| `/wmc/index.php/forums/` | `/forums` | |
| `/wmc/index.php/wmc-tourism-forum/` | `/forums/tourism` | |
| `/wmc/index.php/wmc-legal-forum/` | `/forums/legal` | |
| `/wmc/index.php/international-business-forum/` | `/forums/business` | |
| `/wmc/index.php/educational-forum/` | `/forums/education` | |
| `/wmc/index.php/wmc-nrk-forum/` | `/forums/nrk` | |
| `/wmc/index.php/wmc-international-arts-culture/` | `/forums/art-culture` | |
| `/wmc/index.php/wmc-international-health-and-medicine/` | `/forums/health-medical` | |
| `/wmc/index.php/15th-biennial-global-conference-aug-21-24-2026-dallas-texas-usa/` | `/events/dallas-2026` | Changed (was `/history/2026-dallas`) |
| `/wmc/index.php/contact-us/` | `/contact` | |
| `/wmc/index.php/2026/02/19/general-council-meeting-north-provice-kerala-council/` | `/news` | Changed. These 5 old articles are not in the mockup's news list, so there's no page to send them to. If WMC supplies them, publish at `/news/2026/<slug>` and point the redirect there. |
| `/wmc/index.php/2026/02/19/charity-drive-by-bahrain-province-committee/` | `/news` | Changed (same reason) |
| `/wmc/index.php/2026/02/19/biennial-conference-2026-at-bth-kochi/` | `/news` | Changed (same reason) |
| `/wmc/index.php/2026/02/19/general-council-meeting-2026-central-province-kerala-council/` | `/news` | Changed (same reason) |
| `/wmc/index.php/2026/02/19/general-council-meeting-2026-south-province-kerala-council/` | `/news` | Changed (same reason) |
| `/wmc/index.php/category/wmc-news/` | `/news` | |
| `/wmc/index.php/2026/02/` | `/news` | |
| `/wmc/index.php/author/wmcadmin/` | `/news` | |
| `/wmc/wp-content/uploads/*` | `/resources/photos` | Changed (was `/media/legacy/:splat`; no media library in Phase 1) |

**Outside `_redirects`:** the staging host `wmc.creativeclub.in` should 301 every path to `https://worldmalayaleecouncil.org`. That is a host-level rule (Cloudflare redirect rule or the old host's config), not something in this repo.

---

## 4. Slug tables

Slugs come from the mockup's own ids or titles. Region and province slugs follow the old-site `_redirects` targets wherever one exists.

### A. Regions
| Region | Slug |
|---|---|
| America | `america` |
| Europe | `europe` |
| Middle East | `middle-east` |
| India (incl. Kerala Council) | `india` |
| Far East & Australia | `far-east-australia` |
| Africa | `africa` |

### B. Provinces (46, from `wmc-finder.js`)
Kerala Council provinces live under `india`, the same as the other India provinces. The Kerala Council grouping is shown on the page, not in the URL.

| Region | Provinces → slug |
|---|---|
| america | North Texas `north-texas` · Dallas `dallas` · Florida `florida` · New York `new-york` · Houston `houston` · Philadelphia `philadelphia` · California `california` · South Jersey `south-jersey` · North Jersey `north-jersey` · Sunnyvale `sunnyvale` · Alberta `alberta` · Ontario `ontario` |
| europe | German `german` · Frankfurt `frankfurt` · Baden Württemberg `baden-wurttemberg` · UK `uk` · UK North West `uk-north-west` · Belfast `belfast` · Ireland `ireland` · Cork Ireland `cork-ireland` · Sussex `sussex` |
| middle-east | Abu Dhabi `abu-dhabi` · Al Ain `al-ain` · Dubai `dubai` · Sharjah `sharjah` · Ajman `ajman` · Umm Al Quwain `umm-al-quwain` · Fujairah `fujairah` · Ras Al Khaimah `ras-al-khaimah` · Bahrain `bahrain` · Oman `oman` · Riyadh `riyadh` · Jeddah `jeddah` · Dammam `dammam` |
| india | South Kerala `south-kerala` · Central Kerala `central-kerala` · North Central Kerala `north-central-kerala` · North Kerala `north-kerala` · Delhi `delhi` · Bangalore `bangalore` · Mumbai `mumbai` · Mysuru `mysuru` · Coimbatore `coimbatore` · Dadra and Nagar Haveli & Daman and Diu `dadra-and-nagar-haveli-and-daman-and-diu` · Pollachi `pollachi` · Pune `pune` |

Five province names are "Ask WMC" in [name-conflicts.md](name-conflicts.md) (Alberta, UK North West, Cork Ireland, Mysuru, North Central Kerala). The slugs above use the current spellings. If WMC picks the other spelling, change the slug and add a 301 from the old one.

### C. Forums
| Forum | Slug | Old hash key |
|---|---|---|
| Women's Forum | `women` | `women` |
| Youth Forum | `youth` | `youth` |
| International Health & Medical Forum | `health-medical` | `health` |
| Education Forum | `education` | `education` |
| Arts & Cultural Forum | `art-culture` | `arts` |
| NRK Forum | `nrk` | `nrk` |
| Legal Forum | `legal` | `legal` |
| Business Forum (WMCCI) | `business` | `business` |
| Tourism Forum | `tourism` | `tourism` |

### D. Impact themes
`welfare` · `housing` · `education` · `women` · `health` · `culture` · `environment` · `networks` (same keys as the mockup's `THEMES`).

### E. Project detail pages
The mockup has detail pages (`DETAIL`) for 6 projects. The others are cards only.

| Mockup id | Slug |
|---|---|
| `karunya` | `karunya-bhavanam` (from `pages.js`) |
| `mangalyam` | `mangalyam-mass-wedding` |
| `altius` | `altius-leadership-programme` |
| `poonthura` | `poonthura-womens-training-centre` |
| `ihmf` | `international-health-and-medical-forum` |
| `sharjah` | `sharjah-province-programme` |

### F. News articles (`SAMPLE_NEWS` in `WMC News.dc.html`)
| Id | Path |
|---|---|
| n15 | `/news/2026/15th-biennial-global-conference-dallas-elects-2026-28-global-council` |
| n14 | `/news/2026/india-region-biennial-conference-elects-2026-28-office-bearers` |
| n13 | `/news/2026/abu-dhabi-province-elects-its-2026-28-committee` |
| n12 | `/news/2026/leadership-meeting-finalises-dallas-2026-conference-plans` |
| n11 | `/news/2025/ontario-province-elects-its-2026-28-committee` |
| n10 | `/news/2025/arts-and-cultural-forum-keralolsavam-inaugurated` |
| n9 | `/news/2025/philadelphia-province-sponsors-mass-wedding-of-25-couples` |
| n8 | `/news/2025/virtual-seminar-on-the-impact-of-artificial-intelligence` |
| n7 | `/news/2025/joint-press-conference-asserts-wmcs-official-status` |
| n6 | `/news/2025/ras-al-khaimah-province-inaugurated` |
| n5 | `/news/2025/global-youth-forum-launches-its-social-media-page` |
| n4 | `/news/2024/sharjah-youth-holds-first-wmc-kerala-piravi-day` |
| n3 | `/news/2024/youth-forum-marks-international-day-of-peace` |
| n2 | `/news/2024/14th-global-biennial-conference-trivandrum` |
| n1 | `/news/2024/middle-east-region-office-bearers-take-oath-in-dubai` |

### G. Milestones (`M` in `WMC History.dc.html`)
`founding` · `first-province` · `journal` · `dingden` · `gibs` · `altius` · `split` · `gc2016` · `ihmf` · `youth` · `trademark` · `tvm2024` · `anniv30` · `india2026` · `dallas` (the mockup ids, used as they are).

### H. Articles (`wmc-articles.js`)
English titles become slugs. Malayalam titles can't be slugged without transliterating, and names must not be transliterated, so those articles use their number.

| Id | Slug |
|---|---|
| art-1 | `celebrating-31-years-of-community-service` |
| art-2 | `wmc-and-global-malayalee-community` |
| art-3 | `importance-of-community-and-organizations-in-human-development` |
| art-4 | `empowering-the-coastal-community` |
| art-5 | `pravasi-literature` |
| art-6 | `social-and-cultural-organizations-in-the-malayalee-diaspora` |
| art-7 | `blurring-my-edges-for-a-clarity-of-self` |
| art-8 | `importance-of-estate-planning-using-a-will-and-trust` |
| art-9 … art-23 (Malayalam) | `article-9` … `article-23` |
