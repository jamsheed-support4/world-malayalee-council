// Site menus, from the header, utility bar and footer of WMC Landing Page.dc.html.
// Labels are message keys ("Namespace.key"); hrefs are the canonical English paths from
// docs/route-map.md (the locale-aware Link adds /ml). Staff links, Member login and
// Track my enquiry are left out in Phase 1.

/** A full message key, for example "Nav.ourStory". */
export type MessageKey = `${string}.${string}`;

export type NavLink = {
  href: string;
  label: MessageKey;
  /** Second line under the label in the desktop mega-menu. */
  description?: MessageKey;
  /** Message arguments, filled in when the menu is rendered (e.g. the project count). */
  descriptionArg?: "projectCount";
};

export type NavColumn = { heading: MessageKey; links: NavLink[] };

export type NavMenu = {
  label: MessageKey;
  /** Where the panel opens from on desktop (the right-hand menus open leftwards). */
  align: "left" | "right";
  /** Panel width in the reference: 520px for two columns, 700px for three. */
  columns: NavColumn[];
};

export type MainNavItem = ({ kind: "link" } & NavLink) | ({ kind: "menu" } & NavMenu);

export const MAIN_NAV: MainNavItem[] = [
  { kind: "link", href: "/", label: "Home.navHome" },
  {
    kind: "menu",
    label: "Home.mAbout",
    align: "left",
    columns: [
      {
        heading: "Home.navAbout",
        links: [
          {
            href: "/about/our-story",
            label: "Nav.ourStory",
            description: "Nav.founded1995NewJersey",
          },
          { href: "/about/objectives-and-values", label: "Nav.objectivesAndValues" },
          { href: "/about/founders", label: "Nav.foundersAndPioneers" },
          { href: "/about/who-we-are", label: "Nav.organisationalIdentity" },
        ],
      },
      {
        heading: "Nav.historyAndArchive",
        links: [
          { href: "/history", label: "Nav.milestonesSince1995" },
          { href: "/history/conferences", label: "Nav.globalConferences" },
          { href: "/history/anniversary-archives", label: "Nav.anniversaryArchives" },
        ],
      },
    ],
  },
  {
    kind: "menu",
    label: "Home.mGov",
    align: "left",
    columns: [
      {
        heading: "Shell.leadership",
        links: [
          { href: "/governance/leadership", label: "Nav.currentLeadership202628" },
          { href: "/governance/past-leadership", label: "Nav.pastLeadership" },
          { href: "/governance/dallas-2026-committee", label: "Nav.dallas2026Committee" },
          { href: "/governance/election-commission", label: "Nav.electionCommissionNec" },
          { href: "/governance/advisory-board", label: "Shell.advisoryBoard" },
        ],
      },
      {
        heading: "Nav.structure",
        links: [
          { href: "/governance/structure", label: "Home.ddChart" },
          { href: "/governance/elections", label: "Nav.howLeadersAreChosen" },
          { href: "/governance/by-laws-versions", label: "Home.navBylaws" },
        ],
      },
    ],
  },
  {
    kind: "menu",
    label: "Home.mNetwork",
    align: "left",
    columns: [
      {
        heading: "Nav.regionsAndProvinces",
        links: [
          {
            href: "/global-network",
            label: "Nav.directory",
            description: "Nav.allRegionsAndProvinces",
          },
          { href: "/global-network/america", label: "Shell.regions" },
          { href: "/global-network/provinces", label: "Shell.provinces" },
          { href: "/#regions", label: "Nav.worldMap" },
          { href: "/find", label: "Nav.findYourCommunity" },
        ],
      },
      {
        heading: "Home.navForums",
        links: [
          {
            href: "/forums",
            label: "Nav.allForums",
            description: "Nav.womenSYouthAndInternational",
          },
        ],
      },
    ],
  },
  {
    kind: "menu",
    label: "Home.mWork",
    align: "right",
    columns: [
      {
        heading: "Home.impactKicker",
        links: [
          {
            href: "/impact",
            label: "Home.navProjects",
            description: "Shell.projectsSummary",
            descriptionArg: "projectCount",
          },
          { href: "/impact/karunya-bhavanam", label: "Nav.karunyaBhavanam" },
        ],
      },
      {
        heading: "Home.navEvents",
        links: [
          { href: "/events", label: "Home.upcoming" },
          { href: "/events/past", label: "Nav.pastEvents" },
        ],
      },
      {
        heading: "Home.involveTitle",
        links: [
          { href: "/get-involved/membership", label: "Nav.registerMembershipInterest" },
          { href: "/get-involved/start-a-province", label: "Nav.startAProvince" },
          { href: "/get-involved/ambassador", label: "Nav.becomeAnAmbassador" },
          { href: "/get-involved/volunteer", label: "Nav.volunteer" },
          { href: "/get-involved/partner", label: "Nav.partnerWithWmc" },
          { href: "/get-involved/support-a-project", label: "Home.supportAProject" },
        ],
      },
    ],
  },
  {
    kind: "menu",
    label: "Home.mMedia",
    align: "right",
    columns: [
      {
        heading: "Nav.news",
        links: [
          { href: "/news", label: "Nav.wmcNews" },
          { href: "/news/press-coverage", label: "Nav.pressCoverage" },
        ],
      },
      {
        heading: "Nav.resources",
        links: [
          { href: "/resources/photos", label: "Nav.photoGallery" },
          { href: "/resources/videos", label: "Nav.videoLibrary" },
          { href: "/resources/publications", label: "Nav.publicationsAndReports" },
          { href: "/resources/articles", label: "Nav.articlesAndPerspectives" },
        ],
      },
    ],
  },
];

