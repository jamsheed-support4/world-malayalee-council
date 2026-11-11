import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { getPastEvents, getUpcomingEvents } from "@/lib/data";
import { SectionFrame } from "../shared/SectionFrame";

type EventsFrameProps = {
  /** The tab this page belongs to (an event page belongs to Upcoming or Past). */
  tab: "upcoming" | "past";
  crumb?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  children: ReactNode;
};

/** Hero and the Upcoming / Past tabs of the Events pages. Each tab is its own page. */
export async function EventsFrame({ tab, crumb, title, lede, children }: EventsFrameProps) {
  const [upcoming, past, t, th] = await Promise.all([
    getUpcomingEvents(),
    getPastEvents(),
    getTranslations("EventsPage"),
    getTranslations("Home"),
  ]);
  return (
    <SectionFrame
      section={{ label: th("navEvents"), href: "/events" }}
      crumb={crumb}
      title={title}
      lede={lede}
      watermark="പരിപാടികൾ"
      tabs={{
        label: t("eventsPages"),
        current: tab,
        items: [
          {
            key: "upcoming",
            href: "/events",
            label: t("tab", { label: t("upcoming"), count: upcoming.length }),
          },
          {
            key: "past",
            href: "/events/past",
            label: t("tab", { label: t("past"), count: past.length }),
          },
        ],
      }}
    >
      {children}
    </SectionFrame>
  );
}
