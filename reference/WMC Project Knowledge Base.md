# World Malayalee Council (WMC) Website — Project Knowledge Base

> **Purpose of this document.** A standalone reference for any person or AI assistant working on the WMC website mockup built in Claude Design. It describes what exists today (as of **7 November 2026**), how it is built, the content rules agreed during development, and what is still missing.
>
> **Confidence labels used throughout**
> - **[Confirmed]** — present in the project files or supplied by WMC.
> - **[Inferred]** — reasonable reading of the project, not explicitly stated by WMC.
> - **[Unknown]** — not available; shown on the site as "Need data from WMC" (in red).

---

## 1. Project overview

| Item | Detail |
|---|---|
| Project name (Claude Design) | *World Malayi Council UI Mockups* (project title as stored; the organisation's correct name is **World Malayalee Council**) |
| Deliverable | A high-fidelity, clickable, bilingual (English / Malayalam) **website mockup** of the WMC global website, plus staff-side prototypes (Enquiry Desk, Content Studio, Launch Readiness). |
| Starting brief | `uploads/WMC_Landing_Page_PRD_Claude_Design_Brief.md` (landing-page PRD and design brief) — the original colour, type and section order came from this. |
| Main entry file | `WMC Landing Page.dc.html` — this is the whole site; every other page is mounted inside it. |
| Status | Design mockup with working front-end behaviour and in-browser data storage. **Not** connected to a server, CMS backend, email service or payment system. |

### Organisation background [Confirmed]
- The **World Malayalee Council** is a global, **non-sectarian, non-political** community organisation of Malayalees (people from or connected to Kerala, India).
- **Founded 3 July 1995** on the final day of the **first World Malayalee Convention, New Jersey, USA** (By-Laws Art. XVII, XXIII). One Souvenir letter says 5 July; treated as a typo.
- First province: **Germany** (1995), followed by Austria and London.
- Organised in **three tiers**: Global Council → six Regional Councils → Provinces (with Provincial Units). Kerala has special status as the **Kerala Council** inside the India Region.
- All leadership is **volunteer and unpaid** (By-Laws Art. VII §V).
- **Head Office:** 3915 Furneaux Lane, Carrollton, Texas 75007, USA. **Kerala Office:** T.C 25/3290, VRA C-90, Vanchiyoor, Thiruvananthapuram 695035. Phone +1 214 684 3449. Emails: `info@worldmalayaleecouncil.org` and the common office-bearer address `wmcglobalnrk@worldmalayaleecouncil.org`. Founded in New Jersey; head office now Carrollton — both are true.

### Goals and audience [Inferred from brief and build]
- Present WMC as one credible, verified global organisation (avoid duplicate/unauthorised "WMC" groups — the Council has trademark judgements).
- Help Malayalees worldwide **find their region/province**, **register membership interest**, follow **news/events**, and see **projects and history**.
- Audiences: diaspora Malayalees, prospective members, province/region office-bearers, media, partners, the Government of Kerala.
- Staff goals: a governed publishing workflow (draft → verify → approve → publish) and an enquiry-handling desk with reference numbers.

### Guiding philosophy (interim) [Confirmed text, approval pending]
"Service is our organization's strength; unity is our movement; the progress of Malayalees worldwide is our mission." (Global Biennial Report). The formal **Vision statement is not approved** — shown as "Need data from WMC".

---

## 2. Website structure

The site is a **single-page application**: one file (`WMC Landing Page.dc.html`) holds the header, footer and home page, and swaps in sub-pages based on the URL **hash** (`#...`).

### 2.1 Top bars
**Green utility bar (S0)** — English/മലയാളം switch · common email (wide screens only) · Contact (dropdown: Contact and helpdesk, Track my enquiry, FAQ, Newsletter, Unsubscribe) · FAQ · Helpdesk (`#desk`, staff) · Administration (`#council`) · Operations (`#cms`, staff Content Studio) · Member login (`#login`, placeholder).

**Main header (S1)** — WMC logo + "WORLD MALAYALEE COUNCIL" wordmark + tagline "Non-Sectarian, Non-Political Community Organization" · main menu · **Join WMC** button (`#enquiry-membership`) · search icon (`#search`, placeholder).

### 2.2 Main navigation (mega-menu) [Confirmed]
| Top item | Hash | Dropdown items |
|---|---|---|
| Home | `#top` | — |
| About | `#about-story` | Our story · Objectives and values · Founders and pioneers · Organisational identity · *History:* Milestones since 1995 (`#hist-milestones`), Global conferences (`#hist-conferences`), Anniversary archives (`#hist-anniversary`) |
| Governance | `#gov-chart` | Current leadership 2026–28 (first) · Past leadership · Dallas 2026 committee · Election Commission (NEC) · Advisory Board · Organisation chart · How leaders are chosen · By-Laws |
| Global Network | `#net-directory` | Directory · Regions · Provinces · World map (`#regions`, home section) · Find your community |
| Our Work | `#impact-index` | All forums (`#forum-index`) · Projects (8 themes, 19 projects) · Karunya Bhavanam (`#impact-project`) · Upcoming events · Past events · Get Involved routes (membership, start a province, ambassador, volunteer, partner, support a project) |
| News & Media | `#media-news` | WMC news · Press coverage · Photo gallery · Video library · Publications and reports · Articles and perspectives |

Behaviour: hover/focus opens dropdowns on desktop; at ≤900 px a **hamburger** (`[data-burger]`) opens a full-width list with tap-to-expand sub-menus; clicking any item closes the menu.

### 2.3 Hash router — every route [Confirmed]
| Hash pattern | Page (view) | Source file |
|---|---|---|
| `#top`, home section ids (`#about`, `#council`, `#regions`, `#forums`, `#projects`, `#journey`, `#news`, `#events`, `#join`…) | Home | `WMC Landing Page.dc.html` |
| `#about-story/objectives/founders/identity` | About | `WMC About.dc.html` |
| `#gov-chart/leaders/past/dallas/elections/nec/advisory/bylaws` | Governance | `WMC Governance.dc.html` |
| `#bylaws`, `#art-*`, `#top-of-bylaws` | By-Laws reader | `WMC By-Laws.dc.html` |
| `#net-directory/region/province/find` | Global Network | `WMC Global Network.dc.html` |
| `#forum-*` | Forums | `WMC Forums.dc.html` |
| `#impact-*` (`-index`, `-theme-…`, `-project-…`) | Our Impact / Projects | `WMC Impact.dc.html` |
| `#media-*` (`-news`, `-press`, `-article-…`) | News & Media | `WMC News.dc.html` |
| `#hist-*` (`-milestones`, `-conferences`, `-anniversary`, `-m-…`, `-c-…`) | History & Archive | `WMC History.dc.html` |
| `#ev-*` (`-upcoming`, `-past`, `-page-…`) | Events | `WMC Events.dc.html` |
| `#res-*` (`-gallery`, `-video`, `-publications`, `-articles`) | Resources | `WMC Resources.dc.html` |
| `#gi-*` | Get Involved | `WMC Get Involved.dc.html` |
| `#ct-*` (`-contact`, `-track`, `-faq`, `-newsletter`, `-unsubscribe`) | Contact | `WMC Contact.dc.html` |
| `#lg-*` (privacy, terms, accessibility, cookies, 404, 500, maintenance, noresults) | Legal & system pages | `WMC Legal.dc.html` |
| `#desk` | Enquiry Desk (staff) | `WMC Enquiry Desk.dc.html` |
| `#cms` | Content Studio (staff) | `WMC Content Studio.dc.html` |
| `#launch` | Launch Readiness (staff, also a tab inside CMS) | `WMC Launch Readiness.dc.html` |
| `#enquiry-*` | Opens an enquiry dialog on the current page | Landing page |

### 2.4 Footer (S13) [Confirmed]
Dark green (`#043D32`) with zig-zag gold kasavu edge. Columns: logo + Malayalam name "വേൾഡ് മലയാളി കൗൺസിൽ" + tagline "One global family of Malayalees, across the world." · **Regions** (all 6) · **The Council** (About WMC, Global Council 2026–28, Governance, Bylaws, Press) · **Help & offices** (Track my enquiry, phone, both emails, both office addresses). Bottom row: language pill · copyright/trademark line · Privacy · Terms · Accessibility · Cookies · Staff sign-in · **social icons** (Facebook, Instagram, YouTube, LinkedIn — currently link to generic platform home pages, **official URLs unknown**).

---

## 3. Design system

### 3.1 Colour palette [Confirmed — measured by frequency in the code]
| Role | Hex | Notes |
|---|---|---|
| Deep backwater green (primary dark) | `#043D32` | Headings, footer, dark bands |
| Utility-bar green | `#0F3B2E` | Top bar, some dark panels |
| Action green (buttons/links) | `#0B624A` | Primary buttons, links; hover → `#043D32` |
| Secondary green | `#0F5C43`, `#1F5B34` | Status "Active", accents |
| Kasavu gold (accent) | `#C9A227` | Rules, borders, dots, timeline rail |
| Dark gold text | `#9A6B09`, `#B08A29`, `#7C6A3A` | Eyebrows, dates, meta |
| Light gold (hover, on dark) | `#E8C76A` | Footer/link hover on green |
| Gold borders | `#EADFBC`, `#D8C79F`, `#E6D9AE`, `#EFE7D4`, `#F1ECDD` | Card borders, dividers |
| Cream backgrounds | `#FFFDF8`, `#FBF9F3`, `#FBF6E8`, `#FAF4E2`, `#FBF4E1` | Page and panel grounds |
| Mint background | `#EEF3F0`, `#E3EAE5`, `#D9E3DC` | Alternate section grounds |
| Body text | `#1F2A2A`, `#14231D`, `#33443C` | |
| Muted text | `#5E6F67`, `#6B7A72`, `#7A857F` | |
| Logo pink | `#E5177E` (brief) / `#E2307C` (shrunk header) | Headquarters map marker, brand pink |
| Error / "Need data from WMC" | `#C62828` (missing-data marker), `#A2270F` (form errors) | |
| Warning amber | `#8A4B00` on `#FDF0DC` | Draft / pending badges |

### 3.2 Typography [Confirmed]
| Use | Font | Notes |
|---|---|---|
| Display headings, card names, years | **Cormorant Garamond** 500–700 | Replaced the brief's Big Shoulders Display (user request) |
| UI, labels, buttons, body UI | **Source Sans 3** 400–700 | Most used font |
| Long-form editorial body | **Source Serif 4** | Story, articles, descriptions |
| Malayalam | **Manjari** 400/700 | Always added as fallback in font stacks with `lang` |
| Header wordmark | **Oswald** 700 | "WORLD MALAYALEE COUNCIL" |
All loaded from Google Fonts. Eyebrows: Source Sans 3, 11–12.5 px, uppercase, letter-spacing .12–.2em. **Sentence case** for headings.

### 3.3 Layout, spacing, components [Confirmed]
- Content max-width ~1280–1320 px (header/hero frame 1600 px), side padding 24 px (18–20 px on phones).
- **Cards:** white, 1 px gold border (`#EADFBC`), often a **3–4 px gold top border**; mostly **square corners** (user asked to change curved photo frames to sharp). Hover: soft shadow; leadership cards zoom slightly.
- **Buttons:** primary solid `#0B624A`, white text, 4–6 px radius; secondary white with gold/green 1 px border. Pills (999 px radius) for filters, language switch and the album dropdown.
- **Kasavu motif:** gold stripe / thin gap / fine gold line — used for hero edge, timeline rail, footer edge.
- **Watermarks:** faint Malayalam words (മലയാളി, ഐക്യം, കേരളം, സേവനം…) and outline motifs (nilavilakku lamp, mandala, coconut palm, snake boat) at 5–12 % opacity in empty areas; `aria-hidden`.
- **Map markers:** kasavu pin (`assets/wmc-marker-kasavu-pin.svg`) for regions/provinces, nilavilakku lamp (`assets/wmc-marker-nilavilakku.svg`) for Regional Councils.
- Status badges: Active `#1F5B34/#E3F0E6`, Inactive `#5E6F67/#EEF0EE`, Under formation `#8A4B00/#FDF0DC`, Proposed `#0B4F7A/#E3EEF6`.
- Icons: simple inline SVG line icons (gold) — no icon font, no emoji except country flags in region lists.

### 3.4 Responsive standards [Confirmed]
| Breakpoint | Behaviour |
|---|---|
| > 1180 px | Full desktop: menu in logo row, 5-card journey carousel |
| 901–1179 px | Menu wraps to a second row centred under the logo |
| ≤ 900 px | Hamburger menu; sidebars unpin; 3-card carousel |
| ≤ 860/820 px | Two-column grids → one column; hero text stacks above image |
| ≤ 640 px | Phone spacing; leadership 2-up grid; vertical journey timeline; inputs 16 px (no iOS zoom); small type raised to ≥12 px; FAQ/divider hidden in top bar |
| ≤ 480 / 400 / 360 px | Compact header (38 px emblem, smaller Join button); search icon hidden ≤400 px |
All wide grids use `minmax(min(Npx,100%),1fr)` so nothing overflows small phones. Tested to 320 px wide with no horizontal scroll.

---

## 4. Page-by-page documentation

### 4.1 Home (`#top`) — `WMC Landing Page.dc.html`
Sections in order:
1. **Loading screen** — cream screen, WMC logo, moving gold bar; fades on load (max 6 s).
2. **Hero banner (S2)** — full-width Kerala panorama image (`assets/hero-banner-clean.png` / optimised `assets/opt/hero-*.webp`) with live text: eyebrow "Our heritage. Our people. Our future.", H1 "The World's Largest Malayalee Network.", gold sub "One Community, Beyond Borders.", supporting line, buttons **Explore Our Global Network →** and **Become a Member**. Cream gradient overlay on the left ~65–70 %. Fills the first screen on desktop.
3. **Overview band** — About WMC · Our dream · Our core values (5 values with gold icons: Unity in diversity; Service and compassion; Transparency and integrity; Cultural pride and heritage; Global cooperation) · Global presence (Regional Councils 6 · Provinces 46 · Countries 30+ · Members *Need data* · Units in Kerala 20).
4. **Focus areas** — 6 items (Community welfare, Education and skills, Culture and heritage, Economic empowerment, Women and youth, Social responsibility); hover reveals description.
5. **Our impact / "What the Council has built together"** — impact figures row.
6. **Global Council 2026–28 (S4)** — tabs All / Principal officers / Executive / Forum office bearers; photo cards (see §5.2). Desktop: 4-up rows, left-aligned remainder; phones: 2-up grid.
7. **Our global presence (S6)** — gold-and-white world map (`assets/world-map-gold.png`): blinking province pins with hover names (46), region nilavilakku markers, magenta Headquarters pin (New Jersey/Texas). Region cards (6) with flag lists; 3×2 grid desktop, 2 tablet, 1 phone.
8. **Forums (S7)** — Women's and Youth forums featured; international forums list; "Explore all forums" button.
9. **Impact and flagship projects (S8)** — feature: **Philadelphia mass wedding (Mangalyam)** at Gandhi Bhavan, 2 Oct 2025 (replaced Karunya Bhavanam as feature); project list; **See all projects** → `#impact-index`.
10. **Our journey, 1995 to 2026 (S9)** — 15 conferences with landmark photos (`assets/journey/*`). Desktop: **carousel** with prev/next arrows, 5/4/3 whole cards, no scrollbar, gold rail inset 60 px. Phones: vertical timeline with gold line on the left.
11. **Newsroom & Upcoming events (S10)** — latest news (with exact date ranges, e.g. "21–24 August 2026"); events panel; **All news / All events** links. No sample items remain.
12. **Get involved (S11)** — 4 routes on dark green.
13. **Official channels (S12)** — social links + newsletter sign-up (pre-fills Contact newsletter page).
14. **Help & policies** — contact/helpdesk + FAQ preview.
15. **Footer (S13)** — see §2.4.

### 4.2 About — `WMC About.dc.html`
Tabs: **Our story** (timeline of founding, by-laws adoption, first officers 1995–97, first provinces, 2016 Trivandrum turning point, six regions, 15 conferences, trademark protection; right column: At a glance, How we source this page, sticky "On this page" jump list + "See all 15 Global Conferences" card) · **Objectives and values** (5 By-Laws objectives, secular/equal-opportunity line, 5 member values; Vision slot "Need data from WMC" + interim philosophy) · **Founders and pioneers** (first Chairman *Dr. T.N. Seshan IAS* — WMC confirmed; Souvenir printed "N.K. Seshan"; first President K.P.P. Nambiar; Andrew Pappachen; John Abraham; John Panicker; Germany pioneers; several founding roles unknown) · **Organisational identity** (non-sectarian/non-political, three tiers, Kerala Council special status, volunteer leadership, one vote per member, ambassadors).

### 4.3 Governance — `WMC Governance.dc.html`
Tabs (leadership first in menu): Organisation chart (Structure / How decisions are made; Global → 6 Regions → Provinces → Units; Coordination Councils as dotted groupings; Forums, Advisory Board, NEC, IWCC affiliate) · Current leadership 2026–28 (cards open to show By-Laws Art. VIII duties) · Past leadership (2024–26 full Council; past Chairs and Presidents in printed order; years mostly unknown) · Dallas 2026 committee (22 named roles; Host Committee Gen. Sec./Treasurer/hospitality unknown) · How leaders are chosen (nomination → NEC review → Executive Council election → General Council ratification → oath; 2-year terms, max two terms, unpaid) · NEC (Chief NEC + six regional members) · Advisory Board (up to 15 members, 6-year terms) · By-Laws (version/approval date unknown; PDF `assets/WMC-By-Laws.pdf`).

### 4.4 By-Laws reader — `WMC By-Laws.dc.html`
Full By-Laws text from `assets/bylaws-data.js` (source PDF in assets), sticky table of contents, "four provisions to know" band, watermarks, redesigned downloadable PDF. No em-dashes site-wide (user rule).

### 4.5 Global Network — `WMC Global Network.dc.html`
- **Directory** — searchable Region → Country → Province; filters Region/Country/Status; summary counts; "Where we are" vs "Expansion target" tabs (goal: double provinces after Dallas 2026). Removed: "No Provincial Units recorded", Souvenir source lines.
- **Regions** — region switcher (America default; America, Europe, Middle East, India, Far East & Australia, Africa); current regional committee 2026–28 with photos; **Former committee 2024–26**; India page adds **Kerala Council committee** (4 cards: Chairperson Prasad Kuzhikkala, President Dr. Sankar Iyer, Secretary Adv. Asha Paul, Treasurer *Need data*); hovering/clicking region in the province picker lists provinces.
- **Provinces** — pick any province (default North Texas); Provincial committee 2026–28 (President card + Secretary/Treasurer/Chairperson row); previous-term data; activities; "Register your interest in this province"; Kerala provinces grouped in a Kerala Council box in the India dropdown. Provincial Units section removed (Kerala-specific). Founding-date column removed (no data).
- **Find and search** — type country/city/province → nearest province, ambassador, or "start a province" (15 eligible members, approved by Regional Cabinet); global site search with filter tabs.

### 4.6 Forums — `WMC Forums.dc.html`
Index: Women's Forum and Youth Forum first (global/regional/provincial level), then International Forums (Health & Medical, Education, Arts & Cultural, NRK, Legal, Business/WMCCI, Tourism) with purpose and leaders; IWCC shown as affiliate. Forum page template: objectives, leadership with term, past leadership, activities, events, projects, media, contact. Business Forum president: T.N. Krishnakumar (Dubai). Tourism Forum: Health & Medical Tourism seminar panel; one-window `wmchealthtourism.org`.

### 4.7 Our Impact / Projects — `WMC Impact.dc.html`
8 themes (Community Welfare; Housing and Disaster Relief; Education and Youth; Women and Livelihoods; Health and Wellbeing; Culture and Heritage; Environment; Professional Networks), 19 projects, filters by region and status. Project template filled with **Karunya Bhavanam** (Middle East Region; 6 houses; keys handed over by CM Pinarayi Vijayan at Trivandrum 2024). Rules: Pledged / Paid / Delivered never merged; outcomes without evidence are **hidden** (not shown as "Evidence pending"); one canonical record per project with all contributors credited. Wayanad = "Rehabilitation fund assurance" (amount unknown).

### 4.8 News & Media — `WMC News.dc.html`
WMC news (official announcements, exact source dates incl. ranges/month-only), Press coverage (third-party links: Manorama, Deepika, Society Today, Facebook/Instagram posts) shown separately, article pages.

### 4.9 Events — `WMC Events.dc.html`
Upcoming / Past tabs, filters region/type/year, event page template (date with precision, venue, host, co-organisers, summary, objectives, activities, evidenced outcomes, album, videos, press, sources). Dallas 2026: Wyndham DFW Airport, 4440 W Airport Fwy, Irving, TX 75062, 21–24 Aug 2026. **No upcoming events** currently (sample events removed).

### 4.10 History & Archive — `WMC History.dc.html`
Milestones since 1995 (filters: conferences, growth, projects, partnerships, recognition), Global conferences (15, with landmark images), Anniversary archives (Souvenirs with original wording, e.g. "Celebrating 31 Years of Community Service").

### 4.11 Resources — `WMC Resources.dc.html`
- **Photo gallery** — 143+ photos in albums (conferences 2016/2018/2024/2026, Dallas 2026 messages, Regions, Provinces, forums); album dropdown (pill with gold arrow); masonry grouped by album with subtle dividers, shortest-column fill; infinite scroll; "You've seen all N photos" end marker; click opens lightbox.
- **Video library** — "On YouTube" cards (2 links, open in new tab); example videos marked missing.
- **Publications** — **2026 Souvenir** (cover `assets/souvenir-2026-cover.png`; Download/Open buttons and on-demand viewer point to **`WMC-Souvenir-2026.pdf` in the project root — file must be added locally, ~61 MB**), previous souvenirs, biennial reports, World Malayalee Journal, "Be Disaster Ready" manual.
- **Articles and perspectives** — 23 full-text pieces (8 English, 15 Malayalam) from `assets/wmc-articles.js`, language filter, in-page reader, "views are the author's own" notice.

### 4.12 Get Involved — `WMC Get Involved.dc.html`
Six routes, membership first: Register membership interest · Start a province · Become an Ambassador · Volunteer · Partner · Support a project. Membership form: "Who can join" (5 By-Laws categories + checkbox) · name/email/phone (country code) · Country (required) · State (auto-list for 182 countries) · City (optional) · **Region (required) → Province (required, filtered by region)** — auto-matching removed; consent; honeypot spam field; inline validation; confirmation with reference `WMC-ENQ-2026-NNNNNN` and "This is a registration of interest, not membership approval." No payment fields. Malayalam version of the form.

### 4.13 Contact — `WMC Contact.dc.html`
Contact & helpdesk form (category General/Membership/Media/Partnership/Technical; region; routed to the right office), Track my enquiry (reference + email → Received / Assigned / In progress / Closed), searchable FAQ (16 Q&A in 6 groups), Newsletter (double opt-in demo) and Unsubscribe.

### 4.14 Legal & system pages — `WMC Legal.dc.html`
Privacy, Terms, Accessibility (WCAG 2.2 AA aim), Cookie preferences, 404, 500, Maintenance, Empty search — each with "Last updated" and next steps. Policy texts are **drafts** (Need data from WMC); retention periods and jurisdiction unknown.

### 4.15 Staff prototypes
- **Enquiry Desk** (`#desk`) — sign-in (test: `helpdesk@wmc.test` / `WMC-Helpdesk-2026`); queue with owner, status, due date, follow-up history; SOP Submission → Validation → Reference → Acknowledgment → Assigned → Follow-up → Closure.
- **Content Studio** (`#cms`, "Operations") — sign-in (test accounts incl. `author@wmc.test` / `WMC-Author-2026`, `admin@wmc.test`, plus reviewer/publisher roles); every site section is an editable item; workflow Draft → Verification → Approval → Publish → Review/Archive; separated author/reviewer/publisher permissions; version history and recovery; scheduled publish/expiry; activity logs visible to admin.
- **Launch Readiness** (`#launch`, tab inside CMS) — SEO/migration checklist from `assets/seo/*` (sitemap, robots for staging/production, redirects, migration inventory of the old site).

---

## 5. Organisation and content information

### 5.1 Global structure [Confirmed]
| Tier | Detail |
|---|---|
| Global Council | General Council (all dues-paying members) · Executive Council (Board of Trustees) · Cabinet |
| Regional Councils (6) | America · Europe · Middle East · India (incl. Kerala Council) · Far East & Australia · Africa. Territories as defined in By-Laws Art. X §I. |
| Provinces | **46** on the site (45 from the Souvenir + Al Ain). Far East & Australia and Africa have **none**. |
| Provincial Units | Kerala units: 20 named (South Kerala 6, Central 7, North Central 2, North 5); Souvenir says "over 15". |
| Countries | 30+ (Trivandrum 2024 drew delegates from 45+ countries) |
| Members | **Unknown** (only partial: Ajman 92, Riyadh 52, RAK ~120 families) |

**Provinces by region [Confirmed list]**
- **America (12):** North Texas, Dallas, Florida, New York, Houston, Philadelphia, California, South Jersey, North Jersey, Sunnyvale, Alberta, Ontario
- **Europe (9):** German, Frankfurt, Baden-Württemberg, UK, UK North West, Belfast, Ireland, Cork Ireland, Sussex
- **India (8 + Kerala Council 4):** Delhi, Bangalore, Mumbai, Mysuru, Coimbatore, Dadra & Nagar Haveli and Daman & Diu, Pollachi, Pune · *Kerala Council:* South Kerala, Central Kerala, North Central Kerala, North Kerala
- **Middle East (13):** Abu Dhabi, Al Ain, Dubai, Sharjah, Ajman, Umm Al Quwain, Fujairah, Ras Al Khaimah, Bahrain, Oman, Riyadh, Jeddah, Dammam

### 5.2 Global Council 2026–28 [Confirmed — official poster]
| Group | Role | Name | Region |
|---|---|---|---|
| Principal | Chairman | John Mathai | Middle East – Sharjah |
| | President | Jolly Thadathil | Europe – Germany |
| | General Secretary | Christopher Varghese | Middle East – Umm Al Quwain |
| | Treasurer | Johnson Thalachelloor | America |
| Executive | Vice Chairman | Dr. Jimmy Lonappan Moyalan | Europe – London, UK |
| | Vice Chairman | Dr. Jero Varghese | Middle East |
| | Vice Chairperson | Prof. Lalitha Mathew | India – Central Kerala |
| | VP – Administration | Gregory Medayil | Europe – Germany |
| | VP – Organisation | Rajesh Pillai | Middle East – Umm Al Quwain |
| | VP – Organisation | Dr. P. B. Boss | India |
| | Associate Secretary | Smitha Sony | America |
| | Associate Treasurer | Prof. Sam Mannikarottu | America – New York |
| | Auditor | Sasikumar Nair | India – South Kerala |
| Forum | Women's Forum President | Sindhu Harikrishnan | ME – Umm Al Quwain |
| | Women's Forum Secretary | Salini Binoy | ME – Umm Al Quwain |
| | Youth Forum President | Krishnakiran Kishan | ME – Sharjah |
| | Youth Forum Secretary | Jithin Aravindakshan | ME – Umm Al Quwain |

The former "Pending confirmation / not on the official poster" group was **removed** at the user's request.

### 5.3 Regional committees 2026–28 [Confirmed by WMC]
| Region | Chairman | President | Secretary | Treasurer |
|---|---|---|---|---|
| America | Johny Kunnumpuram | Pinto Kannampally | Anish James | Nivin Wilfred |
| Europe | Jolly M Padayattil | Mercy Thadathil | Jose Kumbiluvelil | Sam David Mathew |
| India | Adv. K.V. Sabu | Adv. M.G. Sreejith | Dr. R.K. Nair | Ginnymon Thomas |
| Middle East | Shine Chandrasenan | Daies Idiculla | Johnson Baby | Harikrishnan |
| Kerala Council | Prasad Kuzhikkala | Dr. Sankar Iyer | Adv. Asha Paul | **Unknown** |
India Region also: VP (Org) P.R. Vijayalakshmi; Assoc. Secs Adv. Charles T. David, K.V. Shaji; Women's Forum Prof. Monamma Kokkatt; Youth Forum Adv. Akhil Kattadi (elected 14 May 2026, Mercy Hotel, Kochi). Former 2024–26 committees for America, Europe, India, Kerala Council and Middle East are stored and shown.

### 5.4 Province presidents 2026–28 [Confirmed]
All named provinces have a President (e.g. North Texas — Ancy Thalachalloor; Dallas — Prince Samuel; German — Libin Karuvallil; Abu Dhabi — A.M. Shareef; Dubai — Paulson Antony; RAK — Anil Thalavady …). Full committees only for **Abu Dhabi, Cork Ireland, Dadra & Nagar Haveli and Daman & Diu**. Pune and Al Ain president unknown.

### 5.5 Conferences [Confirmed]
1st New Jersey 1995 · 2nd Kochi Jan 1998 · 3rd Dallas 2000 · 4th Dingden 2002 · 5th Bahrain 2004 · 6th Kochi 2006 · 7th Singapore 2008 · 8th Doha 2010 · 9th Dallas 2012 · 10th Kumarakom 2014 · 11th Colombo 2016 · 12th Bonn Aug 2018 · 13th Bahrain 2022 (none in 2020) · 14th Thiruvananthapuram 2–5 Aug 2024 (Hyatt Regency) · 15th Dallas 21–24 Aug 2026 (Wyndham DFW Airport; 30th-anniversary year).

### 5.6 Key projects [Confirmed]
Karunya Bhavanam (6 houses, 2024–25, ME Region); Philadelphia mass wedding (25 couples, 2 Oct 2025); Poonthura women's training (since 6 Aug 2021, Europe Region); ALTIUS (first camp Jan 2009); Sabarmati Special School (₹2 lakh, WMC-confirmed); mushroom farming; Navakerala village adoption; children's heart surgeries; hospital upgrades; Kozhikode cancer rooms (₹25 lakh); scholarships (₹25 lakh); Gulf repatriation tickets (37); sponsored houses; health-tourism one-window; desert kits. Resolved conflicts: India Region conference **14 May 2026**; Sabarmati aid **₹2 lakh**.

---

## 6. Functionality and interactions
- **Navigation:** hash routing; mega-menu (hover/focus) desktop, hamburger ≤900 px; nav closes on item click; Escape closes dialogs.
- **Auto-hiding header:** full at top (≤120 px), shrinks to a full-width slim pink "WORLD MALAYALEE COUNCIL" bar when scrolling down, restores on scroll-up/hover/click/focus; re-shrinks after 3 s idle; small delay before transforming; reduced-motion respected.
- **Smooth scrolling:** in-page anchors glide; offset = full header height (`--hh`) so headings are never hidden; page switches jump instantly; `prefers-reduced-motion` → instant.
- **Language:** English ⇄ Malayalam via `assets/wmc-ml.js` + dictionaries (~1,000 strings); choice saved in `localStorage` (`wmc.lang`). Names stay as printed.
- **"Need data from WMC":** every missing value uses this exact phrase, auto-coloured red site-wide.
- **Search/filters:** directory search & filters; Find your community; global search; impact filters; news/events filters; FAQ search; gallery album filter; article language filter.
- **Galleries:** infinite scroll, grouped masonry, lightbox with captions/credit/rights.
- **Timelines:** home journey carousel (arrows, snap, no scrollbar); vertical on phones; History milestones with filters.
- **Map:** province pins blink, hover labels; HQ pin pulses.
- **Forms:** enquiry dialog, contact, membership, province/ambassador/volunteer/partner/support, newsletter — all with consent, honeypot, inline validation, reference numbers, saved to browser storage (`assets/wmc-store.js`). Track-my-enquiry reads the same store.
- **Leadership cards:** hover zoom; click opens duties.

---

## 7. Assets and resources
| Asset | Location | Notes |
|---|---|---|
| Full logo | `assets/wmc-logo-v2.png`, `assets/opt/wmc-logo.webp` | Supplied horizontal logo |
| Emblem only | `assets/wmc-logo-icon.png` | Cut from logo for header |
| Hero images | `assets/hero-banner-clean.png`, `assets/opt/hero-1200/2400.webp`, `assets/hero-kerala*.jpg` | Kerala panorama |
| Leader portraits | `assets/opt/leaders/*`, `assets/x/opt/members/*` | Global, regional, provincial |
| Journey landmarks | `assets/journey/*` (15) | 1995 Liberty … 2026 Wyndham DFW |
| Gallery | `assets/gallery/{2016,2018,2024,2026,dallas-2026,rak-onam-2026,regions}` | |
| Press thumbnails | `assets/press/*` | |
| Maps | `assets/world-map-gold.png` (in use), older variants (dark, navy, blue) | Rendered from Natural Earth data |
| Markers | `assets/wmc-marker-kasavu-pin.svg`, `assets/wmc-marker-nilavilakku.svg` | |
| Souvenir cover | `assets/souvenir-2026-cover.png` | PDF itself not in project |
| By-Laws | `assets/WMC-By-Laws.pdf`, `assets/bylaws.pdf`, `assets/bylaws-data.js` | |
| Share image | `assets/seo/share-1200x630.jpg` | Social preview |
| `assets/x/` | Optimised copies used by the export/bundle | |
| Working files (not shown on site) | `_todo.json`, `_refs.json`, `handover.json`, `ml-src.json`, `articles-src.txt`, etc. | Data-extraction leftovers |

---

## 8. Completed work and pending tasks

### 8.1 Major completed work [Confirmed]
Full multi-page site; bilingual switch; workbook/Souvenir data handover applied; Souvenir page-number citations removed site-wide (content kept); placeholder labels standardised to red "Need data from WMC"; all sample events/labels removed; em-dashes removed; footer redesign + social icons; mega-menu + hamburger; auto-hiding header; loading screen; mobile pass (320 px clean); leadership card grids; region grid; journey carousel; gallery masonry + albums; article full texts; press coverage; YouTube section; Souvenir cover + PDF hooks; Kerala Council box; Al Ain province; membership Region→Province selectors; smooth scrolling; Our Story sidebar.

### 8.2 Known issues / limitations
- All data lives in the browser (`localStorage`); no backend, no real email sending, no real auth.
- Standalone single-file export (`WMC Website Export.dc.html`) can lag behind the live page; must be rebuilt after changes. Published artifact may block storage (memory fallback added).
- Social icon links are generic platform URLs.
- Souvenir PDF must be placed manually as `WMC-Souvenir-2026.pdf` next to `WMC Landing Page.dc.html`.
- Malayalam translations were machine-assisted by the designer — need native review.
- The Our Story sticky sidebar was iterated several times; latest fix offsets jumps by the full header height.

### 8.3 Content still needed from WMC [Unknown]
1. Total membership figure.
2. Approved **Vision** statement.
3. Province committees beyond President (Secretary, Treasurer, Chairperson, Women's/Youth Forum) for 41 provinces; Pune and Al Ain presidents; photos for several presidents (Bobby Thomas, Jeena John, Nazrudhin, Deepu John, Babu Thangalathil).
4. Kerala Council Treasurer 2026–28 (name + photo).
5. Province founding dates.
6. Official social-media page URLs (Facebook, Instagram, YouTube, LinkedIn).
7. Founding roles: 1995 Convention Chairman, Planning Committee chair, first General Secretary and Treasurer.
8. Years of past Chairs/Presidents.
9. Forum leadership 2026–28 for Health, Education, Arts, NRK, Legal; Tourism president.
10. Karunya Bhavanam remaining houses, cost, completion; Wayanad fund amount; ALTIUS cohort figures.
11. Dallas Host Committee Gen. Sec., Treasurer, hospitality roles.
12. By-Laws version number, approval date, 1995 founding text, earlier versions.
13. Legal: final privacy/terms/accessibility text, data-retention periods, jurisdiction.
14. Upcoming events; names for speakers/award winners in 2024 photos; conference-city captions.
15. Real email/helpdesk accounts (remove test credentials before launch).

---

## 9. Technical and implementation context
- **Format:** Claude Design "Design Components" (`*.dc.html`). Each file = HTML template with `{{ }}` holes + a `class Component extends DCLogic` logic class (React-like: `state`, `setState`, lifecycle, `renderVals()`), runtime `support.js`. Styling is **inline styles only** plus small `<style>` blocks for media queries/keyframes.
- **Composition:** `WMC Landing Page.dc.html` mounts other pages via `<dc-import name="WMC …">` and switches by `state.view` from the hash router (`openFromHash`).
- **Shared data scripts (assets/):**
  - `wmc-finder.js` — province list `[name, region, country, aliases]` (46) used by search/forms.
  - `wmc-network.js`, `wmc-units.js` — regions, provinces, committees, activities.
  - `wmc-store.js` — enquiries, reference numbers (`wmc.enquiries.seq`), newsletter, office routing.
  - `wmc-cms.js` — Content Studio store (`wmc.cms.v1`, users, logs, imported data versioning via `refreshImported`).
  - `wmc-geo.js`, `wmc-geo-states.js` — countries, dial codes, states.
  - `wmc-ml.js`, `wmc-ml-dict.js`, `wmc-ml-nav.js` — Malayalam translation layer.
  - `wmc-articles.js` — 23 Souvenir articles.
  - `bylaws-data.js` — By-Laws content.
  - `seo/pages.js`, `seo/migration.js` — per-route titles/descriptions/canonicals, migration inventory.
- **SEO:** `applySeo(view, hash)` sets title, description, canonical, Open Graph per route; sitemap, robots (staging = noindex), redirects for Netlify/Nginx/Apache prepared.
- **Performance:** WebP copies, lazy-loaded images, on-demand PDF viewer, infinite-scroll gallery.
- **External:** Google Fonts; YouTube/Facebook/press links open externally. No APIs, no payment.
- **Exports:** full project ZIP (open `WMC Landing Page.dc.html`); single-file bundle via `WMC Website Export.dc.html` → standalone HTML (≈29 MB).

---

## 10. Important decisions and guidelines
1. **Never invent facts.** Missing data shows exactly "Need data from WMC" (red). No "to be confirmed", "pending confirmation", "sample", "verification in progress" labels.
2. **No Souvenir page citations** ("Souvenir p…", "verified against…") on the site; keep the content itself.
3. **No em-dashes** in site text.
4. **Names as printed** in WMC sources; not translated.
5. **Payments are out of scope** — membership submissions are *interest*, not approval.
6. **No personal phone numbers/emails** on the public site — designation-based emails and the helpdesk only.
7. Keep the visual identity: greens + kasavu gold + cream, Cormorant Garamond / Source Sans 3 / Source Serif 4 / Manjari, square-cornered cards with gold borders.
8. Pledged / Paid / Delivered never merged; unevidenced outcomes hidden.
9. One canonical record per project/event; credit all contributors.
10. Small requests = change only the requested element; don't redesign.
11. Leadership groups follow the **official 2026–28 poster** only.
12. Test logins and prototype-only buttons must be removed before launch.

---

*Prepared from the live project files on 7 November 2026. Where this document and the files disagree, the files are authoritative.*