/** Utility bar "Contact" dropdown. */
export const CONTACT_MENU: { label: MessageKey; href: string; links: NavLink[] } = {
  label: "Home.navContactOnly",
  href: "/contact",
  links: [
    { href: "/contact", label: "Home.helpTitle" },
    { href: "/faq", label: "Home.navFaq" },
    { href: "/newsletter", label: "Shell.newsletter" },
    { href: "/newsletter/unsubscribe", label: "Shell.unsubscribe" },
  ],
};

export const FAQ_LINK: NavLink = { href: "/faq", label: "Home.navFaq" };
export const JOIN_LINK: NavLink = { href: "/get-involved/membership", label: "Home.joinWmc" };
export const SEARCH_LINK: NavLink = { href: "/search", label: "Home.search" };

/**
 * Footer "Regions" column, in the reference's order. Labels come from the region data unless
 * the footer shows its own wording. Far East and Africa link to the directory, as in the reference.
 */
export const FOOTER_REGIONS: Array<{ slug: string; href: string; label?: MessageKey }> = [
  { slug: "america", href: "/global-network/america" },
  { slug: "europe", href: "/global-network/europe" },
  { slug: "middle-east", href: "/global-network/middle-east" },
  { slug: "far-east-australia", href: "/global-network", label: "Shell.farEastAndAustralia" },
  { slug: "india", href: "/global-network/india", label: "Home.indiaInclKeralaCouncil" },
  { slug: "africa", href: "/global-network" },
];

export const FOOTER_COUNCIL: NavLink[] = [
  { href: "/about/our-story", label: "Home.navAbout" },
  { href: "/governance/leadership", label: "Home.ft5" },
  { href: "/governance/structure", label: "Home.ft6" },
  { href: "/governance/by-laws-versions", label: "Home.ft7" },
  { href: "/news/press-coverage", label: "Home.ft8" },
];

export const FOOTER_POLICIES: NavLink[] = [
  { href: "/privacy", label: "Home.ft15" },
  { href: "/terms", label: "Home.ft16" },
  { href: "/accessibility", label: "Home.ft17" },
  { href: "/cookies", label: "Home.ft18" },
];

/**
 * Filter tabs on the search page: the `type` filter scripts/build-search.ts gives each page
 * from its path, with its label. Keep the keys in step with that script.
 */
export const SEARCH_TYPES: Array<{ key: string; label: MessageKey }> = [
  { key: "pages", label: "SearchPage.pages" },
  { key: "network", label: "Home.navNetwork" },
  { key: "forums", label: "Home.navForums" },
  { key: "projects", label: "Home.navProjects" },
  { key: "news", label: "Home.navNews" },
  { key: "events", label: "Home.navEvents" },
  { key: "history", label: "Home.navHistory" },
  { key: "resources", label: "Nav.resources" },
];

/**
 * Suggestions before anything is typed: the first eight of the reference search dialog's
 * list (`SEARCH_INDEX` in WMC Landing Page.dc.html, staff tools left out), as real paths.
 */
export const SEARCH_QUICK_LINKS: NavLink[] = [
  { href: "/about/our-story", label: "SearchPage.quickAbout" },
  { href: "/governance/leadership", label: "SearchPage.quickGovernance" },
  { href: "/governance/by-laws", label: "SearchPage.quickByLaws" },
  { href: "/global-network", label: "SearchPage.quickNetwork" },
  { href: "/find", label: "SearchPage.quickFinder" },
  { href: "/forums", label: "SearchPage.quickForums" },
  { href: "/impact", label: "SearchPage.quickProjects" },
  { href: "/news", label: "SearchPage.quickNews" },
];
