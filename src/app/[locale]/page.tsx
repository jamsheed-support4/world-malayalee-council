import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CouncilSection, type CouncilGroup } from "@/components/sections/home/CouncilSection";
import { FocusAreas, ImpactFigures } from "@/components/sections/home/FocusImpact";
import { ForumsSection, ProjectsSection } from "@/components/sections/home/ForumsProjects";
import { HeroBanner } from "@/components/sections/home/HeroBanner";
import { HomeLoader } from "@/components/sections/home/HomeLoader";
import { JourneySection } from "@/components/sections/home/JourneySection";
import { LegacySection } from "@/components/sections/home/LegacySection";
import { LegacyHashRedirect } from "@/components/sections/home/LegacyHashRedirect";
import {
  ChannelsNewsletter,
  GetInvolved,
  HelpPolicies,
  NewsEvents,
} from "@/components/sections/home/NewsInvolveHelp";
import { OverviewBand } from "@/components/sections/home/OverviewBand";
import { WorldMapSection } from "@/components/sections/home/WorldMapSection";
import { routing } from "@/i18n/routing";
import {
  getConferences,
  getCurrentTerm,
  getEvents,
  getForumCurrentHead,
  getForums,
  getHomeContent,
  getLegacyLeaders,
  getImage,
  getLeadership,
  getMilestones,
  getNews,
  getProjects,
  getProvinces,
  getRegions,
  getSiteContact,
  getStats,
  getThemes,
  getUpcomingEvents,
} from "@/lib/data";
import type { LegacyData } from "@/lib/legacy-hash-map";
import type { ImageInfo } from "@/lib/schemas/index.ts";
import { JsonLd, organizationJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

/** Latest news items on the home page (the reference's published-news view shows 5, with summaries). */
const NEWS_COUNT = 5;
/** Upcoming events shown in the events card (reference: up to 4). */
const EVENTS_COUNT = 4;

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return pageMetadata({
    locale,
    path: "/",
    title: t("homeTitle"),
    description: t("homeDescription"),
    siteName: t("siteName"),
  });
}

async function requireImage(path: string): Promise<ImageInfo> {
  const image = await getImage(path);
  if (!image) throw new Error(`No image variants for ${path}: run pnpm images`);
  return image;
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [
    t,
    home,
    stats,
    term,
    regions,
    provinces,
    forums,
    projects,
    conferences,
    news,
    events,
    upcoming,
    milestones,
    themes,
    contact,
  ] = await Promise.all([
    getTranslations("Metadata"),
    getHomeContent(),
    getStats(),
    getCurrentTerm(),
    getRegions(),
    getProvinces(),
    getForums(),
    getProjects(),
    getConferences(),
    getNews(),
    getEvents(),
    getUpcomingEvents(),
    getMilestones(),
    getThemes(),
    getSiteContact(),
  ]);
  // Home forum rows: each forum's current-term head where the data has one.
  const forumHeads = Object.fromEntries(
    await Promise.all(
      forums.map(async (f) => [f.slug, await getForumCurrentHead(f.slug)] as const),
    ),
  );

  const [logo, hero, heroMobile, mapImage, flagshipImage] = await Promise.all([
    requireImage("assets/opt/wmc-logo.webp"),
    requireImage(home.hero.image.src),
    requireImage(home.hero.mobile),
    requireImage(home.map.image),
    requireImage(home.flagship.image.src),
  ]);

  const council: CouncilGroup[] = await Promise.all(
    (await getLeadership(term.id)).map(async (group) => ({
      ...group,
      entries: await Promise.all(
        group.entries.map(async (e) => ({ ...e, image: await getImage(e.photo) })),
      ),
    })),
  );

  const legacyCards = await Promise.all(
    (await getLegacyLeaders()).map(async (c) => ({ ...c, image: await getImage(c.photo) })),
  );

  const journey = await Promise.all(
    conferences.map(async (c) => ({ ...c, picture: await getImage(c.image?.src) })),
  );

  const flagship = projects.find((p) => p.id === home.flagship.projectId);
  if (!flagship) throw new Error(`Flagship project ${home.flagship.projectId} not found`);
  const listed = home.projectIds.flatMap((id) => projects.filter((p) => p.id === id));

  const legacy: LegacyData = {
    projects: Object.fromEntries(projects.flatMap((p) => (p.slug ? [[p.id, p.slug]] : []))),
    news: Object.fromEntries(
      news.flatMap((n) => (n.legacyId ? [[n.legacyId, `/news/${n.year}/${n.slug}`]] : [])),
    ),
    events: events.map((e) => e.slug),
    milestones: milestones.map((m) => m.id),
    conferenceYears: conferences.map((c) => c.year),
    themes: themes.map((th) => th.slug),
  };

  return (
    <>
      <JsonLd
        json={organizationJsonLd({
          siteName: t("siteName"),
          founded: stats.founded.value,
          email: contact.emails.helpdesk,
          social: Object.values(contact.social),
        })}
      />
      <HomeLoader logo={logo} label={t("siteName")} />
      <LegacyHashRedirect data={legacy} />
      <HeroBanner image={hero} mobile={heroMobile} alt={home.hero.image.alt} />
      <OverviewBand stats={stats} />
      <FocusAreas />
      <ImpactFigures />
      <CouncilSection groups={council} term={term.label} />
      <LegacySection cards={legacyCards} />
      <WorldMapSection
        map={home.map}
        mapImage={mapImage}
        regions={regions}
        provinces={provinces}
        provincesCount={stats.provinces.value}
        helpdesk={contact.emails.helpdesk}
      />
      <ForumsSection forums={forums} heads={forumHeads} />
      <ProjectsSection
        flagship={flagship}
        flagshipImage={flagshipImage}
        flagshipAlt={home.flagship.image.alt}
        projects={listed}
      />
      <JourneySection stops={journey} />
      <NewsEvents news={news.slice(0, NEWS_COUNT)} events={upcoming.slice(0, EVENTS_COUNT)} />
      <GetInvolved />
      <ChannelsNewsletter contact={contact} />
      <HelpPolicies contact={contact} />
    </>
  );
}
