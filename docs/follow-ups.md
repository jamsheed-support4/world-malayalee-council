# Follow-ups

Items to fix before launch. Add new items at the end with the next number; mark an item done by moving it to "Done" with the date and what was changed.

## Before launch

Checklist drawn from the open items below (14 November 2026). Tick an item when it is done and move the numbered item to "Done". Items marked **WMC** need an answer or material from WMC; the rest is setup work.

**Must be done (the site is wrong or broken without them)**

- [ ] **Form service** (16, 23, 24): choose the service, set `NEXT_PUBLIC_FORM_ENDPOINT` in the Cloudflare Pages build environment, and send a real test submission from each of the ten forms. The service must send the confirmation emails the forms promise ("We confirm every subscription by email", "A copy has been sent to your email", the dialog's acknowledgment copy), or that wording must change first.
- [x] **Track my enquiry wording** (23): done 16 November 2026. The Contact lede and the Contact form confirmation now say "Every enquiry gets a reference number. Quote it when you contact the helpdesk." (Malayalam drafts on the review list).
- [ ] **Souvenir PDF** (8, 24): upload `reference/WMC-Souvenir-2026.pdf` to Cloudflare R2 and set `NEXT_PUBLIC_SOUVENIR_PDF_URL`; the download, open and viewer buttons appear and the CSP allows the host.
- [ ] **WMC: Social media links** (15): the official Facebook, Instagram, YouTube and LinkedIn URLs into `src/content/site.json`. Until then every page's footer shows four unlinked icons with "Need data from WMC".
- [ ] **WMC: Malayalam review** (14): a native speaker reviews `docs/malayalam-review.md` (855 drafts, 2,030 texts from the reference), the corrections are applied, and `pnpm ml-review` shows a Status on every row.
- [ ] **WMC: Legal pages** (23): approval of the four policies, then remove the "Draft, awaiting Council approval" badge and update "Last updated"; the retention periods and the jurisdiction (both "Need data from WMC").
- [ ] **WMC: Office phone** (15): confirm `+1 214 684 3449` (footer, every page) is an office line, not a personal number.
- [x] **Decide: font of English text on Malayalam pages** (25): decided 16 November 2026, design fonts first with Manjari as the fallback (see Done).
- [ ] **WMC: Need data from WMC** (`docs/need-data-report.md`, `pnpm need-data`): 156 items on 56 pages show the red "Need data from WMC" marker. Send the report to WMC, and agree which pages may launch with markers.

**Launch day (outside this repository)**

- [ ] **Daily rebuild** (19): create the Cloudflare Pages deploy hook and save it as the repository secret `CLOUDFLARE_DEPLOY_HOOK_URL`, so events move to Past on their own.
- [ ] **Old hosts and domains** (24): the staging host `wmc.creativeclub.in` 301s every path to production and is removed from Google (Search Console Removals); WMC decides on the related domains (inventory M055–M063).
- [ ] **Search Console**: verify the production domain and submit `https://worldmalayaleecouncil.org/sitemap.xml`.
- [ ] **Custom domain**: connect the custom domain in Cloudflare Pages.
- [ ] **Indexing**: confirm the real domain has no `noindex` header and PageSpeed SEO = 100.
- [x] **Performance** (24): done 16 November 2026. Live PageSpeed Insights: mobile 87–100, desktop 98–100.

**Final checks on the launch build**

- [ ] `pnpm lint`, `pnpm typecheck` and `pnpm build` pass (the build runs the content, glyph, SEO and search checks).
- [ ] `pnpm content-audit` reports no findings (`docs/content-audit.md`).
- [ ] `pnpm need-data` and `pnpm ml-review` are re-run, and their reports are the ones sent to WMC.
- [ ] A `pnpm dev` pass of every route type in English and Malayalam, 1440 and 375px, shows no console errors or warnings.
- [ ] `pnpm screenshots`: the reference comparison is reviewed page by page.

**Can wait until after launch (WMC answers that improve content)**: Kurian A (5), Gallery albums "RAK Onam 2026" and "Conference cities" (9), real videos (10), anniversary archive values (12), founders roll links (17), ambassadors (18), event and conference material (19), news article texts and video titles (22), cookie choices for embeds and maintenance times (23).

---

## 5. "Kurian A": not linked

Added 9 November 2026 (batch 2). Status: **question for WMC.**

- The AI seminar (event `ai-seminar-2025` and its news item) names "Kurian Anjilimoottil" as keynote speaker. The organisation data has a person "Kurian A". They may be the same person, but the spelling isn't an exact match, so the records are not linked.
- Question for WMC: "Is Kurian A the same person as Kurian Anjilimoottil?" If yes, add the alias in `TEXT_ALIASES` in `scripts/extract/records.ts` and run `pnpm extract`.

## 6. Small differences inside batch 2 data

Added 9 November 2026 (batch 2). Status: **review.**

- **Conference image alt text:** the History page uses "<city> <year>" as alt text; the home journey uses a description of the landmark ("Statue of Liberty seen from Liberty State Park, Jersey City"). `conferences.json` stores the landmark description.
- **Karunya timeline:** the reference shows "· precision: unknown" for two rows; these are stored with `precision: null`. The Dubai "Sneha Veedu" timeline entry and contribution row show "Date {needData}" and also store `date: null`; Wayanad shows "Amount {needData}." and stores `amount: null`; "Remaining houses, total cost and completion" has `when: null`.
- **Event reports:** every event's report text is the same as its summary, so the event page never shows a separate report or its source. Both are stored as null.
- **Anniversary archives** (`ANNIV` in `WMC History.dc.html`) are not extracted yet. Their text includes "To be transcribed from the original", "publisher and copy: need data from WMC" and "Need data from WMC from the founding records", which need handling when that batch is done.

---

## 7. Prototype placeholder text: hide when building pages

Added 9 November 2026 (batch 2). Status: **decided: hide.**

These are template text in the reference, not content, and were not extracted. Leave them out when building the pages: History "Report being collected", "Report and photographs being collected", "Photograph being collected" (shown even where a photo exists), and "Cover scan awaited" on every Anniversary Archives item; Impact "Content owner (internal): Global Projects Office · verified by the editorial team".

Similar status notes to check at the same time: History "To be added from the authenticated archive", "Album being collected…", "To be added once a copy is received"; Impact "Projects marked Need data from WMC are being checked by the editorial team" and "No project matches. Statuses are being verified during migration."; Events "New events appear here once approved"; Home "Figures behind each of these are with the General Secretariat for authentication and are shown as {needData} until confirmed." (kept as message `Home.figuresBehindEachOfThese`); Resources "More videos are being added."

Hidden on the Impact, Events and History pages (decided 10 November 2026, branch `page/impact-events-history`; these are template text in the page code, not data, so nothing changes in `docs/extraction-log.md`): Impact "Projects marked Need data from WMC are being checked by the editorial team" (the bullet is left out), "Statuses are being verified during migration." (the empty-filter message keeps "No project matches. Clear the filters."), "Content owner (internal): …"; Events "New events appear here once approved"; History "Report being collected", "Report and photographs being collected", "Photograph being collected", "Cover scan awaited", "Items are added once the editorial team confirms them.", and the conference page's four placeholder blocks ("Report being collected.", "To be added from the authenticated archive.", "Album being collected…", "To be added once a copy is received."). The reference's "precision: unknown" on two Karunya timeline rows is left out (stored as `precision: null`).

Hidden on the About and Governance pages (decided 9 November 2026, branch `page/about-governance`; each is logged as "status note removed" in `docs/extraction-log.md`): Election Commission "2026–28 members are not published until authenticated."; Past leadership "Earlier terms, back to 1995, will be added as the archive is authenticated." (the sentence after it, linking the Dallas committee, stays); By-Laws overview "The list of amendments, with dates and articles changed, will be published once confirmed by the Secretariat." (replaced by `<NeedData />`); Vision box label "Pending approval"; Advisory Board "the Chairman will be shown as confirmed once the Secretariat approves."; founders roll source "; name pending".

## 8. Souvenir 2026 PDF: R2 URL needed

Added 9 November 2026 (batch 3). Status: **needs the hosted URL.**

- The Souvenir (about 61 MB) is not stored in the site. `publications.json` holds `file: "souvenir2026Pdf"`, and `src/lib/config/files.ts` maps it to `NEXT_PUBLIC_SOUVENIR_PDF_URL`. Upload `reference/WMC-Souvenir-2026.pdf` to Cloudflare R2 and set that variable in Cloudflare Pages. Until then `fileUrl()` returns null.
- **Publications page (decided 9 November 2026):** when `fileUrl("souvenir2026Pdf")` is null, hide the Download PDF and Open in new tab buttons and the viewer, so there are no broken links.

## 9. Gallery: albums to check with WMC

Added 9 November 2026 (batch 3). Status: **question for WMC; kept as displayed.**

- **"RAK Onam 2026 celebration"** (`p-rak-onam-2026`, 25 photos): every photo in this album is from the 14th Biennial Global Conference 2024 in Trivandrum (the captions and file paths say so). Ask WMC for the Onam 2026 photos, or whether to rename or remove the album.
- **"Conference cities, 1995–2014"** (`journey`, 10 photos): captions are generic ("Conference city 1, landmark") with credit "WMC archive". `conferences.json` already has a description of each landmark; ask WMC whether to use those as captions.
- **Display rules, not data:** on the photo cards the reference shortens captions (it drops the "Houston Province · " part) and labels regions "Global Council" / "<Region> Region". The full caption is stored; apply these rules in the gallery component.

## 10. Video library: 3 demo items left out

Added 9 November 2026 (batch 3). Status: **project decision, 9 November 2026; question for WMC.**

- The reference's "Video library" list (2026 opening session, ALTIUS information session, Women's Forum Europe) has no videos: a generic youtube.com link and an unknown speaker. It is prototype demo text and was not extracted. Only the 2 YouTube videos are in `videos.json`. Ask WMC for real conference and forum videos.

