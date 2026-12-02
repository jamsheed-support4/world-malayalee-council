import { useTranslations } from "next-intl";
import { Card, LocalText, NeedData, Portrait } from "@/components/ui";
import { EnquiryLink } from "@/components/forms/EnquiryLink";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import type { ListedRole, RoleList } from "@/lib/data";
import type { GovernanceContent, ImageInfo } from "@/lib/schemas/index.ts";
import { PersonName, SourceLine } from "../shared/Text";

const H2_SIDE = "m-0 mb-2.5 font-display text-[22px] leading-[1.15] font-semibold text-forest";
const SIDE = "border border-gold-border bg-cream-soft p-[22px]";
const BULLETS = "m-0 list-disc pl-[18px] text-[14.5px] leading-[1.7] text-body";
const TWO_COLUMNS =
  "grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] items-start gap-[22px]";

type Member = ListedRole & { image: ImageInfo | null };

/** "Name · place · period", as the past-leadership lists show each office bearer. */
function PastRow({ role }: { role: ListedRole }) {
  return (
    <li className="border-b border-row-line py-2.5">
      <span className="block text-[11.5px] leading-[1.3] font-semibold tracking-[0.04em] text-gold-text uppercase">
        <LocalText text={role.position} />
      </span>
      <span className="mt-[3px] block font-display text-[17px] leading-[1.25] font-semibold text-gold-pale italic">
        {role.name ? <PersonName>{role.name}</PersonName> : <NeedData />}
        {role.coHolders.map((co) => (
          <span key={co.personId ?? "unknown"}>
            {" / "}
            {co.name ? <PersonName>{co.name}</PersonName> : <NeedData />}
          </span>
        ))}
        {role.place ? (
          <>
            {" · "}
            <LocalText text={role.place} />
          </>
        ) : null}
        {role.period ? (
          <>
            {" · "}
            <LocalText text={role.period} />
          </>
        ) : null}
      </span>
    </li>
  );
}

// ---------------------------------------------------------------- Past leadership

type PastProps = { lists: RoleList[]; terms: GovernanceContent["pastTerms"] };

export function PastPage({ lists, terms }: PastProps) {
  const t = useTranslations("Governance");
  const tg = useTranslations("GovernancePage");
  const tc = useTranslations("Common");
  return (
    <>
      <div className="mb-6 border border-notice-line bg-note-bg px-4 py-3.5 text-sm leading-[1.55] font-medium text-notice-text">
        {t("theseArePastAppointmentsNobody")}{" "}
        <Link href="/governance/leadership">{tc("currentLeadership")}</Link>.
      </div>
      {terms.map((term) => {
        const list = lists.find((l) => l.id === term.groupId);
        if (!list) throw new Error(`No role list ${term.groupId}`);
        return (
          <section
            key={list.id}
            aria-labelledby={list.id}
            className="mb-[30px] border border-gold-border bg-white"
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-rule-soft bg-cream-soft px-[18px] py-4">
              <h2
                id={list.id}
                className="m-0 font-display text-[28px] leading-[1.1] font-semibold text-forest"
              >
                <LocalText text={list.title} />
              </h2>
              <span className="rounded-full bg-status-inactive-bg px-2.5 py-1.5 text-[11px] leading-none font-bold tracking-[0.08em] text-muted uppercase">
                {t("past")} <LocalText text={term.ended} />
              </span>
            </div>
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(230px,100%),1fr))] gap-x-5 gap-y-1 px-[18px] pt-1.5 pb-3.5">
              {list.entries.map((r) => (
                <PastRow key={r.roleId} role={r} />
              ))}
            </ul>
            <SourceLine size="xs" className="border-t border-rule-soft px-[18px] py-2.5">
              <LocalText text={term.source} />
            </SourceLine>
          </section>
        );
      })}
      <p className="m-0 text-sm leading-[1.6] text-muted">
        {tg.rich("dallasCommitteeLink", {
          link: (chunks) => <Link href="/governance/dallas-2026-committee">{chunks}</Link>,
        })}
      </p>
    </>
  );
}

// ---------------------------------------------------------------- Dallas 2026 committee

type DallasProps = { list: RoleList; dallas: GovernanceContent["dallas"] };

