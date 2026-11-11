# WMC Website — Project Instructions for Claude Code

Production rebuild of the World Malayalee Council (WMC) website.
The original Claude Design mockup lives in `reference/` (read-only). It is the source of truth for design, content and behaviour.
Full background: `reference/WMC Project Knowledge Base.md`. Read it before starting any new section.

## Scope (Phase 1 = frontend only)
- Rebuild all PUBLIC pages from the mockup in Next.js. Keep the design; improve responsiveness, speed, accessibility and SEO.
- Do NOT build a backend, database, auth or admin panel. Use local typed data in `src/content/`.
- Do NOT port the staff prototypes (Enquiry Desk, Content Studio, Launch Readiness) or any test logins.
- Never edit files in `reference/`.

## Stack
- Next.js (App Router) + TypeScript (strict), static export (`output: 'export'`), deployed to Cloudflare Pages.
- Tailwind CSS with WMC design tokens (see Design system below). No inline style objects.
- `next/font` for Cormorant Garamond, Source Sans 3, Source Serif 4, Manjari, Oswald.
- `next-intl`: English at `/`, Malayalam at `/ml/...`. All UI strings in `src/messages/en.json` and `ml.json`.
- Radix UI primitives for menus, tabs, dialogs, dropdowns, accordions.
- Zod for every content schema. React Hook Form + Zod for forms.
- Embla Carousel (journey), yet-another-react-lightbox (gallery), Pagefind (site search).
- Images: pre-generated WebP/AVIF variants via a sharp script (`scripts/optimize-images`). Large PDFs (Souvenir ~61 MB) are hosted on Cloudflare R2, referenced by URL.
- Package manager: pnpm.

## Architecture rules (keep Phase 2 backend easy)
1. Components NEVER import from `src/content/` directly. All data goes through async functions in `src/lib/data/*` (e.g. `getProvince(slug)`, `getLeadership(term)`). Phase 2 will swap these to API calls with the same signatures.
2. Every content type has a Zod schema in `src/lib/schemas/`. Content files are validated at build time; a bad record fails the build.
3. People are separate from roles. A Role = person + position + body (global / region / province / forum) + term (e.g. `2026-28`).
4. Translatable content fields use `{ en: string; ml?: string }`.
5. Any value that may be unknown is `null` in data and rendered with the `<NeedData />` component.
6. Project funding uses separate `pledged`, `paid`, `delivered` fields. Outcomes without evidence are not rendered.
7. Form submissions go through `src/lib/forms/submit.ts` (one adapter). Phase 1 posts to a form service; Phase 2 will post to our API.
8. Use real path URLs, never hash routes. Keep a map from old hash URLs to new paths in `src/lib/legacy-hash-map.ts` and redirect client-side on the home page.
9. Pages are Server Components by default. Add `"use client"` only for interactive pieces, and keep those small.

## Folder structure
```
src/
  app/[locale]/...        routes
  components/ui/          Button, Card, Badge, Eyebrow, KasavuDivider, NeedData, Watermark
  components/layout/      UtilityBar, Header, MegaMenu, MobileNav, Footer
  components/sections/    page sections (HeroBanner, CouncilGrid, WorldMap, JourneyCarousel, ...)
  components/forms/
  content/                JSON / MDX data (Phase 1)
  lib/schemas/  lib/data/  lib/forms/  lib/seo/
  messages/               en.json, ml.json
scripts/                  extract-content, optimize-images
public/                   static assets
reference/                original mockup export (read-only)
```

