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

## 2. Event pages: build all 15

Added 9 November 2026 (batch 2). Status: **do when building the Events pages.**

- Every event in `src/content/events.json` gets its own page at `/events/<slug>` (15 pages, route-map table I), in English and Malayalam. Old hashes `#ev-page-<id>` go to the same slug.

## 3. News page filters: show only filters with more than one option

Added 9 November 2026 (batch 2). Status: **do when building the News page.**

- On the reference every displayed news item has type "Announcement" and no forum, so the type and forum filters have only one real option today. Show a filter only when the data gives it more than one option (count from the data, not a fixed list). Today that leaves the region filter.

## 4. Upcoming and past events: daily automatic rebuild

Added 9 November 2026 (batch 2). Status: **plan; decide the details when building the Events page.**

- The reference splits events by comparing the end date with today. In a static export, "today" is the build date (`getUpcomingEvents` / `getPastEvents` in `src/lib/data/events.ts`). On 9 November 2026 all 15 events are past and none are upcoming.
- Plan a daily automatic rebuild (for example a scheduled Cloudflare Pages deploy hook) so an event moves to "Past" the day after it ends. Decide the schedule and mechanism when the Events page is built.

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

These are template text in the reference, not content, and were not extracted. Leave them out when building the pages: History "Report being collected", "Report and photographs being collected", "Photograph being collected" (shown even where a photo exists); Impact "Content owner (internal): Global Projects Office · verified by the editorial team".

Similar status notes to check at the same time: History "To be added from the authenticated archive", "Album being collected…", "To be added once a copy is received"; Impact "Projects marked Need data from WMC are being checked by the editorial team" and "No project matches. Statuses are being verified during migration."; Events "New events appear here once approved".

---

## Done

- **Route map and inventory updated to the batch 2 data** (9 November 2026): 25 news items with the old n1 … n15 hash mapping (route-map table F, inventory §3); 15 event pages (route-map table I); 7 project detail pages including `global-womens-forum-aid` (route-map table E).
- **Dr. P.B. Boss linked** (9 November 2026): "Dr. P.B. Boss" in text differs from "Dr. P. B. Boss" only in spacing, so the Kochi 2026 event, the India Region news item and press clippings p05 and p07 now link to `p-b-boss`. The text keeps its own spelling (`TEXT_ALIASES` in `scripts/extract/records.ts`).
