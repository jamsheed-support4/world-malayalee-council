// The only module that reads src/content/. Everything is validated when this
// module loads, so a bad record fails `next build`. Phase 2 replaces this file
// with API calls; the functions in the other src/lib/data/* files keep their signatures.
import affiliates from "@/content/affiliates.json";
import bodies from "@/content/bodies.json";
import forums from "@/content/forums.json";
import people from "@/content/people.json";
import provinces from "@/content/provinces.json";
import regions from "@/content/regions.json";
import roleGroups from "@/content/role-groups.json";
import roles from "@/content/roles.json";
import stats from "@/content/stats.json";
import terms from "@/content/terms.json";
import { Organisation, Stats } from "@/lib/schemas/index.ts";

export const organisation: Organisation = Organisation.parse({
  people,
  terms,
  bodies,
  roles,
  roleGroups,
  regions,
  provinces,
  forums,
  affiliates,
});

export const statistics: Stats = Stats.parse(stats);

/** Lookup tables built once from the validated data. */
export const index = {
  person: new Map(organisation.people.map((p) => [p.id, p])),
  role: new Map(organisation.roles.map((r) => [r.id, r])),
  body: new Map(organisation.bodies.map((b) => [b.id, b])),
  region: new Map(organisation.regions.map((r) => [r.slug, r])),
  province: new Map(organisation.provinces.map((p) => [p.slug, p])),
  forum: new Map(organisation.forums.map((f) => [f.slug, f])),
};
