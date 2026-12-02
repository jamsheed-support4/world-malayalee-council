import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { LocalText, NeedData, Portrait } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { ForumMembers, RoleList } from "@/lib/data";
import type { Forum, ImageInfo, LocalizedText, Term } from "@/lib/schemas/index.ts";
import { ItemSection, RoleRows } from "../network/parts";
import { PillTabs } from "../network/PillTabs";
import { LeaderCard } from "../shared/LeaderCard";
import { PersonCardSummary } from "../shared/PersonCardSummary";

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

/** Member cards in the main column: one per row up to 620px, two up to 1180px, then three. */
const MEMBER_GRID =
  "m-0 grid list-none gap-3 p-0 min-[621px]:grid-cols-2 min-[621px]:gap-x-5 min-[621px]:gap-y-6 min-[1181px]:grid-cols-3";
const TERM_PILL =
  "inline-block rounded-full border border-band-rule bg-note-bg px-[9px] py-[5px] text-[11px] leading-none font-bold text-forest";

/** The Members section: cards with photo, name and title that open to show the profile. */
function MembersSection({ members }: { members: ForumMembers }) {
  const t = useTranslations("ForumsPage");
  return (
    <section aria-labelledby="forum-members" className="mb-[26px]">
      <h2 id="forum-members" className={SECTION_H2}>
        {t("members")}
      </h2>
      <p className="m-0 mb-3">
        <span className={TERM_PILL}>
          <LocalText text={members.title} />
        </span>
      </p>
      <ul className={MEMBER_GRID}>
        {members.members.map((m) => (
          <li key={m.roleId} className="flex min-w-0">
            <LeaderCard
              className="w-full border-t-4 border-t-kasavu"
              summary={
                <PersonCardSummary
                  image={m.image}
                  name={m.name}
                  sizes="(min-width: 1181px) 240px, (min-width: 621px) 45vw, 96px"
                  before={
                    <span className="block text-[11px] leading-[1.35] font-bold tracking-[0.08em] text-gold-text uppercase">
                      <LocalText text={m.position} />
                    </span>
                  }
                  after={
                    <>
                      <span className="mb-2 block text-[13px] leading-[1.45] font-medium text-muted">
                        {m.title ? <LocalText text={m.title} /> : <NeedData />}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs leading-none font-semibold text-action">
                        {t("profile")}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 12 12"
                          className="size-3 transition-transform duration-200 in-data-[state=open]:rotate-180 motion-reduce:transition-none"
                        >
                          <path
                            d="M2.5 4.5 6 8l3.5-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                          />
                        </svg>
                      </span>
                    </>
                  }
                />
              }
              duty={
                <p className="m-0 font-serif text-sm leading-[1.6] text-body">
                  {m.profile ? <LocalText text={m.profile} /> : <NeedData />}
                </p>
              }
              footer={null}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

const H2 = "m-0 mb-2.5 font-display text-[26px] leading-[1.15] font-semibold text-forest";
const SECTION_H2 = "m-0 mb-2.5 font-display text-2xl leading-[1.15] font-semibold text-forest";
const PROSE = "m-0 mb-3 font-serif text-[15.5px] leading-[1.65] text-body";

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

  return (
    <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(min(280px,100%),1fr)] items-start gap-7 max-[900px]:grid-cols-1">
      <div className="min-w-0">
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
        {members ? <MembersSection members={members} /> : null}
        {sections}
      </div>
      <aside className="grid gap-3.5">
        <section className="border border-t-4 border-gold-border border-t-kasavu bg-white p-5">
          <h2 className={`${SECTION_H2} mb-3`}>
            {forum.core ? tf("globalLeadership") : t("leadership")}
          </h2>
          {president.image ? (
            <span className="mb-3 block h-[120px] w-24 overflow-hidden border-2 border-kasavu bg-mint">
              <Portrait
                image={president.image}
                name={president.name}
                alt={president.name ?? ""}
                sizes="96px"
                initialsClass=""
              />
            </span>
          ) : null}
          {leadership.map((list) => (
            <div key={list.id}>
              <p className="m-0 mt-2 mb-0.5">
                <span className="inline-block rounded-full border border-band-rule bg-note-bg px-[9px] py-[5px] text-[11px] leading-none font-bold text-forest">
                  <LocalText text={list.title} />
                </span>
              </p>
              <div className="mb-3">
                <RoleRows list={list} layout="stacked" />
              </div>
            </div>
          ))}
          <p className="m-0 mt-1.5 text-xs leading-[1.45] font-medium text-gold-muted">
            {forum.core ? t("sourceCore") : t("sourceOther")}
            {forum.core ? t("levelNote") : null}
          </p>
        </section>
        <section className="bg-forest p-[18px] text-pale-gold">
          <h2 className="m-0 mb-2 font-display text-xl leading-[1.15] font-semibold text-white">
            {tf("contactTheForum")}
          </h2>
          <p className="m-0 mb-3 text-[13.5px] leading-normal text-sage">
            {tf("messagesGoToTheForum")}
          </p>
          <a
            href={`mailto:${helpdesk}?subject=${encodeURIComponent(forum.name.en)}`}
            className="inline-block rounded-[5px] bg-kasavu px-3.5 py-[11px] text-[13.5px] max-nav:py-[15.5px] leading-none font-bold text-forest no-underline hover:bg-gold-light hover:text-forest"
          >
            {tc("contactViaOfficialRoute")}
          </a>
        </section>
        <p className="m-0 text-[12.5px] leading-normal font-medium text-desc">
          {tf("forumMembershipIsOpenTo")}{" "}
          <Link href="/governance/by-laws#art-xi">{tf("byLawsArtXiIi")}</Link>
          {tf("artIvV")}
        </p>
      </aside>
    </div>
  );
}
