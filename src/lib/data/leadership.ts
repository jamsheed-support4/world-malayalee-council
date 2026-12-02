import type { LocalizedText, Role, RoleGroup } from "@/lib/schemas/index.ts";
import { buildLeadershipDirectory, type LeadershipDirectory } from "./leadership-directory.ts";
import { index, organisation } from "./load.ts";

export * from "./leadership-directory.ts";
export { GLOBAL_OFFICE_BEARER_ORDER, UNIT_ROLE_ORDER } from "./leadership-bodies.ts";

/** One line of a leadership list, with the person resolved. */
export type ListedRole = {
  roleId: string;
  bodyId: string;
  termId: string | null;
  personId: string | null;
  /** Name as this list shows it. null: unknown, render <NeedData />. */
  name: string | null;
  photo: string | null;
  position: LocalizedText;
  place: LocalizedText | null;
  period: LocalizedText | null;
  /** undefined: no note. null: the card shows <NeedData /> where the note is. */
  note: LocalizedText | null | undefined;
  /** Other holders shown on the same line ("A / B"), as the list shows them. */
  coHolders: Array<{ personId: string | null; name: string | null }>;
};

/** A titled leadership list, as a page displays it. */
export type RoleList = {
  id: string;
  title: LocalizedText;
  termId: string | null;
  entries: ListedRole[];
};

function resolve(group: RoleGroup): RoleList {
  return {
    id: group.id,
    title: group.title,
    termId: group.termId,
    entries: group.entries.map((entry) => {
      const role = index.role.get(entry.roleId) as Role;
      const person = role.personId ? index.person.get(role.personId) : undefined;
      return {
        roleId: role.id,
        bodyId: role.bodyId,
        termId: role.termId,
        personId: role.personId,
        name: person ? (entry.name ?? person.name) : null,
        photo: person?.photo ?? null,
        position: entry.position,
        place: entry.place,
        period: role.period,
        note: role.note,
        coHolders: (entry.with ?? []).map((id) => {
          const co = index.role.get(id) as Role;
          const p = co.personId ? index.person.get(co.personId) : undefined;
          return { personId: co.personId, name: p?.name ?? null };
        }),
      };
    }),
  };
}

/**
 * The leadership lists shown on a body's page, in display order.
 * `term`: a term id, `null` for lists without a term, or omitted for all.
 */
export async function getRoleLists(bodyId: string, term?: string | null): Promise<RoleList[]> {
  return organisation.roleGroups
    .filter((g) => g.shownOn === bodyId && (term === undefined || g.termId === term))
    .map(resolve);
}

/** The Global Council for a term, grouped as on the poster (principal, executive, forum). */
export async function getLeadership(term: string): Promise<RoleList[]> {
  return getRoleLists("global-council", term);
}

/** Past Global Council terms, and the Global Chairpersons and Presidents since 1995. */
export async function getPastLeadership(): Promise<RoleList[]> {
  const current = organisation.terms.find((t) => t.current)?.id;
  return organisation.roleGroups
    .filter((g) => g.shownOn === "global-council" && g.termId !== current)
    .map(resolve);
}

export async function getDallasCommittee(): Promise<RoleList[]> {
  return getRoleLists("dallas-2026-committee");
}

export async function getElectionCommission(): Promise<RoleList[]> {
  return getRoleLists("election-commission");
}

export async function getAdvisoryBoard(): Promise<RoleList[]> {
  return getRoleLists("advisory-board");
}

/** Every post a person holds or held, across all bodies and terms. */
export async function getRolesForPerson(personId: string): Promise<Role[]> {
  return organisation.roles.filter((r) => r.personId === personId);
}

/** The Global Leadership page for a term (see buildLeadershipDirectory). */
export async function getLeadershipDirectory(termId: string): Promise<LeadershipDirectory> {
  return buildLeadershipDirectory(organisation, termId);
}
