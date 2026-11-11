// Dates as the Events pages show them. Stored dates are "YYYY", "YYYY-MM" or "YYYY-MM-DD".

const MONTHS_EN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const parts = (date: string) => {
  const [y = 0, m, d] = date.split("-").map(Number);
  return { y, m: m ?? null, d: d ?? null };
};

/** Noon UTC, so the day never shifts with the time zone. */
const asDate = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d, 12));

/** Day of the month for the date tile, or null when only the month or year is known. */
export function tileDay(date: string): number | null {
  return parts(date).d;
}

/** "Aug 2026" under the day on the date tile. */
export function tileMonth(date: string, locale: string): string {
  const { y, m } = parts(date);
  if (m === null) return String(y);
  const month =
    locale === "en"
      ? MONTHS_EN[m - 1]
      : new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(
          asDate(y, m, 1),
        );
  return `${month} ${y}`;
}

/** "21 August 2026" (or "August 2026", "2026" when less is known). */
export function longDate(date: string, locale: string): string {
  const { y, m, d } = parts(date);
  if (m === null) return String(y);
  const format = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    ...(d === null ? {} : { day: "numeric" }),
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return format.format(asDate(y, m, d ?? 1));
}

/** "21 August 2026 – 24 August 2026", or one date when the event is a single day. */
export function dateRange(start: string, end: string | null, locale: string): string {
  const first = longDate(start, locale);
  return end && end !== start ? `${first} – ${longDate(end, locale)}` : first;
}