## 11. FAQ: no Malayalam in the reference

Added 9 November 2026 (batch 3). Status: **question for WMC.**

- None of the 16 FAQ questions or answers has Malayalam in the reference, so `/ml/faq` would show English. All 16 are on the Malayalam review list (item 14). Until translations arrive, mark the English text `lang="en"` inside the Malayalam site.
- **Track my enquiry wording (decided 9 November 2026):** two answers mention tracking an enquiry with its reference number ("How long will a reply take?", "I lost my enquiry reference"), while Track my enquiry is hidden in Phase 1. At page build, reword the tracking part to "contact the helpdesk with your reference number". `faq.json` keeps the reference wording until then.
- **Done 11 November 2026 (branch `page/forms-legal-search`):** "How long will a reply take?" now ends "If you need to follow up, contact the helpdesk with your reference number." (`FAQ_REWORDED` in `scripts/extract/resources.ts`, logged in `docs/extraction-log.md`). "I lost my enquiry reference" does not mention tracking ("send a new enquiry and mention the date you wrote"), so it is unchanged. The FAQ page marks the English text `lang="en"` on `/ml/faq`.

## 12. Anniversary archives and publications: unknown values

Added 9 November 2026 (batch 3). Status: **question for WMC.**

- 1995 convention programme: the reference says the wording is "To be transcribed from the original"; stored as `wording: null` (renders `<NeedData />`). Its note is stored as "{needData} from the founding records".
- 2025 anniversary publication: note stored as "Wording as printed · publisher and copy: {needData}". These two notes have no Malayalam (the reference builds it by splitting at " · ").
- Publications: the 2025 anniversary publication's action is `null`, and the World Malayalee Journal shows "Copies: {needData}".

## 13. Message files: what was left out

Added 9 November 2026 (batch 3). Status: **review when building pages.**

- `src/messages/en.json` and `ml.json` hold 1,359 messages per language, generated by `pnpm extract` into namespaces by page (Common, Nav, Home, About, …). `Metadata` and `NotFound` are hand-written and kept. Don't edit generated namespaces by hand; the next `pnpm extract` overwrites them.
- 284 English texts whose Malayalam is already stored with the content are not in the message files (listed in `docs/extraction-log.md`, "Messages"). When a page needs one as a label, read it from the content or add a hand-written message.
- 60 strings were not used: placeholder labels ("Pending verification", "Sample album", "to be confirmed"), Souvenir page citations, values that are wholly unknown (the members figure: the page renders `<NeedData />`), and one string shown only in the staff tools. Each is listed under "message not used" in the log.
- `Common.needData` is the label for `<NeedData />` ("Need data from WMC" and its Malayalam). It is the only message allowed to contain that text.

## 14. Malayalam review list

Added 9 November 2026, updated 14 November 2026 (branch `polish/malayalam-qa`). Status: **Malayalam drafts written; send docs/malayalam-review.md to a native speaker (WMC) for review.**

- **Review file:** `docs/malayalam-review.md` (`pnpm ml-review`) lists every Malayalam text the site shows, grouped by page, with an ID, English, Malayalam, **Status** and **Corrected Malayalam** columns: 2,888 texts, of which 855 are drafts written for this site (`Draft`), 2,030 come from the reference (`Reference`, check them too) and 3 are deliberately English (`English only`: the header wordmark "World Malayalee" / "Council" and the language name "English"). The reviewer fills only Status (`OK` or `Corrected`) and Corrected Malayalam; re-running the script keeps both, matched by ID, and shows `Applied` once a correction is in.
- **What was drafted** (14 November 2026, in the style of the reference's own Malayalam): all hand-written message namespaces (page titles and descriptions, the site shell, every page's labels, the forms, the enquiry dialog, legal and search pages: 580 messages in `src/messages/ml.json`, keys in `DRAFT_MESSAGE_KEYS`), 9 generated form labels (`ML_MESSAGE_DRAFTS`) and 275 label-like content texts in 16 content files (`ML_CONTENT_DRAFTS`: the 16 FAQ questions and answers, form options, role titles, body and forum names, project labels and similar), all in `scripts/extract/ml-drafts.ts`. Each content draft is logged in `docs/extraction-log.md` as "Malayalam draft (awaiting native review)".
- **Not drafted** (long prose; stays English with `lang="en"` until WMC supplies Malayalam): the legal policies, project, province, event and news texts, articles, the By-Laws, photo captions, and the titles and descriptions of pages built from that content (for example `/ml/impact/karunya-bhavanam`).
- **Applying corrections:** drafts in `scripts/extract/ml-drafts.ts` (content and generated messages, then `pnpm extract`) or `src/messages/ml.json` (hand-written namespaces); reference Malayalam through `scripts/extract-content.ts`. Then `pnpm build && pnpm ml-review`. Close this item when every row has a Status.
- **Leftover English on /ml pages** (scan in the same file, 14 November 2026): no UI label is English any more. The Contact dropdown in the utility bar had no label, so Radix named it "Main" (English on `/ml`, and a second "Main" landmark on every page); it now uses the translated "Contact". Country and state options in the forms, directory country lists, region territories, the province "Area covered" place names, photo alt texts with no Malayalam and leader photos now carry `lang="en"`. What remains (53 texts on 46 pages) is English content where a `lang` attribute does not help or doesn't belong: 50 page titles and descriptions of untranslated content (a `<title>` cannot carry its own language), two English quotations inside a Malayalam article (`article-13`), and one gallery section label.
- **Newsletter region select (fixed 16 November 2026):** at 320px the native select cut off "ആഗോള വാർത്തകൾ മാത്രം" and "India, including Kerala Council". The chosen option now shows in a box that wraps to a second line, with the real select on top (see Done). The option is noted for the reviewer in `docs/malayalam-review.md` ("Notes for the reviewer").

## 15. Site shell (header and footer)

Added 9 November 2026 (branch `ui/shell`). Status: **check with WMC / review when building pages.**

