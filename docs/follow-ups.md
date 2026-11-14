# Follow-ups

Items to fix before launch. Add new items at the end with the next number; mark an item done by moving it to "Done" with the date and what was changed.

---

## 1. Check the photo used for Anil Thalavady (Ras Al Khaimah)

Added 9 November 2026. Status: **Photo removed until WMC confirms; restore if they are the same person.**

- **Current state (9 November 2026):** Anil Thalavady has no photo, so his card shows initials. `anil-placheril.jpg` is linked to Anil Placheril instead (he is listed only in the text-only 2024–26 list, so the photo is not shown anywhere yet). Both are set in `PHOTO_OVERRIDES` in `scripts/extract-content.ts`.
- **Person:** Anil Thalavady, Ras Al Khaimah Province President 2026–28 (`anil-thalavady` in `src/content/people.json`).
- **Photo file:** `reference/assets/opt/members/anil-placheril.jpg`. The reference's Global Network photo list maps the name "Anil Thalavady" to this file.
- **Why it may be wrong:** the file is named after Anil Placheril, who the reference shows as the Ras Al Khaimah Province President for the previous term, 2024–26. The two may be different people.
- **Where this photo appears:**
  - Reference: the Ras Al Khaimah province page on the Global Network page (`#net-province`), on the "Provincial committee 2026–28" president card.
  - New site: `/global-network/middle-east/ras-al-khaimah` and `/ml/global-network/middle-east/ras-al-khaimah`, president card in the provincial committee (role list `province-ras-al-khaimah-2026-28`). That is the only list where Anil Thalavady appears with a photo slot.
  - Not affected: "Anil Placheril" (previous term 2024–26, text only, no photo) and "Anil Thalavadi" (Middle East Region Vice Chairman 2024–26, text only, no photo) are separate people in the data.
- **Question for WMC:** "Is the photo anil-placheril.jpg Anil Thalavady (RAK)?"
- **If the photo is not Anil Thalavady:** nothing more to do (already removed). Close this item.
- **If they are the same person:** in `scripts/extract-content.ts`, remove both entries from `PHOTO_OVERRIDES`, add "Anil Placheril" → "Anil Thalavady" to the same-person table in `scripts/extract/clean.ts` (and to `docs/content-inventory.md` §2A), run `pnpm extract`, and check that `anil-thalavady` has the photo again.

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

Added 9 November 2026 (batch 3). Status: **send to WMC for Malayalam translation and review.**

Text the site shows that has no Malayalam in the reference. Add new items here as they are found.

- **FAQ, all 16 Q&A** (`src/content/faq.json`, from `FAQ` in `WMC Contact.dc.html`):
  - About WMC: What is the World Malayalee Council? · When and where was WMC founded? · Is WMC political or religious?
  - Membership: Who can become a member? · How do I join? · Can I pay dues or donate on this website? · Can I vote in WMC elections?
  - Provinces and regions: There is no province near me. What can I do? · How is the Council organised?
  - Events and conferences: How often is the Global Conference held? · How do I register for an event?
  - Projects and support: How can I support a project? · How are project outcomes reported?
  - Enquiries and this website: How long will a reply take? · I lost my enquiry reference. What now? · How do I report an accessibility problem?
  - Translate the two tracking answers from the reworded text (item 11), not the reference wording.
