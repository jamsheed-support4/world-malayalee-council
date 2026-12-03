import type { Affiliate, Forum, ImageInfo, LocalizedText } from "@/lib/schemas/index.ts";
import { getImage } from "./images.ts";
import { getRoleLists, type RoleList } from "./leadership.ts";
import { index, organisation } from "./load.ts";

/** A member card in a forum's Members section. */
export type ForumMember = {
  roleId: string;
  personId: string | null;
  /** null: unknown, render <NeedData />. */
  name: string | null;
  image: ImageInfo | null;
  position: LocalizedText;
  /** One-line title. null: not supplied, render <NeedData />. */
  title: LocalizedText | null;
  /** Short profile. null: not supplied, render <NeedData />. */
  profile: LocalizedText | null;
};

/** A forum's Members section: the list's title (its term) and the member cards. */
export type ForumMembers = { title: LocalizedText; members: ForumMember[] };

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

/** Leadership lists on a forum page: by term, then each regional wing. The Members list is not one. */
export async function getForumLeadership(slug: string): Promise<RoleList[]> {
  const forum = index.forum.get(slug);
  if (!forum) return [];
  return (await getRoleLists(forum.bodyId)).filter((l) => l.id !== forum.membersGroupId);
}

/** A forum's head in a term: the President in the forum's own list for that term. */
export type ForumHead = {
  /** Term label, e.g. "2026–28". */
  term: string;
  /** null: unknown, render <NeedData />. */
  name: string | null;
  place: LocalizedText | null;
};

/**
 * The forum's President in the current term, from its own leadership list (not a regional wing,
 * not the Members list). null when the data has no current-term President.
 */
export async function getForumCurrentHead(slug: string): Promise<ForumHead | null> {
  const forum = index.forum.get(slug);
  const term = organisation.terms.find((t) => t.current);
  if (!forum || !term) return null;
  for (const list of await getForumLeadership(slug)) {
    if (list.termId !== term.id) continue;
    const head = list.entries.find(
      (e) => e.bodyId === forum.bodyId && /^president$/i.test(e.position.en.trim()),
    );
    if (head) return { term: term.label, name: head.name, place: head.place };
  }
  return null;
}

/** The forum's Members section, or null when the forum has none. */
export async function getForumMembers(slug: string): Promise<ForumMembers | null> {
  const forum = index.forum.get(slug);
  if (!forum?.membersGroupId) return null;
  const list = (await getRoleLists(forum.bodyId)).find((l) => l.id === forum.membersGroupId);
  if (!list) return null;
  const members = await Promise.all(
    list.entries.map(async (e) => ({
      roleId: e.roleId,
      personId: e.personId,
      name: e.name,
      image: await getImage(e.photo),
      position: e.position,
      title: e.place,
      profile: (e.personId && index.profile.get(e.personId)?.bio) || null,
    })),
  );
  return { title: list.title, members };
}

export async function getAffiliates(): Promise<Affiliate[]> {
  return organisation.affiliates;
}
