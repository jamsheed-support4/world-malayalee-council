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

## Done

None yet.
