import { z } from "zod";
import { Affiliate, Forum } from "./forums.ts";
import { Province, Region } from "./network.ts";
import { Body, Person, PersonProfile, Role, RoleGroup, Term } from "./people.ts";

/**
 * Expected record counts, as the reference displays them, plus Brampton Province
 * (added by WMC in November 2026, scripts/extract/supplied-leadership.ts).
 */
export const ORGANISATION_COUNTS = { regions: 6, provinces: 47, forums: 9 } as const;

/**
 * Names that two different people have (confirmed with WMC). Any other repeated name
 * fails validation, so a second spelling of one person is never created by accident.
 */
export const SHARED_NAMES: ReadonlySet<string> = new Set([
  // Ajman Province Treasurer 2024–26 and Europe Region Associate Treasurer 2026–28.
  "James Mathew",
]);

/**
 * People kept on record without a post: replaced in their only 2026–28 post (WMC, 2 December 2026).
 */
const KEPT_WITHOUT_ROLE = new Set(["zareena", "anil-thalavady"]);

function duplicates(values: string[]): string[] {
  const seen = new Set<string>();
  return [...new Set(values.filter((v) => (seen.has(v) ? true : (seen.add(v), false))))];
}

/**
 * All organisation data, with every cross-reference checked: a role pointing at
 * an unknown person, body or term, or a duplicate id, fails validation.
 */
export const Organisation = z
  .object({
    people: z.array(Person),
    terms: z.array(Term),
    bodies: z.array(Body),
    roles: z.array(Role),
    roleGroups: z.array(RoleGroup),
    regions: z.array(Region),
    provinces: z.array(Province),
    forums: z.array(Forum),
    affiliates: z.array(Affiliate),
    profiles: z.array(PersonProfile),
  })
  .strict()
  .superRefine((data, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    const ids = {
      people: new Set(data.people.map((p) => p.id)),
      terms: new Set(data.terms.map((t) => t.id)),
      bodies: new Set(data.bodies.map((b) => b.id)),
      roles: new Set(data.roles.map((r) => r.id)),
      regions: new Set(data.regions.map((r) => r.slug)),
      provinces: new Set(data.provinces.map((p) => p.slug)),
      forums: new Set(data.forums.map((f) => f.slug)),
    };

    const unique: Array<[string, string[]]> = [
      ["person id", data.people.map((p) => p.id)],
      ["person name", data.people.map((p) => p.name).filter((n) => !SHARED_NAMES.has(n))],
      ["term id", data.terms.map((t) => t.id)],
      ["body id", data.bodies.map((b) => b.id)],
      ["role id", data.roles.map((r) => r.id)],
      ["role group id", data.roleGroups.map((g) => g.id)],
      ["region slug", data.regions.map((r) => r.slug)],
      ["province slug", data.provinces.map((p) => p.slug)],
      ["forum slug", data.forums.map((f) => f.slug)],
      ["profile person id", data.profiles.map((p) => p.personId)],
    ];
    for (const [label, values] of unique) {
      for (const d of duplicates(values)) fail(`Duplicate ${label}: ${d}`);
    }

    for (const [key, expected] of Object.entries(ORGANISATION_COUNTS)) {
      const actual = data[key as keyof typeof ORGANISATION_COUNTS].length;
      if (actual !== expected) fail(`Expected ${expected} ${key}, found ${actual}`);
    }
    if (data.terms.filter((t) => t.current).length !== 1) fail("Exactly one term must be current");

    for (const b of data.bodies) {
      if (b.parentId && !ids.bodies.has(b.parentId))
        fail(`Body ${b.id}: unknown parent ${b.parentId}`);
      if (b.regionSlug && !ids.regions.has(b.regionSlug))
        fail(`Body ${b.id}: unknown region ${b.regionSlug}`);
      if (b.provinceSlug && !ids.provinces.has(b.provinceSlug))
        fail(`Body ${b.id}: unknown province ${b.provinceSlug}`);
      if (b.forumSlug && !ids.forums.has(b.forumSlug))
        fail(`Body ${b.id}: unknown forum ${b.forumSlug}`);
    }

    const listed = new Set<string>();
    for (const g of data.roleGroups) {
      if (!ids.bodies.has(g.shownOn)) fail(`Group ${g.id}: unknown body ${g.shownOn}`);
      if (g.termId && !ids.terms.has(g.termId)) fail(`Group ${g.id}: unknown term ${g.termId}`);
      for (const e of g.entries) {
        if (!ids.roles.has(e.roleId)) fail(`Group ${g.id}: unknown role ${e.roleId}`);
        listed.add(e.roleId);
        for (const id of e.with ?? []) {
          if (!ids.roles.has(id)) fail(`Group ${g.id}: unknown role ${id}`);
          listed.add(id);
        }
      }
    }

    for (const r of data.roles) {
      if (!ids.bodies.has(r.bodyId)) fail(`Role ${r.id}: unknown body ${r.bodyId}`);
      if (r.termId && !ids.terms.has(r.termId)) fail(`Role ${r.id}: unknown term ${r.termId}`);
      if (r.personId && !ids.people.has(r.personId))
        fail(`Role ${r.id}: unknown person ${r.personId}`);
      if (!listed.has(r.id)) fail(`Role ${r.id} is not shown in any group`);
    }

    const usedPeople = new Set(data.roles.map((r) => r.personId).filter(Boolean));
    for (const f of data.forums) {
      if (!ids.bodies.has(f.bodyId)) fail(`Forum ${f.slug}: unknown body ${f.bodyId}`);
      for (const id of [f.card.presidentId, f.card.secretaryId]) {
        if (id && !ids.people.has(id)) fail(`Forum ${f.slug}: unknown person ${id}`);
        if (id) usedPeople.add(id);
      }
      for (const w of f.regional ?? []) {
        if (!ids.regions.has(w.regionSlug))
          fail(`Forum ${f.slug}: unknown wing region ${w.regionSlug}`);
        if (w.bodyId && !ids.bodies.has(w.bodyId))
          fail(`Forum ${f.slug}: unknown wing body ${w.bodyId}`);
      }
      for (const p of f.provincial ?? []) {
        if (!ids.provinces.has(p.provinceSlug))
          fail(`Forum ${f.slug}: unknown province ${p.provinceSlug}`);
      }
      if (f.membersGroupId) {
        const g = data.roleGroups.find((x) => x.id === f.membersGroupId);
        if (!g) fail(`Forum ${f.slug}: unknown members list ${f.membersGroupId}`);
        else if (g.shownOn !== f.bodyId)
          fail(`Forum ${f.slug}: members list ${g.id} is shown on ${g.shownOn}`);
      }
    }
    for (const p of data.profiles) {
      if (!ids.people.has(p.personId)) fail(`Profile: unknown person ${p.personId}`);
    }
    for (const p of data.people) {
      if (!usedPeople.has(p.id) && !KEPT_WITHOUT_ROLE.has(p.id))
        fail(`Person ${p.id} holds no role`);
    }

    for (const r of data.regions) {
      for (const t of r.inactiveTerms)
        if (!ids.terms.has(t)) fail(`Region ${r.slug}: unknown inactive term ${t}`);
    }

    for (const p of data.provinces) {
      if (!ids.regions.has(p.regionSlug))
        fail(`Province ${p.slug}: unknown region ${p.regionSlug}`);
      if (p.councilId && !ids.bodies.has(p.councilId))
        fail(`Province ${p.slug}: unknown council ${p.councilId}`);
    }
  });
export type Organisation = z.infer<typeof Organisation>;
