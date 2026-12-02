import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { LocalText, NeedData, Portrait } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { ForumMembers, RoleList } from "@/lib/data";
import type { Forum, ImageInfo, LocalizedText, Term } from "@/lib/schemas/index.ts";
import { ItemSection, RoleRows } from "../network/parts";
import { PillTabs } from "../network/PillTabs";
import { LEADER_CARD } from "../shared/leader-card-style";
import { PersonCardSummary } from "../shared/PersonCardSummary";
import { ProfileDialog } from "../shared/ProfileDialog";
import { PersonName } from "../shared/Text";

export type ForumPageProps = {
  forum: Forum;
  /** The forum's own leadership, by term. */
  leadership: RoleList[];
  /** Leadership of each regional wing, by the wing's body id, latest term first. */
  wings: Record<string, RoleList[]>;
  /** Leadership terms, to label a wing's lists when it has more than one term. */
  terms: Term[];
  /** Province names for the provincial forum cards. */
  provinces: Record<string, { name: LocalizedText; href: string }>;
  president: { name: string | null; image: ImageInfo | null };
  /** The forum's Members section, or null when it has none. */
  members: ForumMembers | null;
  helpdesk: string;
};

const H2 = "m-0 mb-2.5 font-display text-[26px] leading-[1.15] font-semibold text-forest";
const SECTION_H2 = "m-0 mb-2.5 font-display text-2xl leading-[1.15] font-semibold text-forest";
const PROSE = "m-0 mb-3 font-serif text-[15.5px] leading-[1.65] text-body";
/** The page's two columns: the main text and the sidebar (one column up to 900px). */
const COLUMNS =
  "grid grid-cols-[minmax(0,1.6fr)_minmax(min(280px,100%),1fr)] items-start gap-7 max-[900px]:grid-cols-1";
const TERM_PILL =
  "inline-block rounded-full border border-band-rule bg-note-bg px-[9px] py-[5px] text-[11px] leading-none font-bold text-forest";

/**
 * Member cards across the page width, centred rows of equal-width cards (a short last row sits
 * in the middle): two per row up to 640px, three up to 1099px, then five. Cards in a row share
 * the row's height (flex stretch).
 */
const MEMBER_ROW =
  "m-0 flex list-none flex-wrap justify-center gap-x-3 gap-y-4 p-0 min-[641px]:gap-x-5 min-[641px]:gap-y-6";
const MEMBER_CELL =
  "flex min-w-0 w-[calc((100%-12px)/2)] min-[641px]:w-[calc((100%-40px)/3)] min-[1100px]:w-[calc((100%-80px)/5)]";
const PROFILE_BUTTON =
  "mt-auto -ml-1 inline-flex min-h-7 cursor-pointer items-center gap-1 self-start border-0 bg-transparent px-1 py-1 font-[inherit] text-[12.5px] leading-none font-semibold text-action hover:text-forest";

