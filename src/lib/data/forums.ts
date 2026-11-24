import type { Affiliate, Forum } from "@/lib/schemas/index.ts";
import { getRoleLists, type RoleList } from "./leadership.ts";
import { index, organisation } from "./load.ts";

/**
 * A forum as its page shows it: a regional wing with no office bearers, text or items is left
 * out when its region is not active in the current term (WMC, 24 November 2026).
 */
function shown(forum: Forum): Forum {
  if (!forum.regional) return forum;
  const term = organisation.terms.find((t) => t.current)?.id;
  const inactive = (slug: string) =>
    !!term && !!index.region.get(slug)?.inactiveTerms.includes(term);
  return {
    ...forum,
    regional: forum.regional.filter(
      (w) => !(inactive(w.regionSlug) && !w.bodyId && !w.text && !w.items.length),
    ),
  };
}

export async function getForums(): Promise<Forum[]> {
  return organisation.forums.map(shown);
}

export async function getForum(slug: string): Promise<Forum | null> {
  const forum = index.forum.get(slug);
  return forum ? shown(forum) : null;
}

/** Leadership lists on a forum page: by term, then each regional wing. */
export async function getForumLeadership(slug: string): Promise<RoleList[]> {
  const forum = index.forum.get(slug);
  return forum ? getRoleLists(forum.bodyId) : [];
}

export async function getAffiliates(): Promise<Affiliate[]> {
  return organisation.affiliates;
}