- **Home page labels** (`HomePage` namespace in `src/messages/ml.json`, added 9 November 2026): every key except `heroEyebrow` and the three headquarters labels (`hqLabel`, `hqLegend`, `hqPill`, built from the footer's Malayalam head office line) shows in English on the Malayalam home page (the reference has no Malayalam for them either): Global Council groups (tab list name), swipe hint, map description, the province finder texts, Previous/Next conferences, the newsletter errors and confirmation, Loading.
- **Site shell labels** (`Shell` namespace in `src/messages/ml.json`, added 9 November 2026): these show in English on Malayalam pages until WMC supplies Malayalam: Skip to content, Main (menu name for screen readers), Open menu, Close menu, Show menu, Unsubscribe, WMC on social media, WMC on Facebook / Instagram / YouTube / LinkedIn. "Language" (ഭാഷ) and "Newsletter" (വാർത്താക്കുറിപ്പ്) were taken from longer reference strings; confirm them.
- **About, Governance and By-Laws pages** (added 9 November 2026, branch `page/about-governance`):
  - Hand-written namespaces `AboutPage`, `GovernancePage` and `ByLawsPage` in `src/messages/ml.json` are English, except `GovernancePage.dallasCommitteeLink` (built from the reference's Malayalam). This covers the By-Laws reader's hero, search, contents, "Left blank in the adopted text", "Back to top" and "About this text"; "On this page", "Continue", "See all 15 Global Conferences…", "Vision"; the chart labels Global Council, Kerala Council, Provincial Units; "Current term · 2026–28", the people counts, the Advisory Board previous/former chairman sentences, Members, Changes, Amendments, Archive.
  - The 26 new `Metadata` titles and descriptions (13 pages) are English on `/ml` too.
  - 113 texts in `src/content/about.json` and `governance.json` have no Malayalam in the reference (they render in English with `lang="en"`), for example the "Who we are" card and its 17 charitable highlights, the Global Council 2024–26 and Chairpersons source lines, the Dallas venue line and the "Four provisions to know" band.
  - The NEC previous-term line is stored in English only: the reference's Malayalam transliterates the names.
  - The By-Laws text is English only ("The By-Laws are published in English only"); it is marked `lang="en"`.
- **Global Network and Forums pages** (added 10 November 2026, branch `page/network-forums`):
  - Hand-written namespaces `NetworkPage` (60 labels) and `ForumsPage` (21 labels) in `src/messages/ml.json` are English: for example "Our global network", "Regional committee", "Provincial committee", "Former committees · 2024–26", "Activities 2024–26", "Choose a province", the directory result count, the Find page's "No province in … yet" and the forum level tabs and section titles.
  - The 9 new `Metadata` titles and descriptions are English on `/ml`; region, province and forum page titles use the content's Malayalam where it exists.
  - Most province names, the region intros, province activities and forum texts have no Malayalam in the reference; they render in English with `lang="en"`.

- **Impact, Events and History pages** (added 10 November 2026, branch `page/impact-events-history`): hand-written namespaces `ImpactPage`, `EventsPage`, `HistoryPage` and `Precision` in `src/messages/ml.json` are English except where the reference dictionary has Malayalam (Timeline, Date, Objectives, Activities, Region, "day range", "month range", the "Pledged, paid and delivered" line and the two filter-empty messages). English on `/ml`: Theme, Project, Event, Milestone, Milestones, Conference, Current, Upcoming, Past, "There are no upcoming events at the moment.", "See past events →", "Only outcomes backed by a dated source are shown; nothing is estimated.", the project and event counts, "Region: …", WMC records, Paid, Delivered, More projects, "Report and album →", "Details and registration →", the event ledes and the precision words day, month, year, period, approximate. The 18 new `Metadata` keys (titles and descriptions) are English on `/ml`. Most project, event and milestone texts have no Malayalam in the reference (rendered with `lang="en"`).

- **News and Resources pages** (added 11 November 2026, branch `page/news-resources`): hand-written namespaces `NewsPage` and `ResourcesPage` in `src/messages/ml.json` are English except where the reference dictionary has Malayalam (Article, Region, Forum, Type, All forums, Photo gallery, Album, Global Council, "<region> Region", Date, the Article and Message kinds). English on `/ml`: the WMC news lede, "Third-party" and its note, Online articles, On social media, In print and their ledes, "Read on …", "Show the post / video / reel", "Loads from …", "Open on …", the social note, "All clippings", the clipping viewer labels; the gallery's "All albums (N photos)", "Showing N of N", "Loading more photos…", "You’ve seen all N photos", the end notes, the short album names on the photo cards, the photo viewer labels; On YouTube and its lede, "Watch on YouTube", "Talks and conference sessions hosted by WMC."; "Open in new tab", "What’s inside the souvenir", "Editorial board:", the PDF viewer note; the articles notice, All / English / Malayalam, "Read →", "N min read", "← All articles", "← Back to all articles", the reader's "Published in … author’s own" line, the Memoir, Story and Poem kinds. The 13 new `Metadata` keys are English on `/ml`. Most news items, press texts, photo captions and publication texts have no Malayalam in the reference (rendered with `lang="en"`); articles keep their own language.

- **Forms, legal, system and search pages** (added 11 November 2026, branch `page/forms-legal-search`): hand-written namespaces `Forms`, `InvolvePage`, `ContactPage`, `EnquiryDialog`, `LegalPage` and `SearchPage` in `src/messages/ml.json` are English except where the reference or existing messages have Malayalam (the membership route title, intro and submit; Start a province, Volunteer, Partner with WMC, Support a project; the city hint; Contact, Contact and helpdesk, FAQ, Newsletter, Frequently asked questions, Send an enquiry, Region, Select your region, Full name, Email, Language; Select your country; No payment is taken on this website; Reference number; Search; Search the site; About WMC, By-Laws, Forums, Projects). The generated `GetInvolved` namespace has the reference's Malayalam for the membership form. English on `/ml`: the other route labels, subtitles, intros and submit buttons; the field hints; the Contact form, its errors and confirmation; the newsletter and unsubscribe pages; the whole enquiry dialog; the legal and system page labels; the search page labels. The legal texts in `src/content/legal.json` (four policies, system pages, cookie categories) have no Malayalam except three Popular-page labels; they render with `lang="en"`. The new `Metadata` titles and descriptions are English on `/ml`.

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
- **Regions without a 2026–28 committee** (Africa, Far East & Australia): the reference shows four cards (Chairperson, President, Secretary, Treasurer) each with "Need data from WMC" and the status note "The 2026–28 regional office bearers have not been supplied yet.". The new page shows only `<NeedData />` (decided 10 November 2026: no note), because these posts have no records in the data. Question for WMC: who are the 2026–28 regional office bearers for Africa and Far East & Australia, if any?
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
- **Track my enquiry (decided 11 November 2026: hide the links, keep the sentences):** "Track this request →", "Track this enquiry" and "Already wrote to us? Track your enquiry" are left out. The Contact lede ("…a reference number you can track") and the confirmation ("You can check progress at any time…") keep the reference wording, so they promise tracking the site does not offer yet. Reword them, or build the page in Phase 2.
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

Added 12 November 2026, updated 14 November 2026. Status: **Lighthouse Performance still below 90 on four pages; one colour question; launch-day tasks.**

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

## Done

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
