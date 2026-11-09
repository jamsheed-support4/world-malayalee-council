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

## 2. Route map and inventory: news is 25 items, not 15

Added 9 November 2026 (batch 2). Status: **docs to update before the News pages are built.**

- The News page is embedded in the home page. The home page loads its own `NEWS` list (25 items, `WMC Landing Page.dc.html`) into the CMS store, and the News page then shows those items and hides its own `SAMPLE_NEWS` (15). Project decision, 9 November 2026: `src/content/news.json` holds the 25 items the page shows.
- `docs/route-map.md` table F and `docs/content-inventory.md` §3 ("News item: 15") were written from `SAMPLE_NEWS`. Table F needs the 25 paths from `news.json` (`/news/<year>/<slug>`).
- Old hashes `#media-article-n1` … `n15`: each news item's `legacyId` names the old id with the same story (n15, n14, n13, n11, n9, n8, n7, n6, n2, n1). n12, n10, n5, n4 and n3 have no displayed item, so they go to `/news`.
- On the News page every item shows type "Announcement" and no forum (that is how the CMS copy is shown), so the type and forum filters match nothing else. Decide at page build whether to keep the filters.

## 3. Route map and inventory: events and project detail pages

Added 9 November 2026 (batch 2). Status: **docs to update.**

- **Events:** the Events page lists 15 events and links each one to its own page (`#ev-page-<id>`). `docs/route-map.md` says only `dallas-2026` has an event page, and inventory §3 says "Event: 1". `src/content/events.json` has all 15; route-map `/events/[slug]` and the `#ev-page-<id>` row need the 15 slugs.
- **Project detail pages:** the reference has 7 (`DETAIL` in `WMC Impact.dc.html`), not 6. Route-map table E leaves out `womens-aid` (Global Women's Forum aid). It was given the slug `global-womens-forum-aid`; add it to table E and the hash map.

## 4. Events: upcoming and past are decided at build time

Added 9 November 2026 (batch 2). Status: **open.**

- The reference splits events by comparing the end date with today. In a static export, "today" is the build date (`getUpcomingEvents` / `getPastEvents` in `src/lib/data/events.ts`). On 9 November 2026 all 15 events are past and none are upcoming.
- The site needs a rebuild when an event ends (or a scheduled rebuild).

## 5. People named in batch 2 text that were not linked

Added 9 November 2026 (batch 2). Status: **question for WMC / review.**

Batch 2 links a name in text to a person only on an exact spelling match (see "person link" in `docs/extraction-log.md`). These close spellings were not linked:
- "Dr. P.B. Boss" (Kochi 2026 event, India Region news item, press clippings p05 and p07) and the Global Council's "Dr. P. B. Boss". Inventory §2B keeps them as displayed; linking them is a separate question.
- "Kurian Anjilimoottil" (AI seminar keynote: event and news item) and the person "Kurian A" in the organisation data. Possibly the same person.

## 6. Prototype placeholder text on History, Events and Impact pages

Added 9 November 2026 (batch 2). Status: **decide at page build.**

These are template text in the reference, not content, so they were not extracted: History "Photograph being collected" (shown even where a photo exists), "Report being collected", "Report and photographs being collected", "To be added from the authenticated archive", "Album being collected…", "To be added once a copy is received"; Impact "Content owner (internal): Global Projects Office · verified by the editorial team"; Impact "Projects marked Need data from WMC are being checked by the editorial team"; Impact "No project matches. Statuses are being verified during migration."; Events "New events appear here once approved". Several read as status notes ("being collected", "verified during migration") and may count as designer notes.

## 7. Small differences inside batch 2 data

Added 9 November 2026 (batch 2). Status: **review.**

- **Conference image alt text:** the History page uses "<city> <year>" as alt text; the home journey uses a description of the landmark ("Statue of Liberty seen from Liberty State Park, Jersey City"). `conferences.json` stores the landmark description.
- **Karunya timeline:** the reference shows "· precision: unknown" for two rows; these are stored with `precision: null`. The row "Dubai Province: Sneha Veedu" has date "Date {needData}"; "Remaining houses, total cost and completion" has `when: null`.
- **Event reports:** every event's report text is the same as its summary, so the event page never shows a separate report or its source. Both are stored as null.
- **Anniversary archives** (`ANNIV` in `WMC History.dc.html`) are not extracted yet. Their text includes "To be transcribed from the original", "publisher and copy: need data from WMC" and "Need data from WMC from the founding records", which need handling when that batch is done.

---

## Done

None yet.
