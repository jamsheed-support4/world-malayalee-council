import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { NeedData } from "@/components/ui";
import { ResourcesFrame } from "@/components/sections/resources/ResourcesFrame";
import { YouTubeCard } from "@/components/sections/resources/YouTubeCard";
import { ClientMessages } from "@/i18n/client-messages";
import { getVideos } from "@/lib/data";
import { isFallback, pickText } from "@/lib/localized";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/resources/videos">) {
  return messageMetadata(params, "/resources/videos", "videos");
}

function VideoSection({
  title,
  lede,
  children,
}: {
  title: string;
  lede: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-10 last:mb-0">
      <h2 className="m-0 mb-1.5 font-display text-[30px] leading-[1.1] font-semibold text-forest">
        {title}
      </h2>
      <p className="m-0 mb-[18px] max-w-[70ch] text-[14.5px] leading-[1.55] text-muted">{lede}</p>
      {children}
    </section>
  );
}

export default async function Page({ params }: PageProps<"/[locale]/resources/videos">) {
  const locale = await pageLocale(params);
  setRequestLocale(locale);
  const [videos, t, nav, tr] = await Promise.all([
    getVideos(),
    getTranslations("ResourcesPage"),
    getTranslations("Nav"),
    getTranslations("Resources"),
  ]);
  return (
    <ResourcesFrame
      tab="videos"
      title={nav("videoLibrary")}
      lede={tr("talksConferencesAndProgrammesWith")}
    >
      <VideoSection title={t("youtubeTitle")} lede={t("youtubeLede")}>
        <ClientMessages islands={["resources"]}>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-[18px]">
            {videos.map((v) => (
              <YouTubeCard
                key={v.youtubeId}
                id={v.youtubeId}
                label={pickText(v.label, locale)}
                labelLang={isFallback(v.label, locale) ? "en" : undefined}
              />
            ))}
          </div>
        </ClientMessages>
      </VideoSection>
      {/* The reference's library list held only demo items (follow-up 10). */}
      <VideoSection title={nav("videoLibrary")} lede={t("libraryLede")}>
        <p className="m-0 border border-gold-border bg-white px-4 py-3.5 text-[14.5px] leading-[1.55]">
          <NeedData />
        </p>
      </VideoSection>
    </ResourcesFrame>
  );
}