- **Office phone** `+1 214 684 3449` is shown in the footer (`src/content/site.json`). Confirm with WMC that it is an office line, not a personal number (audit.md item 7).
- **Social links (must be done before launch):** WMC's Facebook, Instagram, YouTube and LinkedIn URLs are unknown; the official URLs are being requested from WMC. The footer shows the four icons unlinked with `<NeedData />`. Add the URLs to `src/content/site.json` and the icons become links.
- **Top-level menu items are buttons:** in the reference, hovering "About" opens the panel and clicking it goes to the first page. With Radix Navigation Menu the top-level item opens the panel on hover, click or keyboard; the first page is the first link in the panel.
- **Malayalam menu on its own row:** the Malayalam labels don't fit in the logo row, and the reference overflows sideways at 1440px (its Join button is cut off). The Malayalam header uses the reference's 901–1179px layout (menu on a second row) at every desktop width.
- **Utility bar on phones (480px and below):** the reference hides FAQ and Contact there and keeps only the Member login icon. Member login is left out, so Contact stays visible.
- **`404.html`** (`src/app/not-found.tsx`) is English only and has no header or footer. It is replaced by the `#lg-404` page later.

## 16. Home page (branch `page/home`)

Added 9 November 2026. Status: **check with WMC / do with later pages.**

- **Enquiry dialog not built yet:** old hashes `#enquiry`, `#enquiry-general` and `#enquiry-event` go to `/contact?topic=general` / `?topic=event` (`src/lib/legacy-hash-map.ts`). Build the dialog with the Contact page and switch these back to "open the dialog on `/`" as the route map says. **Done 11 November 2026:** the dialog opens for these hashes on any page (follow-up 23).
- **Form service URL needed (must be done before launch, decide by Day 8):** the form service is not chosen yet. `src/lib/forms/submit.ts` posts to `NEXT_PUBLIC_FORM_ENDPOINT`; until it is set in Cloudflare Pages, the newsletter form keeps its fallback (the service is unavailable, email the helpdesk). Choose the service, set the variable and test a real submission.
- **Wayanad project note:** the reference's note says "Global · Fund assurance"; the page builds the note from the project data, which says "Rehabilitation fund assurance".
- **Province names in the region cards** come from `provinces.json`: "German" (reference card: "German Province") and "Dadra and Nagar Haveli & Daman and Diu" (reference card: "Dadra & Nagar Haveli and Daman & Diu").
- **Leader names on the Malayalam page** stay in English (CLAUDE.md: never translate names); the reference shows them transliterated.

## 17. About, Governance and By-Laws pages (branch `page/about-governance`)

Added 9 November 2026. Status: **check with WMC / do with later pages.**

- **Links to pages not built yet**: "Share a record", the enquiry-form links (Current leadership, Election Commission) go to `/contact?topic=general`; the Alongside the Council "Forums" card now goes to `/forums` (done 10 November 2026, `PAGE_ANCHORS` in `scripts/extract/pages.ts`), and "See the full timeline" / "See all 15 Global Conferences" / "See the conference in the timeline" go to `/#journey`, as in the reference. Switch to `/forums` and `/history/conferences` once those pages exist if WMC prefers.
- **By-Laws PDF** (2 MB) ships with the site at `/files/WMC-By-Laws.pdf` (`LOCAL_FILES` in `src/lib/config/files.ts`, copied by `pnpm images`).
- **Path redirects**: `public/_redirects` now has the About, Governance, Global Network and Forums rows from route-map §3. Add the other rows with their pages.
- **Sitemap and robots** are not generated yet (CLAUDE.md quality bar). Add them once more sections exist.
- **Founders roll links (question for WMC):** names that match a person exactly are linked to `people.json` (K.P.P. Nambiar, Andrew Pappachen, Dr. T.N. Seshan IAS, Thomas Arambankudy, Jolly Thadathil, Mercy Thadathil). The Germany pioneers "Joseph Mathew" and "Antony Thevarpadam" are shown as plain text, not linked (decided 10 November 2026; `NOT_LINKED` in `scripts/extract/pages.ts`). Ask WMC: "Are the Germany pioneers Joseph Mathew and Antony Thevarpadam the same people as the German Province Vice Chairman Joseph Mathew and the Frankfurt Province executive member Antony Thevarpadam?" If yes, remove them from `NOT_LINKED` and run `pnpm extract`.

## 18. Global Network and Forums pages (branch `page/network-forums`)

Added 10 November 2026. Status: **check with WMC / do with later pages.**