export function DallasPage({ list, dallas }: DallasProps) {
  const t = useTranslations("Governance");
  const tc = useTranslations("Common");
  return (
    <>
      <div className="mb-6 border border-chip-forming-line bg-status-forming-bg px-4 py-3.5 text-sm leading-[1.55] font-semibold text-status-forming">
        {t("thisCommitteeOrganisedThe15th")}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] items-start gap-[18px]">
        <section className="border border-gold-border bg-white p-[22px]">
          <h2 className="m-0 mb-1.5 font-display text-[28px] leading-[1.1] font-semibold text-forest">
            {t("hostCommitteeDallas2026")}
          </h2>
          <p className="m-0 mb-3.5 text-[14.5px] leading-[1.6] text-muted">
            <LocalText text={dallas.when} /> · <LocalText text={dallas.venue} /> · {tc("source")}{" "}
            <LocalText text={dallas.source} />
          </p>
          <ul className="m-0 list-none p-0">
            {list.entries.map((r) => (
              <li
                key={r.roleId}
                className="flex justify-between gap-3 border-b border-row-line py-2.5 text-sm leading-[1.3]"
              >
                <span className="font-semibold text-ink">
                  <LocalText text={r.position} />
                </span>
                <span className="text-right font-medium text-gold-pale italic">
                  {r.name ? <PersonName>{r.name}</PersonName> : <NeedData />}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className={SIDE}>
          <h2 className={H2_SIDE}>{t("howAConferenceIsOrganised")}</h2>
          <ul className={BULLETS}>
            <li>{t("aProvinceOrRegionHosts")}</li>
            <li>{t("theHostFormsAHost")}</li>
            <li>{t("theGlobalExecutiveCouncilOversees")}</li>
          </ul>
          <SourceLine className="mt-2.5" href="/governance/by-laws#art-xiii">
            {t("byLawsArticleXiiiV")}
          </SourceLine>
          <Link
            href="/#journey"
            className="tap mt-3.5 inline-block text-sm leading-none font-semibold"
          >
            {t("seeTheConferenceInThe")}
          </Link>
        </section>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Election Commission

type NecProps = { members: Member[]; previous: GovernanceContent["necPrevious"] };

export function NecPage({ members, previous }: NecProps) {
  const t = useTranslations("Governance");
  const tc = useTranslations("Common");
  return (
    <div className={TWO_COLUMNS}>
      <section>
        <h2 className="m-0 mb-3.5 font-display text-[28px] leading-[1.1] font-semibold text-forest">
          {t("members202628")}
        </h2>
        <ul className="m-0 grid list-none gap-2.5 p-0">
          {members.map((m) => (
            <li
              key={m.roleId}
              className={cx(
                "grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 border bg-white px-3.5 py-3 max-tablet:grid-cols-[48px_minmax(0,1fr)] max-tablet:gap-y-2",
                m.name ? "border-kasavu" : "border-rule-faint",
              )}
            >
              <span className="grid size-12 place-items-center overflow-hidden rounded-full border-2 border-kasavu bg-portrait-bg">
                <Portrait
                  image={m.image}
                  name={m.name}
                  sizes="48px"
                  unknownMark="?"
                  initialsClass="text-base leading-none text-gold-pale"
                />
              </span>
              <span>
                <span className="block text-[11.5px] leading-[1.3] font-semibold tracking-[0.04em] text-gold-text uppercase">
                  <LocalText text={m.position} />
                </span>
                <span
                  className={cx(
                    "mt-0.5 block font-display text-lg leading-[1.2] font-semibold",
                    m.name ? "text-forest" : "italic",
                  )}
                >
                  {m.name ? <PersonName>{m.name}</PersonName> : <NeedData />}
                </span>
              </span>
              <span className="rounded-full bg-mint px-2 py-1 text-[11px] leading-none font-semibold text-forest max-tablet:col-start-2 max-tablet:justify-self-start max-tablet:leading-[1.3]">
                {m.place ? <LocalText text={m.place} /> : m.note === null ? <NeedData /> : null}
              </span>
            </li>
          ))}
        </ul>
        <p className="m-0 mt-3.5 text-[13.5px] leading-[1.55] text-muted">
          <LocalText text={previous} />
        </p>
      </section>
      <section className={SIDE}>
        <h2 className={H2_SIDE}>{t("whatTheNecDoes")}</h2>
        <ul className={BULLETS}>
          <li>{t("sevenMembersAChiefNec")}</li>
          <li>{t("eachRegionalExecutiveCouncilNominates")}</li>
          <li>{t("receivesAndReviewsEveryNomination")}</li>
          <li>{t("presentsTheElectedOfficersTo")}</li>
        </ul>
        <SourceLine className="mt-2.5" href="/governance/by-laws#art-ix">
          {t("byLawsArticleIxI")}
        </SourceLine>
        <p className="m-0 mt-3.5 text-[13.5px] leading-[1.55] text-muted">
          {t("questionsAboutNominationsUseThe")}{" "}
          <EnquiryLink topic="general">{tc("enquiryForm")}</EnquiryLink>
          {t("topicGeneralEnquiryAndMention")}
        </p>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------- Advisory Board

type AdvisoryProps = {
  chair: Member;
  /** Previous term's chairman (2024–26) and the former chairman. */
  previous: { term: string; role: ListedRole } | null;
  former: ListedRole | null;
};

export function AdvisoryPage({ chair, previous, former }: AdvisoryProps) {
  const t = useTranslations("Governance");
  const tg = useTranslations("GovernancePage");
  const tc = useTranslations("Common");
  const figures = [
    [tg("members"), t("upTo15")],
    [tc("term"), t("n6Years")],
    [t("renewal"), t("every2Yrs")],
  ] as const;

  return (
    <div className={TWO_COLUMNS}>
      <Card as="section" top={4} className="p-[22px]">
        <div className="mb-[18px] grid grid-cols-[84px_minmax(0,1fr)] items-center gap-4">
          <span className="grid size-[84px] place-items-center overflow-hidden rounded-full border-2 border-kasavu bg-portrait-bg">
            <Portrait
              image={chair.image}
              name={chair.name}
              sizes="84px"
              initialsClass="text-2xl text-gold-pale"
            />
          </span>
          <span>
            <span className="block text-[11.5px] leading-[1.3] font-semibold tracking-[0.05em] text-gold-text uppercase">
              <LocalText text={chair.position} />
            </span>
            <span className="mt-[3px] mb-1.5 block font-display text-[26px] leading-[1.15] font-semibold text-forest">
              {chair.name ? <PersonName>{chair.name}</PersonName> : <NeedData />}
            </span>
            {chair.place ? (
              <span className="inline-block rounded-full bg-mint px-2 py-1 text-[11px] leading-none font-semibold text-forest">
                <LocalText text={chair.place} />
              </span>
            ) : null}
          </span>
        </div>
        <dl className="m-0 grid grid-cols-3 gap-2.5 text-center max-nav:grid-cols-[repeat(auto-fit,minmax(140px,1fr))]">
          {figures.map(([label, value]) => (
            <div key={label} className="bg-cream-soft px-1.5 py-3">
              <dt className="text-xs leading-[1.3] font-medium text-muted">{label}</dt>
              <dd className="m-0 mt-1 font-display text-2xl leading-none font-semibold text-forest">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="m-0 mt-3.5 text-[13.5px] leading-[1.55] text-muted">
          {chair.note === null ? (
            <>
              <NeedData />{" "}
            </>
          ) : null}
          {previous?.role.name ? (
            <>
              {tg("advisoryPrevious", {
                term: previous.term,
                name: previous.role.name,
                place: previous.role.place?.en ?? "",
              })}{" "}
            </>
          ) : null}
          {former?.name ? <>{tg("advisoryFormer", { name: former.name })} </> : null}
          {tc("source")} {t("wmcRecords")}
        </p>
      </Card>
      <section className={SIDE}>
        <h2 className={H2_SIDE}>{t("roleOfTheAdvisoryBoard")}</h2>
        <ul className={BULLETS}>
          <li>{t("seniorMembersWhoHaveServed")}</li>
          <li>{t("nominatedByTheExecutiveCouncil")}</li>
          <li>{t("advisesOnActivitiesAndProgrammes")}</li>
          <li>{t("actsAsAnAppellateTribunal")}</li>
          <li>{t("chairedByTheOutgoingChairperson")}</li>
        </ul>
        <SourceLine className="mt-2.5" href="/governance/by-laws#art-xii">
          {t("byLawsArticleXiiIv")}
        </SourceLine>
      </section>
    </div>
  );
}
