// Reference numbers and reply dates shown after a form is sent (as wmc-store.js made them).

/** "WMC-ENQ-2026-048213": the year it was sent and six random digits, made in the browser. */
export function newReference(now: Date = new Date()): string {
  const [n = 0] = crypto.getRandomValues(new Uint32Array(1));
  return `WMC-ENQ-${now.getFullYear()}-${String(n % 1_000_000).padStart(6, "0")}`;
}

/** The date offices aim to reply by: five working days (Monday to Friday) after `from`. */
export function replyBy(from: Date = new Date(), days = 5): Date {
  const d = new Date(from);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) left--;
  }
  return d;
}

/** "18 November 2026" in the page language. */
export function formatDay(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
