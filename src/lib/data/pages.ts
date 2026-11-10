import type {
  AboutContent,
  GovernanceContent,
  LocalizedText,
  SectionPage,
} from "@/lib/schemas/index.ts";
import { localFileUrl } from "@/lib/config/files";
import { aboutContent, governanceContent, resources } from "./load.ts";

export async function getAboutContent(): Promise<AboutContent> {
  return aboutContent;
}

export async function getGovernanceContent(): Promise<GovernanceContent> {
  return governanceContent;
}

/** One About tab by key ("story", "objectives", "founders", "identity"). */
export async function getAboutPage(key: string): Promise<SectionPage> {
  const page = aboutContent.pages.find((p) => p.key === key);
  if (!page) throw new Error(`No About page ${key}`);
  return page;
}

/** One Governance tab by key ("chart", "leaders", "past", …, "bylaws"). */
export async function getGovernancePage(key: string): Promise<SectionPage> {
  const page = governanceContent.pages.find((p) => p.key === key);
  if (!page) throw new Error(`No Governance page ${key}`);
  return page;
}

export type RoleDutyText = { text: LocalizedText; source: LocalizedText };

/** The By-Laws duty shown when a leader's card is opened, matched on the English position. */
export async function getRoleDuty(position: string): Promise<RoleDutyText> {
  const duty = governanceContent.duties.find((d) => new RegExp(d.pattern, "i").test(position));
  return duty ? { text: duty.text, source: duty.source } : governanceContent.dutyFallback;
}

export type ByLawsSummary = {
  articles: number;
  /** Sections with a heading, as the reader's hero counts them. */
  sections: number;
  /** Reading time at 230 words a minute. */
  minutes: number;
};

const WORDS_PER_MINUTE = 230;

/** Counts shown in the By-Laws reader's hero, computed from the text. */
export async function getByLawsSummary(): Promise<ByLawsSummary> {
  const { articles } = resources.bylaws;
  const words = articles
    .flatMap((a) => a.sections.flatMap((s) => s.blocks.map((b) => b.text)))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return {
    articles: articles.length,
    sections: articles.reduce((n, a) => n + a.sections.filter((s) => s.title).length, 0),
    minutes: Math.round(words / WORDS_PER_MINUTE),
  };
}

/** Public URL of the By-Laws PDF (copied into the site by `pnpm images`). */
export async function getByLawsPdf(): Promise<string> {
  return localFileUrl(resources.bylaws.pdf);
}
