import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LocalText } from "@/components/ui";
import { EventPage } from "@/components/sections/events/EventPage";
import { EventsFrame } from "@/components/sections/events/EventsFrame";
import { getEvent, getEvents, isPastEvent } from "@/lib/data";
import { pickText } from "@/lib/localized";
import { describe } from "@/lib/seo/describe";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageLocale } from "@/lib/seo/page";

type Props = PageProps<"/[locale]/events/[slug]">;

export async function generateStaticParams() {
  return (await getEvents()).map((e) => ({ slug: e.slug }));
}

async function load(params: Props["params"]) {
  const event = await getEvent((await params).slug);
  if (!event) notFound();
  return event;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const event = await load(params);
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return pageMetadata({
    locale,
    path: `/events/${event.slug}`,
    title: t("eventTitle", { event: pickText(event.title, locale) }),
    description: describe(pickText(event.summary, locale)),
    siteName: t("siteName"),
  });
}

export default async function Page({ params }: Props) {
  setRequestLocale(await pageLocale(params));
  const event = await load(params);
  const [past, t] = await Promise.all([isPastEvent(event), getTranslations("EventsPage")]);

  return (
    <EventsFrame
      tab={past ? "past" : "upcoming"}
      crumb={t("event")}
      title={<LocalText text={event.title} />}
    >
      <EventPage event={event} past={past} />
    </EventsFrame>
  );
}