## Content rules (from WMC — must never be broken)
- Never invent facts, names, dates, numbers or quotes. If data is missing, render exactly "Need data from WMC" in red (`#C62828`) via `<NeedData />`.
- Never use labels like "to be confirmed", "pending", "sample", "TBC", "lorem ipsum".
- No em-dashes (—) anywhere in site text.
- No Souvenir page citations ("Souvenir p.", "verified against...").
- Content, names and figures follow the reference site exactly as it displays them.
- If the same person is spelled differently in two places on the reference site, use the spelling from the 2026–28 leadership section. The cases are listed in `docs/content-inventory.md`.
- Never translate names.
- Names on cards, lists and labels stay in English on Malayalam pages too (mark them `lang="en"`). Inside Malayalam prose (sentences and paragraphs), names written in Malayalam script, as the reference shows them, are allowed.
- Only these changes to the reference content are allowed:
  - remove em-dashes;
  - remove Souvenir page citations;
  - replace "TBC", "verification in progress" (English and Malayalam) and "Not on the official 2026–28 poster" with `<NeedData />`;
  - leave out the staff tools (Enquiry Desk, Content Studio, Launch Readiness) and all test logins;
  - compute the projects count from the data (28); the reference's hard-coded "19" label is not used;
  - compute the Kerala units count from the unit records (20, the named Provincial Units of the four Kerala provinces); the reference's "15+" is not used;
  - remove designer notes, guesses and demo text left over from the prototype. SEO text must match what the page shows.
- Every other figure (provinces, regions, countries, conferences, years, units, members) is shown exactly as the reference site displays it. These figures live in `src/content/stats.json`, each with the value as displayed and a `source` field (`null` value renders `<NeedData />`). Components read them through the data layer (`src/lib/data/`), never by importing the file. The `source` field is never shown with a Souvenir page number.
- `docs/name-conflicts.md` and `docs/questions-for-wmc.md` are parked and not used for the build.
- No personal phone numbers or personal emails on the site. Only designation emails and the helpdesk.
- Membership form is "registration of interest", not membership approval. No payment fields.
- Leadership groupings follow the official 2026–28 poster only.
- Small requests: change only the requested element. Do not redesign.
- Match the reference page layout and behaviour exactly. Do not replace or simplify reference features (pickers, search, filters, tabs, carousels). The only allowed differences are the agreed ones in CLAUDE.md and docs/follow-ups.md. If a reference feature should change, ask first.

## Design system
- Greens: `#043D32` (primary dark), `#0F3B2E` (utility bar), `#0B624A` (action), `#0F5C43`, `#1F5B34`.
- Kasavu gold: `#C9A227`; dark gold text `#9A6B09`; light gold `#E8C76A`; gold borders `#EADFBC`.
- Cream backgrounds `#FFFDF8`, `#FBF9F3`, `#FBF6E8`; mint `#EEF3F0`.
- Text `#1F2A2A`, muted `#5E6F67`. Logo pink `#E5177E`.
- Fonts: Cormorant Garamond (display), Source Sans 3 (UI), Source Serif 4 (long text), Manjari (Malayalam), Oswald 700 (header wordmark).
- Cards: white, 1px `#EADFBC` border, 3–4px gold top border, square corners.
- Sentence case headings. Eyebrows: uppercase, 11–12.5px, letter-spacing .12–.2em.
- Breakpoints: >1180 desktop; 901–1179 menu wraps; ≤900 hamburger; ≤640 phone layout. Must work at 320px with no horizontal scroll. Inputs 16px on mobile.

## Quality bar
- Lighthouse mobile ≥ 90 for Performance, Accessibility, Best Practices, SEO.
- WCAG 2.2 AA: keyboard navigation, visible focus, alt text, colour contrast, `lang` attribute on Malayalam text.
- Every page has title, description, canonical, Open Graph, hreflang. Sitemap and robots generated.
- `pnpm lint`, `pnpm typecheck` and `pnpm build` must pass before any task is considered done.

## Workflow
- Work one section at a time. Before coding a section, read the matching `reference/*.dc.html` file and list what it contains.
- After finishing a task: run lint, typecheck and build, then summarise what changed and what is left.
- Commit after each completed task with a clear message.
- If mockup data conflicts with the knowledge base, the mockup files win; flag the conflict.
- Ask before adding any new dependency not listed above.
- Don't leave a dev server running after a task. Use pnpm build to verify; I run pnpm dev myself.
- Browser checks must include pnpm dev, because React dev warnings (keys, prop types) only appear in development mode.
- Record anything to fix later in docs/follow-ups.md.
- After content or follow-up changes, run `pnpm need-data` to refresh docs/need-data-report.md (everything still needed from WMC, by page).
