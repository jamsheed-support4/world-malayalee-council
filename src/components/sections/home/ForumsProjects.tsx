import { getLocale, getTranslations } from "next-intl/server";
import { Container, Img, LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { ForumHead } from "@/lib/data";
import type { Forum, ImageInfo, LocalizedText, Project } from "@/lib/schemas/index.ts";
import { PersonName } from "../shared/Text";
import { Decor } from "./Decor";

/**
 * Home wording for each forum row (message keys in `Home`). `head` is the 2024–26 line, shown only
 * when the data has no current-term head for the forum (WMC, 3 December 2026); null: <NeedData />.
 */
const FORUM_ROWS: Record<string, { purpose: string; head: string | null }> = {
  "health-medical": { purpose: "activeSinceJuly2022About", head: "n202426DrJimmyLonappan2" },
  education: { purpose: "learningSuppliesForOrphansIn2", head: "n202426DrShemilyP2" },
  "art-culture": { purpose: "pratheekshaGlobalCelebrationsOnZoom", head: "n202426SoorajLalT2" },
  nrk: { purpose: "aSpecialisedForumServingNon", head: "n202426EAHakkim2" },
  legal: { purpose: "voluntaryFreeLegalSupportTo", head: "n202426AdvAJ" },
  business: { purpose: "wmcChamberOfCommerceAnd2", head: "presidentTNKrishnakumarDubai" },
  tourism: { purpose: "internationalTourismForumAHealth", head: null },
};

/** Featured core forums: title, text and office-bearer line (message keys in `Home`). */
const FEATURED: Record<string, { title?: string; text: string; people: string }> = {
  women: { title: "womenSForum", text: "visionSocialBettermentThroughWomen", people: "n0" },
  youth: { text: "revivedIn2022ThroughSharjah", people: "n1" },
};

/** Home description for each listed project (message keys in `Home`). */
const PROJECT_TEXT: Record<string, string> = {
  karunya: "sixCompleteHousesForHomeless",
  wayanad: "fundAssurancePresentedToThe",
  poonthura: "about100WomenAYear",
  scholarships: "n25LakhInStudentScholarships",
  heart: "freeHeartSurgeriesForChildren",
};

const H2 =
  "m-0 mb-3 font-display text-[clamp(30px,4.4vw,48px)] leading-[1.04] font-semibold text-utility";
const INTRO =
  "m-0 mb-10 max-w-[60ch] font-serif text-lg leading-[1.6] text-body max-tablet:mb-[22px]";

/** "2026–28: Johnson Baby · Umm Al Quwain, Middle East": the forum's current-term head. */
function HeadLine({ head }: { head: ForumHead }) {
  return (
    <>
      {head.term}: {head.name ? <PersonName>{head.name}</PersonName> : <NeedData />}
      {head.place ? (
        <>
          {" · "}
          <LocalText text={head.place} />
        </>
      ) : null}
    </>
  );
}

/**
 * Women's and Youth Forums as cards, then the specialised forums as a two-column list. `heads`:
 * each forum's current-term head by slug, null when the data has none.
 */
export async function ForumsSection({
  forums,
  heads,
}: {
  forums: Forum[];
  heads: Record<string, ForumHead | null>;
}) {
  const t = await getTranslations("Home");
  const featured = forums.filter((f) => FEATURED[f.slug]);
  const rows = forums.filter((f) => !FEATURED[f.slug]);

  return (
    <section
      id="forums"
      aria-labelledby="forums-title"
      className="relative overflow-hidden bg-mint py-28 text-ink-deep max-tablet:py-16"
    >
      <Decor
        words={[
          {
            text: "കൂട്ടായ്മ",
            className: "-right-[2%] bottom-[2%] text-[175px] text-leaf opacity-5",
          },
        ]}
        art={[
          {
            kind: "mandala",
            className: "top-[4%] -left-[4%] size-[240px] text-watermark opacity-[0.07]",
          },
        ]}
      />
      <Container size="section" className="relative">
        <h2 id="forums-title" className={H2}>
          {t("forumsTitle")}
        </h2>
        <p className={INTRO}>{t("womenSForumAndYouth")}</p>
        <div className="mb-8 grid grid-cols-1 gap-4 tablet:grid-cols-2 tablet:gap-6">
          {featured.map((f) => {
            const text = FEATURED[f.slug];
            if (!text) return null;
            return (
              <article key={f.slug} className="border border-sage-line bg-white p-7 max-tablet:p-5">
                <h3 className="m-0 mb-2.5 font-display text-[32px] leading-[1.04] font-semibold text-utility">
                  {text.title ? t(text.title) : <LocalText text={f.name} />}
                </h3>
                <p className="m-0 mb-3.5 max-w-[46ch] font-serif text-[17px] leading-[1.6] text-body">
                  {t(text.text)}
                </p>
                <p className="m-0 text-sm leading-snug font-medium text-utility">
                  {t(text.people)}
                </p>
                <Link
                  href={`/forums/${f.slug}`}
                  className="tap mt-3.5 inline-block text-sm leading-none font-semibold text-link"
                >
                  {t("open")} <span aria-hidden="true">→</span>
                </Link>
              </article>
            );
          })}
        </div>
        <ul className="m-0 grid list-none grid-cols-1 p-0 tablet:grid-cols-2 tablet:gap-x-12">
          {rows.map((f) => {
            const row = FORUM_ROWS[f.slug];
            const head = heads[f.slug];
            return (
              <li
                key={f.slug}
                className="flex items-baseline gap-5 border-t border-sage-line py-[18px]"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="m-0 mb-1 font-display text-[21px] leading-[1.1] font-semibold text-utility">
                    <LocalText text={f.name} />
                  </h3>
                  {row ? (
                    <p className="m-0 font-serif text-[14.5px] leading-[1.55] text-body">
                      {t(row.purpose)}
                    </p>
                  ) : null}
                  <p className="mt-1.5 mb-0 text-[13px] leading-snug font-medium text-muted">
                    {head ? <HeadLine head={head} /> : row?.head ? t(row.head) : <NeedData />}
                  </p>
                </div>
                <Link
                  href={`/forums/${f.slug}`}
                  className="tap flex-none text-[13px] leading-none font-semibold text-link"
                >
                  {t("open")}
                  <span className="sr-only">
                    : <LocalText text={f.name} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-[30px] flex justify-center">
          <Link
            href="/forums"
            className="inline-flex items-center gap-2.5 rounded-[5px] bg-action px-[26px] py-[15px] text-[15px] leading-none font-semibold text-white no-underline hover:bg-forest"
          >
            {t("fAll")}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Container>
    </section>
  );
}

/** "Middle East Region · Ongoing": the project's region and status, as the reference notes them. */
function projectNote(p: Project, locale: string): string {
  const region = (r: LocalizedText) =>
    r.en === "Global"
      ? locale === "ml"
        ? (r.ml ?? r.en)
        : r.en
      : locale === "ml" && r.ml
        ? `${r.ml} മേഖല`
        : `${r.en} Region`;
  const status = locale === "ml" ? (p.status.ml ?? p.status.en) : p.status.en;
  return `${region(p.region)} · ${status}`;
}

/** Flagship project (Mangalyam mass wedding) beside five other projects. */
export async function ProjectsSection({
  flagship,
  flagshipImage,
  flagshipAlt,
  projects,
}: {
  flagship: Project;
  flagshipImage: ImageInfo;
  flagshipAlt: LocalizedText;
  projects: Project[];
}) {
  const [t, locale] = await Promise.all([getTranslations("Home"), getLocale()]);
  const outline =
    "rounded-md border-[1.5px] border-utility px-6 py-[15px] text-[15px] leading-none font-semibold text-utility no-underline hover:bg-mint";

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="relative overflow-hidden bg-white py-28 max-tablet:py-16"
    >
      <Decor
        words={[
          {
            text: "പ്രവർത്തനം",
            className: "bottom-[1%] -left-[2%] text-[165px] text-watermark opacity-5",
          },
        ]}
        art={[{ kind: "palm", className: "top-[4%] right-0 h-48 w-40 text-leaf opacity-[0.08]" }]}
      />
      <Container size="section" className="relative">
        <h2 id="projects-title" className={H2}>
          {t("projectsTitle")}
        </h2>
        <p className={INTRO}>{t("projectsSub")}</p>
        <div className="grid grid-cols-1 items-start gap-10 wide:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] wide:gap-12">
          <article>
            <figure className="m-0 mb-5">
              <Img
                image={flagshipImage}
                alt={locale === "ml" ? (flagshipAlt.ml ?? flagshipAlt.en) : flagshipAlt.en}
                altLang={locale === "ml" && !flagshipAlt.ml ? "en" : undefined}
                sizes="(min-width: 1041px) 640px, 92vw"
                className="block aspect-video h-auto w-full border border-sage-line object-cover"
              />
              <figcaption className="mt-2 text-[12.5px] leading-normal text-muted">
                {t("mangalyamMassWeddingGandhiBhavan")}
              </figcaption>
            </figure>
            <p className="m-0 mb-2.5 text-[12.5px] leading-none font-semibold tracking-[0.05em] text-pink">
              {t("flagshipProject")}
            </p>
            <h3 className="m-0 mb-3.5 font-display text-[clamp(28px,3.2vw,36px)] leading-[1.05] font-semibold text-utility">
              {flagship.slug ? (
                <Link
                  href={`/impact/${flagship.slug}`}
                  className="tap text-utility hover:text-pink"
                >
                  {t("mangalyamMassWeddingFor25")}
                </Link>
              ) : (
                t("mangalyamMassWeddingFor25")
              )}
            </h3>
            <p className="m-0 mb-5 max-w-[58ch] font-serif text-lg leading-[1.62] text-body">
              {t("toMarkWmcS30th")}
            </p>
            <dl className="m-0 mb-6 flex flex-wrap gap-10 border-y border-line py-[18px]">
              <div className="flex flex-col-reverse">
                <dt className="mt-1.5 text-[12.5px] leading-none font-medium text-muted">
                  {t("couplesMarried")}
                </dt>
                <dd className="m-0 font-display text-[30px] leading-none font-semibold text-utility">
                  {t("n25")}
                </dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="mt-1.5 text-[12.5px] leading-none font-medium text-muted">
                  {t("gandhiBhavanPhiladelphiaProvince")}
                </dt>
                <dd className="m-0 font-display text-[30px] leading-none font-semibold text-utility">
                  {t("k136b")}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-3.5">
              <Link
                href="/get-involved/support-a-project"
                className="rounded-md bg-pink px-6 py-4 text-[15px] leading-none font-semibold text-white no-underline hover:bg-pink-hover"
              >
                {t("supportAProject")}
              </Link>
              <Link href="/impact" className={outline}>
                {t("seeAllProjects")}
              </Link>
            </div>
          </article>
          <div>
            {projects.map((p) => {
              const text = PROJECT_TEXT[p.id];
              return (
                <article key={p.id} className="border-t border-line py-5">
                  <h3 className="m-0 mb-1.5 font-display text-[23px] leading-[1.08] font-semibold text-utility">
                    {p.slug ? (
                      <Link href={`/impact/${p.slug}`} className="tap text-utility hover:text-pink">
                        <LocalText text={p.name} />
                      </Link>
                    ) : (
                      <LocalText text={p.name} />
                    )}
                  </h3>
                  <p className="m-0 mb-1.5 font-serif text-[15px] leading-[1.55] text-body">
                    {text ? t(text) : <LocalText text={p.summary} />}
                  </p>
                  <p className="m-0 text-[12.5px] leading-snug font-medium text-gold-deep">
                    {projectNote(p, locale)}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
