import { type AbstractIntlMessages, NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";
import {
  CONTACT_MENU,
  MAIN_NAV,
  type MessageKey,
  SEARCH_QUICK_LINKS,
  SEARCH_TYPES,
} from "@/lib/navigation";

// The browser gets only the messages its client components read (follow-up 20).
// Server components read every message through getTranslations; client components read
// the messages of the nearest NextIntlClientProvider. The site shell's provider (in
// [locale]/layout.tsx) holds the SHELL list; a page wraps each client island in
// <ClientMessages> with that island's list. A nested provider replaces its parent's
// messages, so each list must hold everything the components inside it read.
//
// An entry is a namespace ("NewsPage") or one key or branch ("Common.count.photos").
// Whole namespaces are used where keys are built at run time or the namespace is small.

/** Message keys used as labels in a navigation structure. */
function labelKeys(value: unknown): MessageKey[] {
  if (Array.isArray(value)) return value.flatMap(labelKeys);
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([k, v]) =>
    (k === "label" || k === "description" || k === "heading") && typeof v === "string"
      ? [v as MessageKey]
      : labelKeys(v),
  );
}

/**
 * Read by shared components that client islands render: the "form service unavailable"
 * note (forms/parts.tsx) and <NeedData />.
 */
const ALWAYS = ["Forms", "Common.needData"];

/** The province status pill (ui/Badge.tsx). */
const BADGE = [
  "Common.active",
  "Common.underFormation",
  "GlobalNetwork.inactive",
  "GlobalNetwork.proposed",
];

/** SystemView's own texts (the 500 page in the error boundary and the search page). */
const SYSTEM_VIEW = [
  "LegalPage.contact",
  "LegalPage.home",
  "LegalPage.popular",
  "LegalPage.search",
  "LegalPage.searchLabel",
  "LegalPage.searchPlaceholder",
];

/** Header menus, language switch, enquiry dialog and the error boundary. */
export const SHELL_MESSAGES = [
  ...ALWAYS,
  "Shell",
  "EnquiryDialog",
  "LegalPage.foot500",
  "LegalPage.tryAgain",
  ...SYSTEM_VIEW,
  ...labelKeys(MAIN_NAV),
  ...labelKeys(CONTACT_MENU),
];

