import { getTranslations, setRequestLocale } from "next-intl/server";
import { EventList } from "@/components/sections/events/EventList";
import { EventsFrame } from "@/components/sections/events/EventsFrame";
import { eventRows } from "@/components/sections/events/rows";
import { getPastEvents } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/events/past">) {
  return messageMetadata(params, "/events/past", "eventsPast");
}

export default async function Page({ params }: PageProps<"/[locale]/events/past">) {
  setRequestLocale(await pageLocale(params));
  const [events, t, tn] = await Promise.all([
    getPastEvents(),
    getTranslations("EventsPage"),
    getTranslations("Nav"),
  ]);

  return (
    <EventsFrame tab="past" title={tn("pastEvents")} lede={t("pastLede")}>
      <EventList events={eventRows(events)} past />
    </EventsFrame>
  );
}
