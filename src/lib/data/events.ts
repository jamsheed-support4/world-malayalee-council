import type { Event } from "@/lib/schemas/index.ts";
import { index, records } from "./load.ts";

/** Today as YYYY-MM-DD. In a static export this is the build date. */
const today = (): string => new Date().toISOString().slice(0, 10);

/** An event is past once its last day is before today, as on the reference. */
const isPast = (e: Event, on: string): boolean => (e.end ?? e.start ?? "") < on;

export async function getEvents(): Promise<Event[]> {
  return records.events;
}

export async function getEvent(slug: string): Promise<Event | null> {
  return index.event.get(slug) ?? null;
}

/** Upcoming events, soonest first. */
export async function getUpcomingEvents(on: string = today()): Promise<Event[]> {
  return records.events
    .filter((e) => !isPast(e, on))
    .sort((a, b) => (a.start ?? "").localeCompare(b.start ?? ""));
}

/** Past events, most recent first. */
export async function getPastEvents(on: string = today()): Promise<Event[]> {
  return records.events
    .filter((e) => isPast(e, on))
    .sort((a, b) => (b.start ?? "").localeCompare(a.start ?? ""));
}

/** Whether an event has taken place (as of the build date in a static export). */
export async function isPastEvent(event: Event, on: string = today()): Promise<boolean> {
  return isPast(event, on);
}
