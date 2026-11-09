import type { HomeContent } from "@/lib/schemas/index.ts";
import { homeContent } from "./load.ts";

/** Home-page-only data: world map points, the flagship project and the listed projects. */
export async function getHomeContent(): Promise<HomeContent> {
  return homeContent;
}
