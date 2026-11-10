// Old mockup hash URLs (#gov-leaders, #forum-health, …) → canonical paths (docs/route-map.md §2).
// Browsers never send the hash to the server, so the home page resolves it on load.
// Matching order: exact table, then patterns, then home section anchors, then stay on "/".

/** Ids and slugs the patterns check against, built from the data layer. */
export type LegacyData = {
  /** Mockup project id → project slug (route-map table E). */
  projects: Record<string, string>;
  /** Old news id (n1 … n15) → "/news/<year>/<slug>" (table F). */
  news: Record<string, string>;
  events: string[];
  milestones: string[];
  conferenceYears: number[];
  themes: string[];
};

export type HashAction =
  { kind: "none" } | { kind: "section"; id: string } | { kind: "redirect"; path: string };

/** Section ids the new home page keeps (decision 1): these scroll, never redirect. */
export const HOME_SECTIONS = new Set([
  "about",
  "council",
  "regions",
  "finder",
  "forums",
  "projects",
  "journey",
  "news",
  "events",
  "join",
  "newsletter",
  "helpdesk",
  "faq",
]);

/** Ids that were internal to the mockup, or pages that are not ported: stay on the home page. */
const STAY = new Set([
  "",
  "top",
  "prov",
  "nl",
  "ftzz",
  "wmc-loader",
  "login",
  "desk",
  "cms",
  "launch",
]);

const EXACT: Record<string, string> = {
  "enquiry-membership": "/get-involved/membership",
  "enquiry-province": "/get-involved/start-a-province",
  "enquiry-volunteer": "/get-involved/volunteer",
  "enquiry-partner": "/get-involved/partner",
  "enquiry-support": "/get-involved/support-a-project",
  // The enquiry dialog is built with the Contact page; until then the topic preselects the form.
  enquiry: "/contact?topic=general",
  "enquiry-general": "/contact?topic=general",
  "enquiry-event": "/contact?topic=event",
  search: "/search",
  privacy: "/privacy",
  terms: "/terms",
  a11y: "/accessibility",
  bylaws: "/governance/by-laws",
  "top-of-bylaws": "/governance/by-laws",
  "about-story": "/about/our-story",
  "about-objectives": "/about/objectives-and-values",
  "about-founders": "/about/founders",
  "about-identity": "/about/who-we-are",
  "gov-chart": "/governance/structure",
  "gov-leaders": "/governance/leadership",
  "gov-past": "/governance/past-leadership",
  "gov-dallas": "/governance/dallas-2026-committee",
  "gov-elections": "/governance/elections",
  "gov-nec": "/governance/election-commission",
  "gov-advisory": "/governance/advisory-board",
  "gov-bylaws": "/governance/by-laws-versions",
  "net-directory": "/global-network",
  "net-region": "/global-network/america",
  "net-province": "/global-network/provinces",
  "net-find": "/find",
  "forum-index": "/forums",
  "impact-index": "/impact",
  "impact-project": "/impact/karunya-bhavanam",
  "media-news": "/news",
  "media-press": "/news/press-coverage",
  "hist-milestones": "/history",
  "hist-conferences": "/history/conferences",
  "hist-anniversary": "/history/anniversary-archives",
  "ev-upcoming": "/events",
  "ev-past": "/events/past",
  "res-gallery": "/resources/photos",
  "res-video": "/resources/videos",
  "res-publications": "/resources/publications",
  "res-articles": "/resources/articles",
  "gi-membership": "/get-involved/membership",
  "gi-province": "/get-involved/start-a-province",
  "gi-ambassador": "/get-involved/ambassador",
  "gi-volunteer": "/get-involved/volunteer",
  "gi-partner": "/get-involved/partner",
  "gi-support": "/get-involved/support-a-project",
  "ct-contact": "/contact",
  "ct-track": "/contact",
  "ct-faq": "/faq",
  "ct-newsletter": "/newsletter",
  "ct-unsubscribe": "/newsletter/unsubscribe",
  "lg-privacy": "/privacy",
  "lg-terms": "/terms",
  "lg-accessibility": "/accessibility",
  "lg-cookies": "/cookies",
  "lg-maintenance": "/maintenance",
};

/** Old forum hash keys → forum slug (route-map table C). */
const FORUMS: Record<string, string> = {
  women: "women",
  youth: "youth",
  education: "education",
  nrk: "nrk",
  legal: "legal",
  business: "business",
  tourism: "tourism",
  health: "health-medical",
  arts: "art-culture",
};

const redirect = (path: string): HashAction => ({ kind: "redirect", path });

/** What the home page should do with `location.hash` (with or without the leading "#"). */
export function resolveLegacyHash(rawHash: string, data: LegacyData): HashAction {
  let hash = rawHash.replace(/^#/, "");
  try {
    hash = decodeURIComponent(hash);
  } catch {
    // Keep the raw hash if it is not valid percent-encoding.
  }

  // Search with a query: the only old hash whose query is kept.
  const search = /^lg-noresults(?:\?q=(.*))?$/.exec(hash);
  if (search) return redirect(search[1] ? `/search?q=${encodeURIComponent(search[1])}` : "/search");

  // Every other old hash drops its "?query" part (e.g. #ct-contact?topic=x).
  const id = hash.split("?")[0] ?? "";
  if (STAY.has(id)) return { kind: "none" };

  const exact = EXACT[id];
  if (exact) return redirect(exact);

  // By-Laws articles and sections: Roman numerals only (art-1 belongs to the articles reader).
  if (/^art-[IVXL]+(-s-[IVXL]+)?$/.test(id))
    return redirect(`/governance/by-laws#${id.toLowerCase()}`);

  const m = /^(forum|impact-theme|impact-project|media-article|hist-m|hist-c|ev-page)-(.+)$/.exec(
    id,
  );
  if (m) {
    const [, kind, key = ""] = m;
    switch (kind) {
      case "forum": {
        const slug = FORUMS[key];
        return redirect(slug ? `/forums/${slug}` : "/forums");
      }
      case "impact-theme":
        return redirect(data.themes.includes(key) ? `/impact/themes/${key}` : "/impact");
      case "impact-project": {
        const slug = data.projects[key];
        return redirect(slug ? `/impact/${slug}` : "/impact");
      }
      case "media-article":
        return redirect(data.news[key] ?? "/news");
      case "hist-m":
        return redirect(data.milestones.includes(key) ? `/history/milestones/${key}` : "/history");
      case "hist-c":
        return redirect(
          data.conferenceYears.includes(Number(key))
            ? `/history/conferences/${key}`
            : "/history/conferences",
        );
      case "ev-page":
        return redirect(data.events.includes(key) ? `/events/${key}` : "/events");
    }
  }

  // Demo views of system pages (#lg-404, #lg-500, …) and the staff tools.
  if (id.startsWith("lg-")) return { kind: "none" };

  if (HOME_SECTIONS.has(id)) return { kind: "section", id };
  return { kind: "none" };
}
