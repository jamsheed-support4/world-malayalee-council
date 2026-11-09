import type {
  Conference,
  Milestone,
  MilestoneCategory,
  UndatedMilestone,
} from "@/lib/schemas/index.ts";
import { index, records } from "./load.ts";

export async function getMilestoneCategories(): Promise<MilestoneCategory[]> {
  return records.history.categories;
}

/** Dated milestones in the reference's order, optionally one category. */
export async function getMilestones(filter: { category?: string } = {}): Promise<Milestone[]> {
  const { category } = filter;
  const all = records.history.milestones;
  return category ? all.filter((m) => m.category === category) : all;
}

export async function getMilestone(id: string): Promise<Milestone | null> {
  return index.milestone.get(id) ?? null;
}

export async function getUndatedMilestones(): Promise<UndatedMilestone[]> {
  return records.history.undated;
}

/** The Biennial Global Conferences since 1995, oldest first. */
export async function getConferences(): Promise<Conference[]> {
  return records.conferences;
}

export async function getConference(year: number): Promise<Conference | null> {
  return index.conference.get(year) ?? null;
}