/** The Members section: cards with photo, post, name and title; "Profile" opens a dialog. */
function MembersSection({ members }: { members: ForumMembers }) {
  const t = useTranslations("ForumsPage");
  return (
    <section aria-labelledby="forum-members" className="mt-9 mb-9">
      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h2 id="forum-members" className={`${SECTION_H2} mb-0`}>
          {t("members")}
        </h2>
        <span className={TERM_PILL}>
          <LocalText text={members.title} />
        </span>
      </div>
      <ul className={MEMBER_ROW}>
        {members.members.map((m) => {
          const position = (
            <span className="block text-[10.5px] leading-[1.35] font-bold tracking-[0.1em] text-gold-text uppercase min-[641px]:text-[11px]">
              <LocalText text={m.position} />
            </span>
          );
          const title = m.title ? <LocalText text={m.title} /> : <NeedData />;
          return (
            <li key={m.roleId} className={MEMBER_CELL}>
              <article className={`${LEADER_CARD} w-full border-t-4 border-t-kasavu`}>
                <PersonCardSummary
                  variant="member"
                  image={m.image}
                  name={m.name}
                  sizes="(min-width: 1100px) 230px, (min-width: 641px) 31vw, 47vw"
                  before={position}
                  after={
                    <>
                      <span className="mb-3 block text-[12.5px] leading-[1.45] font-medium text-muted min-[641px]:text-[13px]">
                        {title}
                      </span>
                      <ProfileDialog
                        triggerClassName={PROFILE_BUTTON}
                        trigger={
                          <>
                            {t("profile")}
                            {m.name ? (
                              <span className="sr-only">
                                : <PersonName>{m.name}</PersonName>
                              </span>
                            ) : null}
                            <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3">
                              <path
                                d="M4.5 2.5 8 6l-3.5 3.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                              />
                            </svg>
                          </>
                        }
                        title={m.name ? <PersonName>{m.name}</PersonName> : <NeedData />}
                        photo={
                          <span className="relative grid aspect-[4/5] w-full place-items-center overflow-hidden border-2 border-kasavu bg-portrait-bg [&>picture]:absolute [&>picture]:inset-0">
                            <Portrait
                              image={m.image}
                              name={m.name}
                              alt=""
                              sizes="88px"
                              initialsClass="text-[26px] leading-none text-gold-pale"
                            />
                          </span>
                        }
                        details={
                          <>
                            <span className="mt-2 block">{position}</span>
                            <span className="mt-1 block text-[13.5px] leading-[1.45] font-medium text-muted">
                              {title}
                            </span>
                          </>
                        }
                        profile={
                          <p className="m-0">
                            {m.profile ? <LocalText text={m.profile} /> : <NeedData />}
                          </p>
                        }
                        closeLabel={t("closeProfile")}
                      />
                    </>
                  }
                />
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ForumPage({
  forum,
  leadership,
  wings,
  terms,
  provinces,
  president,
  members,
  helpdesk,
}: ForumPageProps) {
  const t = useTranslations("ForumsPage");
  const tf = useTranslations("Forums");
  const tc = useTranslations("Common");

  const global = (
    <>
      <h2 className={H2}>{t("aboutTheForum")}</h2>
      <p className={PROSE}>
        <LocalText text={forum.about} />
      </p>
      <ol className="m-0 mb-1.5 list-decimal pl-5 font-serif text-[15px] leading-[1.7] text-body">
        {forum.objectives.map((o) => (
          <li key={o.en}>
            <LocalText text={o} />
          </li>
        ))}
      </ol>
      {forum.motto ? (
        <p className="m-0 mt-3 border-l-3 border-kasavu bg-white px-4 py-3 font-serif text-base leading-[1.55] text-forest italic">
          <LocalText text={forum.motto} />
        </p>
      ) : null}
      <p className="m-0 mt-1.5 mb-[26px] text-xs leading-[1.45] font-medium text-gold-muted">
        {t("sourceBrief")}
      </p>
    </>
  );

  const short = forum.short.en;
  const regional = (
    <>
      <h2 className={H2}>{t("regionalTitle", { short })}</h2>
      {(forum.regional ?? []).map((wing) => {
        const lists = wing.bodyId ? (wings[wing.bodyId] ?? []) : [];
        const empty = !lists.length && !wing.text && !wing.items.length;
        return (
          <article
            key={wing.name.en}
            className="mb-3.5 border border-t-3 border-gold-border border-t-kasavu bg-white px-5 py-[18px]"
          >
            <h3 className="m-0 mb-2 font-display text-[22px] leading-[1.2] font-semibold text-forest">
              <LocalText text={wing.name} />
            </h3>
            {lists.map((list) => {
              const term = terms.find((x) => x.id === list.termId);
              // With more than one term, each list is labelled, as the leadership box does.
              const label =
                lists.length > 1 && term
                  ? t(term.current ? "wingCurrentTerm" : "wingPreviousTerm", { term: term.label })
                  : null;
              return (
                <div key={list.id} className="mb-3">
                  {label ? (
                    <p className="m-0 mt-2 mb-0.5">
                      <span className="inline-block rounded-full border border-band-rule bg-note-bg px-[9px] py-[5px] text-[11px] leading-none font-bold text-forest">
                        {label}
                      </span>
                    </p>
                  ) : null}
                  <RoleRows list={list} layout="stacked" />
                </div>
              );
            })}
            {wing.text ? (
              <p className={PROSE}>
                <LocalText text={wing.text} />
              </p>
            ) : null}
            {wing.items.length ? (
              <>
                {wing.itemsTitle ? (
                  <p className="m-0 mt-1 mb-0.5 text-xs leading-[1.3] font-semibold tracking-[0.06em] text-gold-muted uppercase">
                    <LocalText text={wing.itemsTitle} />
                  </p>
                ) : null}
                <ul className="m-0 list-none p-0">
                  {wing.items.map((it) => (
                    <li
                      key={it.text.en}
                      className="flex flex-wrap justify-between gap-3 border-t border-rule-soft py-[9px] text-[14.5px] leading-[1.45] text-ink"
                    >
                      <span className="min-w-0 flex-[1_1_280px]">
                        <LocalText text={it.text} />
                      </span>
                      {it.meta ? (
                        <span className="text-xs leading-[1.4] font-medium text-gold-muted">
                          <LocalText text={it.meta} />
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            {empty ? (
              <p className="m-0 text-sm leading-normal">
                <NeedData />
              </p>
            ) : null}
          </article>
        );
      })}
    </>
  );

  const provincial = (
    <>
      <h2 className={H2}>{t("provincialTitle", { short })}</h2>
      <p className={PROSE}>
        {t.rich("provincialIntro", {
          short,
          link: (chunks: ReactNode) => <Link href="/global-network">{chunks}</Link>,
        })}
      </p>
      {(forum.provincial ?? []).map((p) => {
        const province = provinces[p.provinceSlug];
        return (
          <article
            key={p.provinceSlug}
            className="mb-3 border border-gold-border bg-white px-5 py-4"
          >
            <h3 className="m-0 mb-1.5 font-display text-xl leading-[1.2] font-semibold text-forest">
              {province ? (
                <Link href={province.href} className="text-forest hover:text-action">
                  <LocalText text={province.name} />
                </Link>
              ) : (
                p.provinceSlug
              )}
            </h3>
            <p className="m-0 font-serif text-[15px] leading-[1.6] text-body">
              <LocalText text={p.text} />
            </p>
          </article>
        );
      })}
    </>
  );

  const sections = (
    <>
      <ItemSection
        title={
          !forum.activities.length ? (
            t("activities")
          ) : forum.activitiesTitle ? (
            <LocalText text={forum.activitiesTitle} />
          ) : (
            t("activities2024")
          )
        }
        items={forum.activities}
        empty={t("noActivities")}
        className={SECTION_H2}
        dashed
      />
      {forum.services.length ? (
        <ItemSection
          title={t("services")}
          items={forum.services}
          empty={null}
          className={SECTION_H2}
        />
      ) : null}
      {forum.plans.length ? (
        <ItemSection
          title={t("plans")}
          items={forum.plans.map((text) => ({ text }))}
          empty={null}
          className={SECTION_H2}
        />
      ) : null}
      <ItemSection
        title={t("events")}
        items={[]}
        empty={tf("noUpcomingForumEvents")}
        className={SECTION_H2}
        dashed
      />
      <ItemSection
        title={t("media")}
        items={[]}
        empty={tf("noPhotoAlbumsOrVideos")}
        className={SECTION_H2}
        dashed
      />
    </>
  );

  // The page: About with the compact Leadership box beside it; the Members section across the
  // page width (when the forum has one); Activities and the other sections in the main column's
  // width (without members they follow About in the main column); then the Contact band and the
  // membership note across the page width. Up to 900px: About, Leadership, Members, sections,
  // Contact.
  const contact = (
    <div className="mt-2">
      <section
        aria-labelledby="forum-contact"
        className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3.5 bg-forest px-6 py-5 text-pale-gold max-tablet:px-[18px]"
      >
        <div className="min-w-0 flex-[1_1_320px]">
          <h2
            id="forum-contact"
            className="m-0 mb-1.5 font-display text-xl leading-[1.15] font-semibold text-white"
          >
            {tf("contactTheForum")}
          </h2>
          <p className="m-0 text-[13.5px] leading-normal text-sage">
            {tf("messagesGoToTheForum")}
          </p>
        </div>
        <a
          href={`mailto:${helpdesk}?subject=${encodeURIComponent(forum.name.en)}`}
          className="inline-block flex-none rounded-[5px] bg-kasavu px-3.5 py-[11px] text-[13.5px] max-nav:py-[15.5px] leading-none font-bold text-forest no-underline hover:bg-gold-light hover:text-forest"
        >
          {tc("contactViaOfficialRoute")}
        </a>
      </section>
      <p className="m-0 mt-3 text-[12.5px] leading-normal font-medium text-desc">
        {tf("forumMembershipIsOpenTo")}{" "}
        <Link href="/governance/by-laws#art-xi">{tf("byLawsArtXiIi")}</Link>
        {tf("artIvV")}
      </p>
    </div>
  );

  // Source order is About, Leadership, sections, so phones show Leadership right after About.
  // From 901px without members, a grid puts the sidebar beside both About and the sections; the
  // second row is 1fr, so a tall sidebar adds no space between About and Activities.
  const top = (
    <div className={members ? COLUMNS : `${COLUMNS} min-[901px]:grid-rows-[auto_1fr] min-[901px]:gap-y-0`}>
      <div className="min-w-0 min-[901px]:col-start-1 min-[901px]:row-start-1">
        {forum.core ? (
          <PillTabs
            label={t("levels")}
            variant="track"
            tabs={[
              { id: "global", label: t("global"), content: global },
              { id: "regional", label: tc("regional"), content: regional },
              { id: "provincial", label: tc("provincial"), content: provincial },
            ]}
          />
        ) : (
          global
        )}
      </div>
      <aside
        className={
          members
            ? undefined
            : "min-[901px]:col-start-2 min-[901px]:row-span-2 min-[901px]:row-start-1"
        }
      >
        {/* Compact: the president's photo on the left, the lists and source on the right. */}
        <section className="border border-t-4 border-gold-border border-t-kasavu bg-white px-[18px] pt-4 pb-3.5">
          <h2 className={`${SECTION_H2} mb-2`}>
            {forum.core ? tf("globalLeadership") : t("leadership")}
          </h2>
          <div
            className={
              president.image ? "grid grid-cols-[80px_minmax(0,1fr)] items-start gap-4" : undefined
            }
          >
            {president.image ? (
              <span className="relative mt-1 block aspect-[4/5] w-20 overflow-hidden border-2 border-kasavu bg-mint [&>picture]:absolute [&>picture]:inset-0">
                <Portrait
                  image={president.image}
                  name={president.name}
                  alt={president.name ?? ""}
                  sizes="80px"
                  initialsClass=""
                />
              </span>
            ) : null}
            <div className="min-w-0">
              {leadership.map((list, i) => (
                <div key={list.id} className={i ? "mt-2" : undefined}>
                  <p className="m-0 mb-0.5">
                    <span className="inline-block rounded-full border border-band-rule bg-note-bg px-[9px] py-[5px] text-[11px] leading-none font-bold text-forest">
                      <LocalText text={list.title} />
                    </span>
                  </p>
                  <RoleRows list={list} layout="stacked" />
                </div>
              ))}
              <p className="m-0 mt-1.5 text-xs leading-[1.45] font-medium text-gold-muted">
                {forum.core ? t("sourceCore") : t("sourceOther")}
                {forum.core ? t("levelNote") : null}
              </p>
            </div>
          </div>
        </section>
      </aside>
      {members ? null : (
        <div className="min-w-0 min-[901px]:col-start-1 min-[901px]:row-start-2">{sections}</div>
      )}
    </div>
  );

  return (
    <>
      {top}
      {members ? (
        <>
          <MembersSection members={members} />
          <div className={COLUMNS}>
            <div className="min-w-0">{sections}</div>
          </div>
        </>
      ) : null}
      {contact}
    </>
  );
}
