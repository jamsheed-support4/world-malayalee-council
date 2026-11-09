import type { Stat, StatKey, Stats } from "@/lib/schemas/index.ts";
import { statistics } from "./load.ts";

/** Figures as the reference displays them. A null value renders <NeedData />. */
export async function getStats(): Promise<Stats> {
  return statistics;
}

export async function getStat(key: StatKey): Promise<Stat> {
  return statistics[key];
}
