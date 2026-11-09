import type { Person, Term } from "@/lib/schemas/index.ts";
import { index, organisation } from "./load.ts";

export async function getPeople(): Promise<Person[]> {
  return organisation.people;
}

export async function getPerson(id: string): Promise<Person | null> {
  return index.person.get(id) ?? null;
}

export async function getTerms(): Promise<Term[]> {
  return organisation.terms;
}

export async function getCurrentTerm(): Promise<Term> {
  const term = organisation.terms.find((t) => t.current);
  if (!term) throw new Error("No current term");
  return term;
}
