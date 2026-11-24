// Region status supplied by WMC after the reference was built. Applied by
// scripts/extract-content.ts, so `pnpm extract` stays the only way src/content/ is made.
//
// - WMC, 24 November 2026: the Africa Region and the Far East & Australia Region are not active
//   in the 2026–28 term. Their region pages stay; the regional committee box shows "Not active
//   in the 2026–28 term" and the status shows Inactive. Their Women's and Youth Forum wings
//   (empty in the reference) are not shown on the forum pages. Past-term history stays visible
//   (neither region has a 2024–26 committee or activities in the reference). Counts such as
//   "6 Regional Councils" are not changed (project decision, same day).

/** Terms in which a region is not active, by region slug. */
export const INACTIVE_REGION_TERMS: Readonly<Record<string, readonly string[]>> = {
  africa: ["2026-28"],
  "far-east-australia": ["2026-28"],
};
