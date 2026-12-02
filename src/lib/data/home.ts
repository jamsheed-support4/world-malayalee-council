import type { HomeContent } from "@/lib/schemas/index.ts";
import { homeContent } from "./load.ts";

/** Home-page-only data: world map points, the flagship project and the listed projects. */
export async function getHomeContent(): Promise<HomeContent> {
  return homeContent;
}

/** "Honouring Our Legacy" on the home page: distinguished former Chairmen and President. */
export async function getLegacyLeaders(): Promise<HomeContent["legacy"]> {
  return homeContent.legacy;
}
