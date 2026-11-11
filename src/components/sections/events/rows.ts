import type { Event } from "@/lib/schemas/index.ts";
import type { EventRow } from "./EventList";

/** The fields the event list needs (keeps the client bundle small). */
export function eventRows(events: Event[]): EventRow[] {
  return events.map((e) => ({
    slug: e.slug,
    title: e.title,
    start: e.start,
    region: e.region,
    type: e.type,
    venue: e.venue,
    host: e.host,
    precision: e.precision,
  }));
}