- **Directory map left out (decided 10 November 2026):** the reference's "Map (preview)" toggle carried the note "Preview only, the map goes live after every location and status is verified". The directory shows the list only. Add the map (province pins are in `provinces.json` as `networkPin`) once WMC confirms the locations and statuses.
- **Kerala Council (decided 10 November 2026):** a box on the India page (`/global-network/india#kerala-council`), not a page of its own. The route map and `_redirects` were updated.
- **Membership form must read the province link:** "Register your interest in this province" goes to `/get-involved/membership?region=<region>&province=<province>`. When the membership form is built, pre-select region and province from these parameters. **Done 11 November 2026** (follow-up 23).
- **Ambassadors:** the reference's ambassador list is empty, so the directory and Find page never show an ambassador. Ask WMC whether there are WMC Ambassadors to list by country.
- **Hidden status notes:** "Earlier committees will be added from the authenticated archive." (regions with no 2024–26 committee: the box is left out), "the Secretariat is reconciling the two figures", "final baseline to be fixed by the Secretariat", "statement to be linked once published", "Content owner (internal): …" and the province "Awaiting confirmation by the Regional Secretary" are left out, as with follow-up 7.
- **Regions without a 2026–28 committee** (Africa, Far East & Australia): answered by WMC, 24 November 2026: both regions are not active in the 2026–28 term. Their region pages stay; the regional committee box shows "Not active in the 2026–28 term" (no `<NeedData />`) and the status shows Inactive. Their empty Women's and Youth Forum wings are not shown on the forum pages. Set in `scripts/extract/supplied-regions.ts`. Still open: the "6 Regional Councils" figure and other region counts are unchanged until the project owner decides; the Election Commission regional member seats for these two regions still show `<NeedData />`. Closed.
- **Province pages match the reference province view (10 November 2026):** hero province picker (chips per region, hover, focus or tap to open; "All" opens every province and, when clicked, goes to the full list at `/global-network#provinces`; Kerala Council box under India), province search in the hero, "Viewing … · ← All provinces", name badge, 2+2 info cards, the committee note with the previous term written out, and the reference's committee cards. Agreed differences: the demo state toggle (Active / Under formation / Inactive) is removed; "Content owner (internal)" and the photo placeholder word "PHOTO" are removed; square card corners; choosing a province opens `/global-network/<region>/<province>` instead of switching the view in place.
- **Province status source:** "Official WMC province list, 2026", as the reference shows for every active province.
- **Global Network tabs open their own page at the top (10 November 2026):** Directory `/global-network`, Regions `/global-network/america`, Provinces `/global-network/provinces` (the reference's "All provinces" view: hero picker, "Hover a region to browse its provinces, or search by name", one column per region), Find and search `/find`. The "All" chip and "← All provinces" go to `/global-network/provinces`; `#net-province` and `/global-network/province` redirect there. The province list that was at the bottom of the directory is removed (the reference directory has none). The Global Network pages use the reference's page width (1240px, 32px gutters, 18px on phones).
- **Find page:** "Search the whole site" is a link to `/search` (built later with Pagefind).

---

## 19. Impact, Events and History pages (branch `page/impact-events-history`)

Added 10 November 2026. Status: **check with WMC / review.**

- **Daily rebuild (follow-up 4, decided):** `.github/workflows/daily-rebuild.yml` calls a Cloudflare Pages deploy hook every day at 00:15 UTC (and on demand from the Actions tab). The hook URL is the repository secret `CLOUDFLARE_DEPLOY_HOOK_URL`; without it the workflow logs a warning and does nothing. An event moves to Past on the first build after its last day (UTC).
- **No upcoming events:** the reference shows the filter bar and "No upcoming events match these filters. New events appear here once approved." The new page hides the filters and shows "There are no upcoming events at the moment." with a link to Past events.
- **Filters show only real options:** event region, type and year options come from that tab's events, and the project region options from the projects on that page (the reference used a fixed list of seven regions for events). A dropdown with one option or none is left out. The project status filter keeps the reference's Ongoing and Completed (Planned has no projects, so it is left out; Wayanad's "Rehabilitation fund assurance" shows under All statuses only, as on the reference).
- **Event pages** keep the reference's four lists with their empty texts (Related projects, Video links, Press links, Source references); the album stays hidden, as on the reference. Ask WMC for event photographs, videos and press links to fill them.
- **"Register interest"** on an upcoming event goes to `/contact?topic=event` until the enquiry dialog is built (follow-up 16). **Done 11 November 2026:** it opens the enquiry dialog on the event page.
- **Conference images:** cards and conference pages use the stored landmark description as alt text (follow-up 6); the reference used "<city> <year>".
- **"More projects"** lists the other detail pages in the data order (Mangalyam, IHMF, Poonthura, Women's aid, ALTIUS, Sharjah); the reference used its own order (ALTIUS second).
- **Conference pages** show the landmark photograph, the card line and "← All conferences" only: all four blocks on the reference were placeholders (follow-up 7). Ask WMC for conference reports, officers elected, albums and souvenirs.

## 22. News and Resources pages (branch `page/news-resources`)

Added 11 November 2026. Status: **check with WMC / review.**

- **Pages:** `/news` (25 items, newest first), `/news/<year>/<slug>` (25), `/news/press-coverage`, `/resources/photos`, `/resources/videos`, `/resources/publications`, `/resources/articles` and `/resources/articles/<slug>` (23), in English and Malayalam. Each tab is its own page. `public/_redirects` has the route-map §3 rows for `/resources`, `/news/videos`, the old-site news URLs, `/wmc/wp-content/uploads/*` and `/confrence.mp4`.
- **Filters (follow-up 3, done):** the News region, forum and type dropdowns show only when the data gives more than one option. Today only Region shows (every item is "Announcement" with no forum). The articles language filter shows because there are English and Malayalam articles.
- **News article page:** the reference showed an empty grey photo box and "Article text to follow." for every item (the data has no photo or body text). Both are left out; the page shows the summary, source and media enquiries line. Ask WMC for full article texts and photos.
- **Video library:** the reference's three demo items are left out (follow-up 10); the section keeps its heading and text and shows `<NeedData />`. "More videos are being added." is hidden (follow-up 7). The two YouTube videos are still labelled "WMC video 1 / 2", as on the reference; ask WMC for their titles.
- **Publications:** Download PDF, Open in new tab, the viewer button and the "The PDF is large…" note are hidden until `NEXT_PUBLIC_SOUVENIR_PDF_URL` is set (follow-up 8); the cover is then not a link either. "Read above" now links to the Biennial Report and "Read and download on the By-Laws page" to `/governance/by-laws` (plain text on the reference).
- **Articles:** the reader is its own page instead of opening in place. Its hero keeps "Articles and perspectives" (as the reference) but as a paragraph; the article title is the page's h1. "Propose an article" goes to `/contact?topic=general` (follow-up 16). **Done 11 November 2026:** it opens the enquiry dialog.
- **Structured data:** news items carry `NewsArticle` and articles `Article` (`src/lib/seo/jsonld.tsx`); articles use the Souvenir's month (2026-08) as the publication date.
- **Gallery:** the photo viewer and the press clipping viewer use yet-another-react-lightbox (loaded only when opened) instead of the reference's own dialogs. The masonry is laid out for 1, 2, 3 and 4 columns and CSS picks one by width (no layout jump while the page loads), with card heights from the image sizes. Album card labels follow follow-up 9.
- **Resources eyebrow links to the photo gallery (11 November 2026):** "Resources" in the hero is a link to `/resources/photos`, the first page of the group (plain text on the reference). `SectionFrame` now requires `section.href`, so a section without a landing page fails `pnpm typecheck`. A `pnpm dev` check of all 42 page types (English and Malayalam, 1440px and 375px) found no console errors or warnings apart from the 404s in follow-up 21.
- **Press:** social post cards have square corners (design system) instead of the reference's rounded ones; the outlet's Facebook or Instagram embed loads only after "Show the post".

## 23. Forms, legal, system and search pages (branch `page/forms-legal-search`)

Added 11 November 2026. Status: **check with WMC / review.**

- **Pages:** `/get-involved` (shows the membership route, as the reference opens on it; canonical `/get-involved/membership`), the six routes `/get-involved/{membership,start-a-province,ambassador,volunteer,partner,support-a-project}`, `/contact`, `/faq`, `/newsletter`, `/newsletter/unsubscribe`, `/privacy`, `/terms`, `/accessibility`, `/cookies`, `/search`, `/maintenance`, `/404` (also `404.html` and `ml/404.html`) and the 500 error boundary, in English and Malayalam. `public/_redirects` has `/contact/track`, `/wmc/index.php/services/` and `/wmc/index.php/contact-us/`.
- **Forms:** every form posts through `src/lib/forms/submit.ts` with `form`, `reference` (`WMC-ENQ-<year>-<6 digits>`, made in the browser), `locale`, `page`, `submittedAt` and, where the reference routes it, `office`. Without `NEXT_PUBLIC_FORM_ENDPOINT`, or when the request fails, the form keeps what was typed and shows "The enquiry service is unavailable. Please email info@worldmalayaleecouncil.org." (the reference dialog's wording) on every form. Tested 11 November 2026 against a local echo endpoint: all ten forms send the expected payload. A filled spam trap is ignored silently, as in the reference (the dialog shows its "blocked by spam protection" message).
- **Email promises (decided 11 November 2026: keep the reference wording):** the Newsletter page says "We confirm every subscription by email" and shows "Check your inbox"; Get Involved says "A copy has been sent to your email"; the dialog says "A copy of this acknowledgment has been emailed to …". The prototype "Open the confirmation link" box is hidden. **The chosen form service must send these emails (follow-up 16), or this text must change before launch.** There is no confirmation-link page yet.
- **Track my enquiry (decided 11 November 2026: hide the links, keep the sentences; reworded 16 November 2026, see Done):** "Track this request →", "Track this enquiry" and "Already wrote to us? Track your enquiry" are left out. The Contact lede ("…a reference number you can track") and the confirmation ("You can check progress at any time…") keep the reference wording, so they promise tracking the site does not offer yet. Reword them, or build the page in Phase 2.
- **Legal pages:** the "Draft, awaiting Council approval" badge is kept (decided 11 November 2026). **Remove it once WMC approves the policies**, and update "Last updated" (23 September 2026, from the reference). "Retention periods: need data from WMC." and "Jurisdiction: need data from WMC." render with `<NeedData />`. Questions for WMC: the retention periods, and the jurisdiction the Council is registered in.
- **Cookie preferences** are saved in the browser (`wmc.cookies`, as the reference) but nothing reads them yet: YouTube and social embeds load on a click anyway. Wire the "Video and media" choice to the embeds if WMC wants it.
- **Maintenance page:** the reference's status box held example times ("23 September 2026, 21:00 UTC") and is left out. Add real times when a maintenance window is planned.
- **500 page:** a static site has no server errors; `src/app/[locale]/error.tsx` shows it when a page fails in the browser, with the time and a `WMC-ERR-…` reference.
- **Membership form:** adds a state field (user request): a list when the country has one (then required, as in the reference enquiry dialog), otherwise optional free text. `?region=&province=` preselects both. The reference's English / മലയാളം pill switched only the form's language; here it opens the same page in the other language.
- **Office routing** ports `wmc-store.js` but matches whole words: the reference matched any substring, so California's alias "la" sent an Irish request to the America office.
- **Small wording choices:** the phone code list's empty option reads "Code" (the reference dialog's word; the Get Involved page showed "+, ", a leftover of a removed dash) and empty selects read "Select…" (the reference showed "-"). The dialog does not guess the visitor's country from the time zone (the reference's `guessCountry`).
- **Enquiry dialog:** Radix Dialog in the site shell; the form and its lists (`/data/form-options.json`, `/data/states.json`) load when it first opens. It opens for `#enquiry`, `#enquiry-general` and `#enquiry-event` on any page and for the former `/contact?topic=` links (Founders "Share a record", Current leadership, Election Commission, event "Register interest", "Propose an article"). Focus returns to the link that opened it.
- **Site search** (new; the reference had a short link list in a dialog): Pagefind indexes `<main>` of every page after the build (`scripts/build-search.ts`, 428 pages, one index per language), with filter tabs by kind of page. Before a search it lists the reference dialog's first eight links. No results show the reference's `#lg-noresults` block with the visitor's term. Search does not work in `pnpm dev` (the index exists only after `pnpm build`); the page says so.
- **Bug found and fixed during the check:** a root `not-found.tsx` that set the locale to English made every `/ml` page render in English. The root file stays minimal (Next renders it with every page); the full 404 page lives in `src/app/[locale]/404` and `[locale]/not-found.tsx`.

## 24. SEO, performance, accessibility and security polish (branch `polish/seo-performance`)

Added 12 November 2026, updated 14 November 2026. Status: **launch-day tasks.**

- **Live PageSpeed Insights (16 November 2026):** mobile 87–100, desktop 98–100.

- **Lighthouse mobile, 14 November 2026** (median of 3; the three builds measured back to back, because this machine's speed varies from day to day, so numbers from different days are not comparable). Original = before this branch, round 1 = commit `fc209b7`, round 2 = this update.

  | Page | Original | Round 1 | Round 2 | A11y / BP / SEO now |
  |---|---|---|---|---|
  | Home | 51 | 67 | 71 | 97 / 100 / 100 |
  | Province (Dubai) | 78 | 85 | 88 | 96 / 100 / 100 |
  | Gallery | 81 | 81 | 84 | 96 / 100 / 100 |
  | Article | 80 | 86 | 89 | 96 / 100 / 100 |
  | Membership | 78 | 80 | 82 | 97 / 100 / 100 |

  Conditions: `out/` served locally with brotli and clean URLs, Lighthouse 12.8.2, simulated mobile throttling. Home's Total Blocking Time swings between runs (from 240 to 800 ms on the same build) as the simulation scores a few borderline tasks. Remaining cost is mostly the fonts the design uses (Cormorant Garamond, Source Sans 3, Source Serif 4, Oswald: about 130 KB), the React and Next runtime (about 110 KB) and, on home, the size of the page. Tried and dropped (no measurable gain): inlining the CSS, turning font preloading off, preloading Source Serif. Re-measure on PageSpeed Insights after the first Cloudflare deploy.
- **Fonts audit (14 November 2026):** measured in the browser on every route, both languages. Cormorant Garamond, Source Sans 3 and Source Serif 4 are variable fonts (one file covers every weight), Oswald loads only 700, Manjari 400 and 700 are both used, and the other subsets (Latin Extended, Cyrillic, Greek, Vietnamese) download only when a page has those characters (Latin Extended is needed for some names). No unused weight or subset to remove. Cormorant 500 is still needed (By-Laws italic text).
- **English pages no longer download Manjari (round 2).** The Malayalam words English pages show (hero and section watermarks, the "മലയാളം" language switch in the utility bar, footer and membership form, and the footer's Malayalam name) are painted from images of the same words in Manjari, rendered by Chromium from the site's own font files (`<MlWord>`, `scripts/ml-glyphs.ts`, `pnpm ml-glyphs`; `pnpm build` fails when a word has no image). On English pages the text stays for screen readers in a system font; Malayalam pages show the text itself. Checked against the earlier build: every word's box is within 0.03px, the watermarks match pixel for pixel, and the small labels have the same size, position and weight; on Windows desktop real 12–13px text is drawn with sub-pixel (colour-fringe) anti-aliasing that an image cannot copy, so the small labels look a little softer there when zoomed in (phones and Macs use greyscale anti-aliasing, so no difference). Manjari still loads on 19 of 216 English pages, all with Malayalam content: the 16 Malayalam articles, the articles list (titles and authors), `/cookies` (Malayalam inside a sentence) and `/newsletter` (the language list). **When a new Malayalam word is added to an English page** through `<MlWord>`, run `pnpm build && pnpm ml-glyphs && pnpm build`, and give the element that holds it the class `mlw-host`.
- **Home map, council and journey sections** render when they come near the viewport (`content-visibility: auto`, class `cv-section`, with measured heights per breakpoint for the scrollbar). The HTML is unchanged. Checked: the position and size of every element in the three sections is identical with it on and off (375, 1024 and 1440px, English and Malayalam); only the pulse animations differ, by their phase. Opening the page at an anchor (`/#journey`) renders the sections normally (`:target`), so the jump does not land on estimated heights.
- **Home anchors land on the heading (fixed 14 November 2026).** Opening the home page at a section (`/#council`, `/#regions`, `/#journey`, any of the 13 home section hashes, also `/ml#…` and old mockup hashes that map to a section) puts the section's heading 14px below the visible header and keeps it there while the page settles (`src/lib/settle-anchor.ts`, called from `LegacyHashRedirect`): after the browser's own jump the page still moved, as the header measures itself (hero height, scroll margin), fonts swap, images load and the lazy sections render, so it landed up to about 200px off. Each animation frame the heading is put back until it has stayed put for 0.6s after load (8s at most); any wheel, touch, key or pointer input stops it at once. While it runs the header treats the scrolls as programmatic, so it shrinks to the slim bar and does not spring back open. Checked: all 13 hashes, English and Malayalam, 375, 1024 and 1440px, two loads each (156 loads): the heading is within 0.5px of its place at 1.5s, 3s and 5s; also in `pnpm dev` (effects run twice there). A hash changed on the page itself (a click while already on home) keeps the smooth scroll it had.
- **Colours (decided 13 and 14 November 2026):** `#E5177E` is only in the logo image. The `pink` token is `#DF1479` for all pink text, buttons, pills and map dots (4.65:1 with white: Join WMC, Register your interest, Subscribe, the headquarters pill, council role labels, event dates); the header wordmark keeps `#FE3379`. Dark gold text on the darker creams and on mint uses `#926609` (`text-gold-text-strong`, 4.51–4.83:1): province committee role labels, the By-Laws contents numerals, the journey dates; `#9A6B09` stays for all other text (it passes on white and the main cream), borders and decoration. Lighthouse Accessibility now flags only the header wordmark (3.5:1; part of the logo, which WCAG exempts).
- **Colour tokens darkened for 4.5:1** (helper tokens outside the design system): `desc` `#6b7a72` → `#62716a`, `count` `#9aa49f` → `#62716a`, `meta` `#7a857f` → `#656e69`, `pick-meta` `#7a877f` → `#646f68`, `gold-faint` `#8a7a4e` → `#796b45`, `gold-pale` `#9a8b62` → `#776b4b`, `blank-text` `#8c8163` → `#746b52`.
- **Links inside text are underlined** (WCAG 1.4.1): the page frames removed the underline from in-text links (reference look: green, underlined on hover), and green against body text is 1.4:1. They keep the green and are now underlined. Also underlined: the privacy link in form consent text.
- **Focus ring** is gold with a dark green halo, so it shows on cream and on dark green (3:1, WCAG 1.4.11). Radix tab panels (home council tabs, pill tabs) no longer hide their focus ring.
- **Keyboard pass (built site, CSP on):** skip link first; mega menu opens with Enter and closes with Escape; mobile menu closes with Escape and now returns focus to the menu button; the enquiry dialog takes and traps focus and closes with Escape; the photo lightbox works with Enter, arrows and Escape and returns focus to the photo; journey carousel buttons are reachable; the membership form's empty submit moves focus to the first invalid field. No focused element without a visible ring on the pages checked (home, gallery, membership, Malayalam home and province, 1440 and 375px).
- **Messages per page (follow-up 20, done):** see Done.
- **Links prefetch on hover and focus, not on view** (`src/i18n/link.tsx`). Next prefetched every link in view as the page loaded (dozens a page), and each prefetch also loaded that page's scripts (for example the forms' validation code on every page with a Contact link). Navigation is still prefetched before the click on a pointer device or keyboard; on touch screens a page is fetched on tap.
- **Gallery:** the first photo loads eagerly with high priority (it is the largest paint on a phone). **Home hero:** an 828px variant was added (a phone was given the 1080px file); `pnpm images` now re-encodes when a group's width list changes.
- **Favicon:** the WMC logo, as in the reference (it was missing, so every page logged a `/favicon.ico` 404).
- **Content security policy** (`scripts/write-headers.mjs`): `default-src 'self'`; scripts and styles from the site (inline allowed, as the static export needs) plus `'wasm-unsafe-eval'` for Pagefind; images from the site and `i.ytimg.com`; frames from `www.youtube-nocookie.com`, `www.facebook.com`, `www.instagram.com` and the Souvenir PDF host; `connect-src` and `form-action` add the form service. Fonts are self-hosted (no Google Fonts address). **Set `NEXT_PUBLIC_FORM_ENDPOINT` and `NEXT_PUBLIC_SOUVENIR_PDF_URL` in the Cloudflare build environment**, or forms and the PDF viewer will be blocked. Zod runs in jitless mode in the browser (`src/lib/forms/zod.ts`) so it never needs `eval`. Checked: no CSP violations on home, gallery, videos (YouTube plays), press (social post loads), search and membership. The Facebook embed logs "Permissions policy violation: unload" from inside its own frame; that is Facebook's code.
- **Search and redirects:** `out/sitemap.xml` (426 pages with hreflang en, ml, x-default) and `public/robots.txt`; Organization data on the home page (name, logo, helpdesk email, founding date from `stats.json`; no social links, as they are `null`). `/wmc/` (old WordPress home, inventory M008) was missing from `public/_redirects` and is added. The FAQ structured data now escapes `<` (it did not). News articles' descriptions start with the date line shown on the page, so they no longer repeat their event page's description.
- **Launch-day tasks outside this repo (migration inventory M055–M063):** the staging host `wmc.creativeclub.in` should 301 every path to production and be removed from Google (Search Console Removals); the related domains (`worldmalayaleecouncil.net`, `worldmalayaleecouncilglobal.com`, `wmcamerica.org`, `wmcmiddleeast.com`, `wmchealthtourism.org`) are "Review" rows awaiting WMC's decision on ownership. These are DNS or Cloudflare bulk-redirect settings, not `_redirects` rows.
- **Malayalam pages share English titles and descriptions** where the reference has no Malayalam text (most event, forum and about pages). They are declared as alternates of the English page by hreflang, so the SEO check only requires uniqueness within one language. Malayalam metadata for these pages needs WMC's translations (follow-up 14).
- **Next.js 16.4.6** (from 16.4.5, with `eslint-config-next`): a backport release (route handler compression, Turbopack dev memory fixes, a Tailwind pin in create-next-app); nothing in it affects a static export.

## 26. Leadership update and Global Leadership page (branch `feature/leadership-directory`, 16 November 2026)

WMC's November 2026 update (44 appointments with photos) is applied by `pnpm extract` from `scripts/extract/supplied-leadership.ts` (decisions listed at the top of that file). The Global Leadership page (`/governance/leadership`) now shows Global Office Bearers, Global Executive Council, Global Cabinet, Global Advisory Board, Other Appointed / Honorary Roles, then every region with its committee, forum wings and provinces, with an "All Leadership" / Global / Regional / Provincial filter. This replaces the reference's three Global Council groups (agreed change). Executive Council and Cabinet membership is derived by `deriveBodies` (`src/lib/data/leadership-bodies.ts`); exceptions go in `bodiesOverride` on the role.

- [ ] **WMC: place of Chandra Pratap** (Middle East Region Secretary since 2 December 2026): the card shows no place. "Umm Al Quwain Province" was Johnson Baby's and is removed; WMC gave none for the new holder.
- [ ] **WMC: larger photos** (2 December 2026): Shabu Mustafa (295px wide), Saranya Unnikrishnan (363px) and Unnikrishnan V A (398px) may look soft on large or sharp screens.
- [ ] **WMC: Anil Thalavadi** (`anil-thalavadi`, Middle East Vice Chairman 2024–26) and Anil Thalavady (`anil-thalavady`, no post now): same person? Kept separate.
- [ ] **WMC: Housing Project** (30 November 2026): Prof. Sam Luke Mannikarottu is "Coordinator, WMC Housing Project", shown on his Global Office Bearer card only. No project page has that name: is it Karunya Bhavanam, the Wayanad Rehabilitation Fund, or a separate project? Not linked to any until WMC says. Display text only, not a Special Projects Chairperson post.
- [ ] **WMC: Malayalam spelling of "Prof. Sam Luke Mannikarottu"**: the Dallas 2026 and Souvenir text keep the reference's "പ്രൊഫ. സാം മണ്ണിക്കരോട്ട്" (without "Luke").
- [ ] **WMC: confirm Executive Council and Cabinet** (`pnpm leadership-report` → `docs/leadership-bodies-report.md`: 83 EC seats, 2 holders unknown; 20 Cabinet seats) before the page goes live.
- [ ] **Delete the old photo files after the page is confirmed:** `public/images/leadership/` (the 44 600px copies WMC sent; the site uses `source-images/leadership/` originals through `pnpm images`) and `public/images/people/babu-thomas-thottapillil-*` (the merged record's old photo).
- [ ] **WMC: possibly the same person** (kept separate; owner checking with WMC): Raju Kunnakattu (`raju-kunnakattu`: Europe Region Vice Chairman 2026–28, Arts & Cultural Forum Secretary 2024–26, photo supplied) / Raju Kunnakkatt (`raju-kunnakkatt`: Europe Region Vice President 2024–26, reference Global Network page, no photo); Thomson Kaipada (`thomson-kaipada`: Baden-Württemberg Secretary 2026–28, photo supplied) / Thomson Kalpada (`thomson-kalpada`: Baden-Württemberg Secretary 2024–26, handover sheet, no photo).
- [x] **Province page source line:** the seven provinces the update completed (German, Ireland, Sussex, Baden-Württemberg, UK, Belfast, UK North West) have `committeeSource: "completed"` and say "Source: 2026–28 committee as supplied by the Global Secretariat; previous term 2024–26", after the previous-term line.
- [x] **Forum pages:** the Women's and Youth Forum pages list the Europe wings' 2026–28 office bearers (Liya Cherian, Amaya Sony; Paul Varghese, Alrin Regi) first, labelled "Current term · 2026–28", with 2024–26 below as "Previous term · 2024–26" (same pills as the leadership box).
- [ ] **Leadership page size:** 351 cards (people appear in each section they belong to): 1.76 MB HTML but 38 KB with Brotli; about 5,400 elements, which Lighthouse may flag as a large DOM. Check PageSpeed after deploy; if needed, collapse the Executive Council or provinces behind a "Show all".
- **Photos:** Johnson Thengumpallil's original was replaced with a 4:5 crop. Every portrait is cropped to its frame (`object-cover`, centre top, in `<Portrait>`; no per-page positions). Sebastian Joseph's photo file says "(Jiji)"; the site shows "Sebastian Joseph" as the existing record does.
- **Committee cards** (province, region, Kerala Council) are one design: photo, gold role label, name, then "province · term" on province pages. 160px cards, two per row on phones (≤640px). Above 640px each card is centred in an equal-width column, so the cards spread across the section with equal space between them (17 November 2026, owner's request; before, they sat bunched in the middle): up to 6 per row by the list's width (container query), rows balanced (7 cards: 4 + 3), a shorter last row centred (`CommitteeCards` in `src/components/sections/network/parts.tsx`). The Global Leadership page cards and the /forums core cards wrap the same way (leadership: 1, 2 or 4 per row as before). Committee cards are in UNIT_ROLE_ORDER (`committeeCards` in `src/lib/data/network.ts`; Chairperson ranks as Chairman, labels unchanged). Since 18 November 2026 (owner's request) that is the CPST order: Chairman / Chairperson, President, Secretary / General Secretary, Treasurer, then Vice Chairmen, Vice Presidents, Associate / Joint Secretaries, Associate / Joint Treasurers, then every other post (forum wing posts, coordinators, members) in data order; posts of the same rank keep the data order. It applies to the region, Kerala Council and province pages and to the regional and provincial part of the Global Leadership page (`unitRankOf` in `src/lib/data/leadership-bodies.ts` reads "Joint", "General Secretary", "Vice-President", "WMC - Vice Chairman" and notes in brackets). The Global Office Bearers keep the chairman's order (GLOBAL_OFFICE_BEARER_ORDER), and the Executive Council and Cabinet rules still use `rankOf`, unchanged. Text lists (India other office bearers, previous-term lines) keep their data order. The reference's president-first layout and "Leads the provincial committee" line are gone (owner's request).
- [ ] **WMC: Baden-Württemberg Chairman 2024–26** is linked to `rajesh-pillai` (the Global VP, Umm Al Quwain) because the handover sheet and the reference give the same name "Rajesh Pillai". The 2026–28 Chairman is `rajesh-sivathanu-pillai`. Owner confirming with WMC which person held the 2024–26 post; not changed.
- **Brampton Province:** no map pins (none supplied), status "Active", no activities. The province count is 47 (`stats.json`, About "At a glance" source "45 provinces plus Al Ain and Brampton", home map legend).

## 27. Mobile check (18 November 2026)

`pnpm build`, then `pnpm mobile-audit` checks every exported page (436, English and Malayalam) at 320, 375, 390 and 768px: sideways scrolling, elements wider than the screen, text cut off or spilling out of its box, overlapping text, tap targets under 44px, body text and form fields under 16px, stretched images. It opens accordions and `<details>` first, then tests the header at each width (hamburger opens and closes by button, Escape and a press outside; every section expands; every menu link fits, is 44px tall and leads to an existing page; a link navigates; the language switch; the Contact dropdown from 641px; the wordmark clear of Join WMC at the top and scrolled). Results in `screenshots/mobile/summary.txt` and `report.json`, a full-page shot of every page at 375px in `screenshots/mobile/` (git-ignored; `pnpm screenshots` keeps that folder).

Rules now in place (900px and below unless noted):

- **Tap targets 44px.** Buttons, chips and pill tabs get more padding (`max-nav:py-…`, `max-nav:min-h-11`); stacked link lists (footer columns, menu sub-links, legal contents, 404 links) are 44px rows. Small text links use the `tap` utility (`src/app/globals.css`): an invisible 44×44px box on `::after`, so they look the same. Not for absolutely positioned elements or links inside a sideways-scrolling row (the box would add a scrollbar).
- **Reading text 16px.** Paragraphs, list items, descriptions, table cells and text boxes set in 12–15.5px go to 16px (unlayered rule in `globals.css`, uppercase eyebrows excluded); form fields are 16px up to 900px (was 640px), so iOS does not zoom into them on tablets.
- **Long words wrap**: `overflow-wrap: break-word` on the body; headings, `strong`, `dd`, `dt` and `summary` may break inside a word on phones (one Malayalam word at heading size can be wider than 320px).
- **Small print at least 12px** (18 November 2026, owner's decision): secondary small print stays smaller than 16px on phones, but nothing goes below 12px. Text set in 10.5–11.5px (sources, date · venue lines, captions, badges, the contact form address lines, the Our Story "At a glance" source) is 12px at 900px and below (rule in `globals.css`); 12–13px labels (the pink role label on leader cards, the home hero kicker, meta lines) keep their size. Uppercase eyebrows keep their design-system size (11–12.5px). The audit reports any other text under 12px as "small-print-under-12px" and still lists the 12–13px small print as "body-text-under-16px" (expected).
  - **Header tagline pill** ("Non-Sectarian, Non-Political Community Organization", under the wordmark): it was `clamp(9px, 0.72vw, 11.5px)`, so 9px at 561–900px. It is 12px at 900px and below, and shows from 681px (new breakpoint `tagline`; it showed from 561px): at 12px the header needs 629px (English) and 659px (Malayalam), so between 561 and 680px the page scrolled sideways. Below 681px the pill is hidden, as it already was below 561px.
  - **Malayalam Join button, 521–640px:** at its full size the header was 535px wide, so /ml pages scrolled sideways at 521–534px (found by a 10px-step sweep; the audit widths skip that range). The button keeps its compact size (13.5px) up to 640px. A sweep of the header from 320 to 900px in 10px steps, English and Malayalam, at the top and scrolled, shows no sideways scroll and no overlap with Join WMC.
  - **Squeezed columns (Malayalam, phones):** on the Election Commission members list the place pill (or "Need data from WMC") sat beside the name and squeezed it to one letter per line ("James John"); it now goes under the name at 640px and below. In the Our Story "On this page" list the long Malayalam date ("1995 ജൂലൈ 3 · ന്യൂജഴ്‌സി, യു.എസ്.എ") squeezed the title into a one-word column; at 480px and below the date sits above the title. The Advisory Board figures (members, term, renewal) were three fixed columns about 59px wide, so "ഓരോ 2 വർഷത്തിലും ⅓" broke inside words; at 900px and below they are an auto-fit grid of columns at least 140px wide. On By-Laws versions the "Approved by" / "Articles" labels sit above their values at 900px and below (the Malayalam value was 59px wide at 768px). The audit now reports long text in a box a few characters wide as "text-squeezed" (the word-wrap rule turns such overflow into letter-by-letter breaks, which the spill check does not see).
- Known audit notes, not bugs: the home FAQ "+" turns 45° when open and reads as a 2–9px spill; the phone code and number share one row on the membership forms ("field-not-full-width"); the home Focus card texts read as cut at 375px only during the full-page screenshot (they are not cut in a normal check).

## 28. Honouring Our Legacy and Former Leaders (WMC, 2 December 2026)

Home page section "Honouring Our Legacy" below the Global Council photos, and the Former Leaders lists on Governance → Past leadership from WMC's official list (`scripts/extract/supplied-legacy.ts`; review copy `docs/former-leaders.md`). Questions for WMC:

- **K.P.P. Nambiar:** WMC's list gives President 1998–2000; About → Founders still calls him "First Global President" (1995). Nobody is listed as President for 1995–1998. Which is right?
- **Name spellings:** WMC's list has "T.N. Seshan", "Dr. Babu Paul", "Padmavibhudhan Dr. E.C.G. Sudarsan" (likely "Padma Vibhushan Dr. E. C. G. Sudarshan"); the lists keep the site's "Dr. T.N. Seshan IAS" and "Padmavibhushan Dr. E.C.G. Sudarshan". The cards use WMC's card text ("T. N. Seshan", "Dr. D. Babu Paul", "K. P. P. Nambiar"). Confirm one spelling per person.
- **Dr. P.A. Ibrahim Haji:** shown as WMC writes him (the reference showed "Dr. Ibrahim Haji (late)"); "(late)" and Dr. Vijayalekshmy's "(Interim)" were dropped as WMC's list has them.
- **Christopher Varghese:** General Secretary 2024–2026 "Dubai" in WMC's list; the Global Council 2024–26 list shows "Middle East – Umm Al Quwain".
- **Gopala Pillai, Chairperson 2022–2026:** no place (WMC gives none); the reference showed "Dallas / North Texas".
- **Same person?** Alex Koshy (President 2006–2008, General Secretary 1995–1998) and V.C. Praveen (Chairperson, President) are one record each; Pinto Kannampally (General Secretary 2022–2024) is linked to the 2024–26 Vice President – Admin. Confirm.
- **Photos:** the three portraits are 332px wide, so they are slightly soft on high-density screens. Larger originals would help.
- **Malayalam drafts** for the heading, subtitle, "Former Chairman / President" and the General Secretaries title are on the review list.

## 29. Education Forum Members (project owner, 2 December 2026)

A Members section on the forum page (`/forums/education`): five 2026–28 member cards (photo, name, one-line title) that open to show a short profile, from `scripts/extract/supplied-leadership.ts` and `src/content/profiles.json`. Any forum can have one (`membersGroupId` on the forum). **Not confirmed by WMC yet: do not push or publish until WMC confirms the list.** Questions for WMC:

- **Confirm the five members** for 2026–28: Dr. Shemily P. John, Dr. K. Gopinath Menon, Dr. Anand R. Nair, Dr. V. S. Jayakumar, Dr. Shaiju D. Alfi.
- **Dr. Shemily P. John's 2026–28 post:** she was Education Forum President 2024–26 and is listed as a Member until WMC gives her post.
- **Titles and profiles** (English) were supplied on 2 December 2026 and are on the cards (`SUPPLIED_PROFILES`). Dr. Shaiju D. Alfi's name is his own spelling (first given as "Shaiju David Alfi"; id `shaiju-david-alfi` kept). Malayalam profiles, if WMC wants them, go in the same place.
- **General Secretary 2024–26: Riya Koshy or Riya Bijith?** The forum card and the 2024–26 list name "Riya Koshy" (reference Forums page); the Sharjah Province page and the Sharjah project say "Riya Bijith served as Global Education Forum General Secretary". The site has two people. Same person (which spelling), or two?
- Dr. V. S. Jayakumar is a new record, not linked to Jayakumar Balakrishna (Riyadh): different people (project owner).
- **Malayalam drafts** for "Members" and "Profile" are on the review list.

## Done

- **1. Photo used for Anil Thalavady (Ras Al Khaimah)**: closed 2 December 2026. WMC: the 2026–28 President is Anil Placheril, with a new photo that replaces the reference file `anil-placheril.jpg` (no longer shown). Anil Thalavady's record is kept without a post or photo; the reference photo stays unlinked from it (`PHOTO_OVERRIDES`).
- **25. Malayalam QA, content audit and reference comparison** (branch `polish/malayalam-qa`, 15 November 2026; closed 16 November 2026):
  - **Malayalam drafts and review list:** see follow-up 14 (`pnpm ml-review` → `docs/malayalam-review.md`).
  - **`pnpm extract` keeps the message files' order:** it used to move the generated namespaces after the hand-written ones and collapse short objects, so a re-run gave a reorder-only diff of thousands of lines. It now keeps every namespace where it is in the current file (new ones go at the end), so a re-run changes only values.
  - **Content audit of the built site** (`pnpm content-audit` → `docs/content-audit.md`): every page in `out/` (434) as served, checked for banned text (the `BANNED_TEXT` list: em-dashes, TBC, "pending", "sample", Souvenir citations, …), "Need data from WMC" outside `<NeedData />`, unfilled placeholders, prototype leftovers (staff tools, test logins, designer notes), personal phone numbers or emails, the reference's hard-coded counts (19 projects, 15+), old hash routes, `<html lang>` and payment fields. Result 15 November 2026: no findings; 784 `<NeedData />` markers. The adopted By-Laws text is exempt from the word "pending" only ("…pending payment of the Global dues", quoted word for word). Checked against a test page with one violation of each kind: all nine checks fire.
  - **About "At a glance", Founded:** the Malayalam page showed "3 July 1995"; the reference shows "3 ജൂലൈ 1995". The month is now written with the reference's own month names (`Common.months`); English is unchanged.
  - **Other checks, 15 November 2026:** no page in English or Malayalam scrolls sideways at 320px (all 434 pages); a `pnpm dev` pass of 44 route types in English and Malayalam at 1440 and 375px (176 visits) showed no console errors or warnings and no failed requests.
  - **Screenshot comparison** (`pnpm screenshots`, 53 page pairs, 320 / 768 / 1024 / 1440px, with menus open: 348 shots, none failed). Differences found, all agreed earlier or listed here: Malayalam menu on its own row (15); Kerala units 20 instead of "15+" and the red "Need data from WMC" for Members (home); pages that the reference shows as an overlay with no footer, or governance tabs that the reference shows on one long page, differ in height by design; the reference's 1440 and 320px Malayalam home scrolls sideways (1559 and 362px wide), ours does not. New this branch: Malayalam drafts where the reference left English (for example the glance labels "Founded", "Place", "Countries", the "Dallas 2026 committee" tab and the By-Laws reader's hero and labels; the By-Laws text itself stays English); Malayalam pages are at most 12% taller than their English twins (form pages at 320px), against 0–2% on the reference.
  - **Font of English text on Malayalam pages (decided and done 16 November 2026):** on `/ml` the page font was forced to Manjari (`src/app/globals.css`), so English inside Malayalam pages (names on leader cards, the By-Laws text, `lang="en"` content) was drawn with Manjari's Latin letters. Now, as in the reference's look: the design stacks come first (Cormorant Garamond, Source Sans 3, Source Serif 4, Oswald) and each ends in Manjari, so English text uses the design fonts and Malayalam letters fall through to Manjari. The Malayalam rule keeps only "no letter-spacing". Explicit Malayalam words (`font-ml`: watermarks, the language switch) are unchanged.
- **Track my enquiry wording** (16 November 2026, follow-up 23): the Contact lede is "Write to the office responsible. Every enquiry gets a reference number. Quote it when you contact the helpdesk." and the Contact form confirmation "Every enquiry gets a reference number. Quote it when you contact the helpdesk." (Malayalam drafts in `src/messages/ml.json`, on the review list). Nothing on the site promises tracking any more.
- **Newsletter region select at 320px** (16 November 2026, follow-up 14): `NewsletterPageForm` shows the chosen region in a box that wraps; the native select lies on top with transparent text, so tapping opens the phone's own list and the label, keyboard and focus ring stay on the select.

- **Messages per page** (12 November 2026, follow-up 20): the site shell's provider holds only the shell's client messages (`SHELL_MESSAGES` in `src/i18n/client-messages.tsx`), and each client island is wrapped in `<ClientMessages islands={[...]}>` with the keys it reads. Placeholder text such as "Cover scan awaited" and "Content owner (internal)" is no longer in any page. All HTML in `out/` went from 116 MB to 45 MB (home 714 KB → 602 KB, province 234 KB → 119 KB, news article 197 KB → 80 KB); every page renders the same text as before. A client component that reads a new message must have it added to its island's list (a missing one shows in the console as `MISSING_MESSAGE`).
- **Links to pages not built yet** (12 November 2026, follow-up 21): every page now exists. `pnpm build` checks every internal link, anchor and redirect target (`scripts/seo-check.ts`), and a `pnpm dev` check of all 58 routes (English and Malayalam, 1440 and 375px) found no console errors, warnings or failed requests.

- **News filters** (11 November 2026, follow-up 3): only filters with more than one option show; see follow-up 22.
- **Prefetch files flattened** (11 November 2026): the static export wrote each page's prefetch segment as `<page>/__next.$d$locale/<route>/__PAGE__.txt`, but the router requests `<page>/__next.$d$locale.<route>.__PAGE__.txt`, so every prefetch on every page was a 404. `scripts/export-default-locale.mjs` now moves them to the flat names after the build.
- **Language switch** (11 November 2026): the "English" link pointed at `/en/<path>`, which does not exist in the static export (next-intl adds the prefix when a link sets a locale; only middleware removes it). The switch now links to `/<path>` and `/ml/<path>`, and `public/_redirects` sends `/en/*` to `/*`.
- **List keys** (11 November 2026): the home Journey slides and the four overview columns were fragments without keys. They are keyed now, and ESLint `react/jsx-key` (with `checkFragmentShorthand`) fails `pnpm lint` on a missing key.

- **Event pages** (10 November 2026, follow-up 2): all 15 events have a page at `/events/<slug>` in English and Malayalam.
- **Daily rebuild for upcoming and past events** (10 November 2026, follow-up 4): see follow-up 19.

- **Kerala units figure** (10 November 2026, follow-up 17): computed from the unit records (20). The India region text's named units are stored as `units` on the four Kerala provinces; the data layer counts them for "Units in Kerala" (home) and the About "Who we are" card, replacing "15+". `unitsInKerala` is no longer in `stats.json`. The Global Network messages that said "15+ units" now take `{unitsInKerala}`. Logged in `docs/extraction-log.md`.
- **Names in Malayalam prose** (10 November 2026, follow-up 17): Malayalam-script names inside Malayalam sentences are allowed; names on cards, lists and labels stay English. Added to CLAUDE.md.

- **Route map and inventory updated to the batch 2 data** (9 November 2026): 25 news items with the old n1 … n15 hash mapping (route-map table F, inventory §3); 15 event pages (route-map table I); 7 project detail pages including `global-womens-forum-aid` (route-map table E).
- **Dr. P.B. Boss linked** (9 November 2026): "Dr. P.B. Boss" in text differs from "Dr. P. B. Boss" only in spacing, so the Kochi 2026 event, the India Region news item and press clippings p05 and p07 now link to `p-b-boss`. The text keeps its own spelling (`TEXT_ALIASES` in `scripts/extract/records.ts`).
- **Logo images in the image pipeline** (9 November 2026, follow-up 15): the header and footer logos now come from `pnpm images` (`public/images/logos/`); the hand-copied files were removed.
- **Headquarters on the home map** (9 November 2026, follow-up 16): the Headquarters marker, legend and pill now show the current head office, Carrollton, Texas (knowledge base). New Jersey stays on the map as a smaller "Founded 1995, New Jersey" point. Logged in `docs/extraction-log.md` as a project decision.
