// Which office an enquiry goes to: the rules of reference/assets/wmc-store.js
// (`assign` and `officeFor`), with the region and province lists from the data.
import type { FormOptions } from "./options";

type Routing = Pick<FormOptions, "routing" | "regions" | "provinces">;

/** Topics that go to a Regional Council secretary rather than a global office. */
const REGIONAL = new Set(["membership", "province"]);

/**
 * True when `term` appears in `text` as whole words. The reference matched any substring,
 * so California's alias "la" matched "Ireland"; whole words avoid that.
 */
function hasTerm(text: string, term: string): boolean {
  if (!term) return false;
  const escaped = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, "u").test(text);
}

/** Region name ("Middle East") for a country and city, from the provinces first, then the territories. */
export function regionFor(country: string, city: string, data: Routing): string {
  const q = `${country},${city}`.toLowerCase();
  const province = data.provinces.find(
    (p) => hasTerm(q, p.country) || p.aliases.some((a) => hasTerm(q, a)),
  );
  const slug =
    province?.regionSlug ?? data.regions.find((r) => r.places.some((t) => hasTerm(q, t)))?.slug;
  return data.regions.find((r) => r.slug === slug)?.name.en ?? "";
}

/**
 * The office for a topic. Membership and new-province requests go to the chosen region's
 * secretary, or to the region the country and city belong to; everything else goes to the
 * topic's office; anything unknown goes to the Global Helpdesk.
 */
export function officeFor(
  topic: string,
  where: { region?: string; country?: string; city?: string },
  data: Routing,
): string {
  const { regionOffice, topicOffice, fallback } = data.routing;
  if (REGIONAL.has(topic)) {
    if (where.region && regionOffice[where.region]) return regionOffice[where.region]!;
    const region = regionFor(where.country ?? "", where.city ?? "", data);
    return (region && regionOffice[region]) || fallback;
  }
  return topicOffice[topic] ?? fallback;
}
