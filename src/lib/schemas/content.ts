import { z } from "zod";
import { SafeText } from "./common.ts";

/* Figures shown exactly as the reference displays them. Batch 3 content is in resources.ts. */

// ---------------------------------------------------------------- Stats

/** A figure shown exactly as the reference displays it. null value: <NeedData />. */
export const Stat = z.object({ value: SafeText.nullable(), source: SafeText.nullable() }).strict();
export type Stat = z.infer<typeof Stat>;

export const StatKey = z.enum([
  "yearsOfService",
  "founded",
  "regionalCouncils",
  "provinces",
  "countries",
  "unitsInKerala",
  "members",
  "globalConferences",
]);
export type StatKey = z.infer<typeof StatKey>;

export const Stats = z.record(StatKey, Stat);
export type Stats = z.infer<typeof Stats>;

/**
 * Figures computed from other content instead of stored: the Kerala units count comes
 * from the unit records (provinces.json `units`). The data layer adds them.
 */
export const COMPUTED_STATS = ["unitsInKerala"] as const;

/** stats.json: every figure except the computed ones. */
export const StoredStats = z.record(StatKey.exclude(COMPUTED_STATS), Stat);
export type StoredStats = z.infer<typeof StoredStats>;
