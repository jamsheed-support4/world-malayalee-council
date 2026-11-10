import { setRequestLocale } from "next-intl/server";
import { AboutFrame } from "@/components/sections/about/AboutFrame";
import { StoryPage } from "@/components/sections/about/StoryPage";
import { getAboutContent, getConferences, getStats } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

const PATH = "/about/our-story";

export function generateMetadata({ params }: PageProps<"/[locale]/about/our-story">) {
  return messageMetadata(params, PATH, "aboutStory");
}

export default async function OurStoryPage({ params }: PageProps<"/[locale]/about/our-story">) {
  setRequestLocale(await pageLocale(params));
  const [about, stats, conferences] = await Promise.all([
    getAboutContent(),
    getStats(),
    getConferences(),
  ]);
  const years = conferences.map((c) => c.year);

  return (
    <AboutFrame page="story">
      <StoryPage
        story={about.story}
        stats={stats}
        years={{ from: Math.min(...years), to: Math.max(...years) }}
      />
    </AboutFrame>
  );
}
