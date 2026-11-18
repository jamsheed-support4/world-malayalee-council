import { getTranslations, setRequestLocale } from "next-intl/server";
import { EventList } from "@/components/sections/events/EventList";
import { EventsFrame } from "@/components/sections/events/EventsFrame";
import { eventRows } from "@/components/sections/events/rows";
import { Link } from "@/i18n/navigation";
import { getUpcomingEvents } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

export function generateMetadata({ params }: PageProps<"/[locale]/events">) {
  return messageMetadata(params, "/events", "events");
}

export default async function Page({ params }: PageProps<"/[locale]/events">) {
  setRequestLocale(await pageLocale(params));
  const [events, t, th] = await Promise.all([
    getUpcomingEvents(),
    getTranslations("EventsPage"),
    getTranslations("Home"),
  ]);

  return (
    <EventsFrame tab="upcoming" title={th("upcoming")} lede={t("upcomingLede")}>
      {events.length > 0 ? (
        <ClientMessages islands={["eventList"]}>
          <EventList events={eventRows(events)} past={false} />
        </ClientMessages>
      ) : (
        // No upcoming events at all: say so plainly instead of showing empty filters.
        <div className="border border-dashed border-rule bg-white px-5 py-6">
          <p className="m-0 mb-2 font-display text-2xl leading-[1.2] font-semibold text-forest">
            {t("noUpcoming")}
          </p>
          <Link
            href="/events/past"
            className="tap text-[14.5px] leading-none font-semibold text-action no-underline hover:text-gold-text hover:underline"
          >
            {t("seePast")}
          </Link>
        </div>
      )}
    </EventsFrame>
  );
}
