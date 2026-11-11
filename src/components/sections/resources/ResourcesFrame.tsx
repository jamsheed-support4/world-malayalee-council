import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { SectionFrame } from "../shared/SectionFrame";

export type ResourcesTab = "photos" | "videos" | "publications" | "articles";

type ResourcesFrameProps = {
  /** The tab this page belongs to (an article reader belongs to Articles). */
  tab: ResourcesTab;
  title: ReactNode;
  titleAs?: "h1" | "p";
  lede?: ReactNode;
  children: ReactNode;
};

/** Hero and the four Resources tabs. Each tab is its own page. */
export async function ResourcesFrame({ tab, title, titleAs, lede, children }: ResourcesFrameProps) {
  const tn = await getTranslations("Nav");
  return (
    <SectionFrame
      section={{ label: tn("resources"), href: "/resources/photos" }}
      title={title}
      titleAs={titleAs}
      lede={lede}
      tabs={{
        label: tn("resources"),
        current: tab,
        items: [
          { key: "photos", href: "/resources/photos", label: tn("photoGallery") },
          { key: "videos", href: "/resources/videos", label: tn("videoLibrary") },
          {
            key: "publications",
            href: "/resources/publications",
            label: tn("publicationsAndReports"),
          },
          { key: "articles", href: "/resources/articles", label: tn("articlesAndPerspectives") },
        ],
      }}
    >
      {children}
    </SectionFrame>
  );
}
