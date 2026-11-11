import type { Project, Theme } from "@/lib/schemas/index.ts";
import { index, records } from "./load.ts";

export async function getThemes(): Promise<Theme[]> {
  return records.themes;
}

export async function getTheme(slug: string): Promise<Theme | null> {
  return index.theme.get(slug) ?? null;
}

/** Projects in the reference's order, optionally those in one theme. */
export async function getProjects(filter: { theme?: string } = {}): Promise<Project[]> {
  const { theme } = filter;
  return theme ? records.projects.filter((p) => p.themes.includes(theme)) : records.projects;
}

/** A project with a detail page, by its page slug (/impact/[slug]). */
export async function getProject(slug: string): Promise<Project | null> {
  return index.project.get(slug) ?? null;
}

/** The projects count is computed from the data (CLAUDE.md content rules). */
export async function getProjectCount(filter: { theme?: string } = {}): Promise<number> {
  return (await getProjects(filter)).length;
}

/** The projects that have a detail page, in the reference's order. */
export async function getDetailProjects(): Promise<Project[]> {
  return records.projects.filter((p) => p.slug && p.detail);
}
