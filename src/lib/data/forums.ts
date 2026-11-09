import type { Affiliate, Forum } from "@/lib/schemas/index.ts";
import { getRoleLists, type RoleList } from "./leadership.ts";
import { index, organisation } from "./load.ts";

export async function getForums(): Promise<Forum[]> {
  return organisation.forums;
}

export async function getForum(slug: string): Promise<Forum | null> {
  return index.forum.get(slug) ?? null;
}

/** Leadership lists on a forum page: by term, then each regional wing. */
export async function getForumLeadership(slug: string): Promise<RoleList[]> {
  const forum = index.forum.get(slug);
  return forum ? getRoleLists(forum.bodyId) : [];
}

export async function getAffiliates(): Promise<Affiliate[]> {
  return organisation.affiliates;
}
