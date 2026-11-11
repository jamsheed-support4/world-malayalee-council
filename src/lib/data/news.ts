import type { NewsItem, PressCoverage } from "@/lib/schemas/index.ts";
import { index, records } from "./load.ts";

/** WMC's own news, newest first. Press coverage is kept separate. */
export async function getNews(): Promise<NewsItem[]> {
  // Partial dates ("2025-12") sort as strings; equal dates keep the data order.
  return records.news.toSorted((a, b) => b.date.localeCompare(a.date));
}

/** A news item by its URL parts (/news/[year]/[slug]). */
export async function getNewsItem(year: number, slug: string): Promise<NewsItem | null> {
  return index.news.get(`${year}/${slug}`) ?? null;
}

/** What newspapers, sites and social media reported about WMC. */
export async function getPressCoverage(): Promise<PressCoverage> {
  return records.press;
}