const ISLANDS = {
  provinceFinder: [
    "Home.findYourProvince",
    "HomePage.finderContact",
    "HomePage.finderEnquiry",
    "HomePage.finderHelp",
    "HomePage.finderMeta",
    "HomePage.finderPlaceholder",
    "HomePage.finderSubject",
    "HomePage.finderTerritoryText",
    "HomePage.finderTerritoryTitle",
    "HomePage.finderUnknownText",
    "HomePage.finderUnknownTitle",
  ],
  newsletterForm: [
    "Home.iConsentToReceivingThe",
    "Home.newsletterFromTheGlobalSecretariat",
    "Home.phEmail",
    "Home.subscribe",
    // Error messages are HomePage keys chosen at run time.
    "HomePage",
  ],
  // Error messages are ContactPage keys chosen at run time.
  contactForm: ["ContactPage"],
  newsletterPageForm: ["ContactPage"],
  involveForm: ["GetInvolved", "InvolvePage", "Shell"],
  readerTools: ["ByLawsPage"],
  faqSearch: [
    "Common.source",
    "ContactPage.allTopics",
    "ContactPage.faqCount",
    "ContactPage.faqNoMatch",
    "ContactPage.faqNotFound",
    "ContactPage.faqSearchLabel",
    "ContactPage.faqSearchPlaceholder",
    "ContactPage.faqTopics",
  ],
  eventList: [
    "Common.allRegions",
    "Common.allTypes",
    "Common.type",
    "Common.year",
    "Events.allYears",
    "Events.datePrecision",
    "Events.noPastEventsMatchThese",
    "Events.registrationOpen",
    "EventsPage",
    "Precision",
  ],
  milestoneTimeline: [
    "Common.precision",
    "Common.source",
    "History.milestonesAreMeaningfulFirstsMajor",
    "HistoryPage",
    "Home.all",
    "Precision",
  ],
  projectList: [
    "Common.allRegions",
    "Common.allStatuses",
    "Common.source",
    "Common.status",
    "EventsPage.region",
    "ImpactPage",
  ],
  cookieChoices: ["LegalPage"],
  communityFinder: [
    "Common.contactViaOfficialRoute",
    "GlobalNetwork.aNewProvinceNeedsAt",
    "GlobalNetwork.askHowToStart",
    "GlobalNetwork.countryCityOrProvinceE",
    "GlobalNetwork.searchTheWholeSite",
    "GlobalNetwork.startAProvinceWithYour",
    "GlobalNetwork.tellUsWhereYouAre",
    "GlobalNetwork.tellUsYouReInterested",
    "GlobalNetwork.weLlConnectYouWith",
    "GlobalNetwork.whereDoYouLive",
    "Nav.findYourCommunity",
    "NetworkPage.contactSubject",
    "NetworkPage.countryRegionValue",
    "NetworkPage.coveredBy",
    "NetworkPage.findTabs",
    "NetworkPage.kindCountry",
    "NetworkPage.kindPlace",
    "NetworkPage.kindProvince",
    "NetworkPage.noProvinceIn",
    "NetworkPage.suggestions",
    ...BADGE,
  ],
  directoryList: [
    "Common.active",
    "Common.allRegions",
    "Common.allStatuses",
    "Common.contactViaOfficialRoute",
    "Common.specialStatus",
    "Common.underFormation",
    "GlobalNetwork.allCountries",
    "GlobalNetwork.coordinationCouncilsWhereTheyExist",
    "GlobalNetwork.findYourCommunity",
    "GlobalNetwork.inactive",
    "GlobalNetwork.noProvinceMatches",
    "GlobalNetwork.noProvincesListedYetIn",
    "GlobalNetwork.proposed",
    "GlobalNetwork.searchProvinceCountryOrCity",
    "GlobalNetwork.searchTheDirectory",
    "GlobalNetwork.territoryByLawsArtX",
    "GlobalNetwork.tryAnotherSpellingOrClear",
    "GovernancePage.keralaCouncil",
    "NetworkPage.contactSubject",
    "NetworkPage.country",
    "NetworkPage.filtersLabel",
    "NetworkPage.provinceCount",
    "NetworkPage.provincialUnits",
    "NetworkPage.region",
    "NetworkPage.regionalCouncil",
    "NetworkPage.resultCount",
    "NetworkPage.status",
    ...BADGE,
  ],
  provincePicker: [
    "GlobalNetwork.searchProvinceCountryOrCity",
    "GovernancePage.keralaCouncil",
    "NetworkPage.allProvinces",
    "NetworkPage.allProvincesPanel",
    "NetworkPage.noPickerMatch",
    "NetworkPage.openRegionPage",
    "NetworkPage.otherRegionProvinces",
    "NetworkPage.pickerAll",
    "NetworkPage.pickerHelp",
    "NetworkPage.pickerLabel",
    "NetworkPage.provinceCount",
    "NetworkPage.searchProvinces",
    "NetworkPage.searchResults",
    "NetworkPage.specialStatusCount",
    "NetworkPage.viewing",
  ],
  newsList: [
    "Common.allRegions",
    "Common.allTypes",
    "Common.countOfItems",
    "Common.source",
    "News.noNewsMatchesTheseFilters",
    "News.wmcAnnouncement",
    "NewsPage",
  ],
  pressCoverage: ["NewsPage"],
  resources: ["ResourcesPage"],
  photoGallery: ["Common.count.photos", "ResourcesPage"],
  siteSearch: [
    "SearchPage",
    "LegalPage.noResults",
    ...SYSTEM_VIEW,
    ...labelKeys(SEARCH_TYPES),
    ...labelKeys(SEARCH_QUICK_LINKS),
  ],
} satisfies Record<string, string[]>;

export type Island = keyof typeof ISLANDS;

/** The messages at the given paths, in the shape the provider expects. */
export function pickMessages(all: AbstractIntlMessages, paths: string[]): AbstractIntlMessages {
  const out: AbstractIntlMessages = {};
  // Deepest paths first: a namespace copied later replaces its own keys, so the loop
  // never writes into an object taken from `all`.
  const ordered = [...new Set(paths)].sort((a, b) => b.split(".").length - a.split(".").length);
  for (const path of ordered) {
    const parts = path.split(".");
    let from: unknown = all;
    for (const p of parts) from = (from as Record<string, unknown> | undefined)?.[p];
    if (from === undefined) throw new Error(`client-messages: no message at "${path}"`);
    let to = out as Record<string, unknown>;
    for (const p of parts.slice(0, -1)) to = (to[p] ??= {}) as Record<string, unknown>;
    to[parts.at(-1)!] = from;
  }
  return out;
}

/** Provider for the site shell: only the shell's client messages. */
export async function ShellMessages({ children }: { children: ReactNode }) {
  const all = await getMessages();
  return (
    <NextIntlClientProvider messages={pickMessages(all, SHELL_MESSAGES)}>
      {children}
    </NextIntlClientProvider>
  );
}

/** Gives the client islands inside it the messages they read, and no others. */
export async function ClientMessages({
  islands,
  children,
}: {
  islands: Island[];
  children: ReactNode;
}) {
  const all = await getMessages();
  const paths = [...ALWAYS, ...islands.flatMap((i) => ISLANDS[i])];
  return (
    <NextIntlClientProvider messages={pickMessages(all, paths)}>{children}</NextIntlClientProvider>
  );
}
