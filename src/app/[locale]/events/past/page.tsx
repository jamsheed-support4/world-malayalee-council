import { getTranslations, setRequestLocale } from "next-intl/server";
import { EventList } from "@/components/sections/events/EventList";
import { EventsFrame } from "@/components/sections/events/EventsFrame";
import { eventRows } from "@/components/sections/events/rows";
import { getPastEvents } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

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
      <ClientMessages islands={["eventList"]}>
        <EventList events={eventRows(events)} past />
      </ClientMessages>
    </EventsFrame>
  );
}
