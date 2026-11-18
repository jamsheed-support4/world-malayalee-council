import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { LocalText, NeedData, Portrait } from "@/components/ui";
import { EnquiryLink } from "@/components/forms/EnquiryLink";
import type {
  Appointment,
  DirectoryCard,
  LeadershipDirectory,
  LeadershipLevel,
  RoleDutyText,
} from "@/lib/data";
import { cx } from "@/lib/cx";
import type { ImageInfo } from "@/lib/schemas/index.ts";
import { PersonName } from "../shared/Text";
import { LeaderCard } from "./LeaderCard";
import { LeadershipFilter } from "./LeadershipFilter";
import { LEADER_CARD } from "./leader-card-style";

const PILL = "rounded-full px-[9px] py-[5px] text-[11px] leading-[1.2]";

/** Each level's colour: card top border, level badge and section marker. */
const LEVEL_STYLE: Record<LeadershipLevel, { border: string; badge: string; bar: string }> = {
  global: {
    border: "border-t-4 border-t-kasavu",
    badge: "bg-forest text-white",
    bar: "border-kasavu",
  },
  regional: {
    border: "border-t-4 border-t-action",
    badge: "bg-action text-white",
    bar: "border-action",
  },
  provincial: {
    border: "border-t-4 border-t-gold-light",
    badge: "border border-gold-border bg-cream-warm text-gold-text-strong",
    bar: "border-gold-light",
  },
};

/** Blocks hidden by each filter choice (LeadershipFilter sets data-show on the group). */
const SHOWN_IN: Record<LeadershipLevel | "regions", string> = {
  global: "group-data-[show=regional]/leaders:hidden group-data-[show=provincial]/leaders:hidden",
  regions: "group-data-[show=global]/leaders:hidden",
  regional: "group-data-[show=global]/leaders:hidden group-data-[show=provincial]/leaders:hidden",
  provincial: "group-data-[show=global]/leaders:hidden group-data-[show=regional]/leaders:hidden",
};

/**
 * Cards wrap in centred rows (a section with fewer cards than a row, and the last row of a
 * longer one, sit in the middle): one per row up to 620px, two up to 900px, then four.
 */
const GRID =
  "mx-auto flex max-w-[1152px] flex-wrap justify-center gap-3 min-[621px]:gap-x-6 min-[621px]:gap-y-7";
/** A card's width in GRID: the column widths of a 1, 2 and 4 column grid. */
const CELL = "w-full min-[621px]:w-[calc((100%-24px)/2)] min-[901px]:w-[calc((100%-72px)/4)]";

type CardData = {
  card: DirectoryCard;
  name: string | null;
  image: ImageInfo | null;
  term: string;
};

/** Region or province of a post, as the card's place pill shows it. */
function placeOf(a: Appointment) {
  if (a.level === "global") return a.place;
  if (a.level === "provincial") return a.province;
  return a.unit;
}

/** Photo, level, designations, name and pills. */
function Summary({ card, name, image, term }: CardData) {
  const tg = useTranslations("GovernancePage");
  const first = card.appointments[0]!;
  const style = LEVEL_STYLE[first.level];
  const places = [
    ...new Map(
      card.appointments.flatMap((a) => {
        const p = placeOf(a);
        return p ? [[p.en, p] as const] : [];
      }),
    ).values(),
  ];
  const notes = card.appointments.flatMap((a) => (a.note ? [a.note] : []));
  return (
    <>
      <span className="grid aspect-[4/5] w-24 flex-none place-items-center overflow-hidden border-r-3 border-kasavu bg-portrait-bg min-[621px]:w-full min-[621px]:border-r-0 min-[621px]:border-b-3">
        {/* One placeholder for every missing photo: the initials, or nothing for an unknown holder. */}
        <Portrait
          image={image}
          name={name}
          alt=""
          sizes="(min-width: 901px) 270px, (min-width: 621px) 45vw, 96px"
          initialsClass="text-[28px] leading-none text-gold-pale min-[621px]:text-[46px]"
        />
      </span>
      <span className="block min-w-0 flex-auto px-3 py-2.5 [overflow-wrap:anywhere] min-[621px]:px-[18px] min-[621px]:pt-4 min-[621px]:pb-3.5">
        <span
          className={cx(
            PILL,
            style.badge,
            "mb-1.5 inline-block py-[3px] text-[10.5px] font-bold tracking-[0.12em] uppercase",
          )}
        >
          {tg("levelBadge", { level: first.level })}
        </span>
        {card.appointments.map((a) => (
          <span
            key={a.roleId}
            className="block text-[11px] leading-[1.35] font-bold tracking-[0.08em] text-gold-text uppercase"
          >
            <LocalText text={a.designation} />
          </span>
        ))}
        <span className="mt-1 mb-2 block font-display text-xl leading-[1.15] font-semibold text-forest min-[621px]:mt-1.5 min-[621px]:mb-2.5 min-[621px]:text-[22px]">
          {name ? <PersonName>{name}</PersonName> : <NeedData />}
        </span>
        {notes.length ? (
          <span className="mb-2 block text-[12.5px] leading-[1.35] font-medium text-muted">
            {notes.map((n) => (
              <LocalText key={n.en} text={n} />
            ))}
          </span>
        ) : null}
        <span className="flex flex-wrap items-center gap-1.5">
          {places.map((p) => (
            <span key={p.en} className={`${PILL} bg-mint font-semibold text-forest`}>
              <LocalText text={p} />
            </span>
          ))}
          <span className={`${PILL} bg-action leading-none font-bold text-white`}>{term}</span>
          {card.appointments.some((a) => !a.votingRights) ? (
            <span
              className={`${PILL} border border-gold-border bg-cream-warm font-bold text-gold-text-strong`}
            >
              {tg("withoutVotingRights")}
            </span>
          ) : null}
        </span>
      </span>
    </>
  );
}

/** A card that does not open: every section except the Global Office Bearers. */
function StaticCard(props: CardData) {
  return (
    <article
      className={cx(LEADER_CARD, CELL, LEVEL_STYLE[props.card.appointments[0]!.level].border)}
    >
      <div className="flex w-full min-w-0 items-center min-[621px]:flex-col min-[621px]:items-stretch">
        <Summary {...props} />
      </div>
    </article>
  );
}

/** A Global Office Bearer: opens to show the role's By-Laws duties, as in the reference. */
function OfficeBearerCard(props: CardData & { duties: RoleDutyText[] }) {
  const t = useTranslations("Governance");
  return (
    <LeaderCard
      className={cx(CELL, LEVEL_STYLE.global.border)}
      summary={<Summary {...props} />}
      duty={props.duties.map((duty, i) => (
        <div key={i} className={i ? "mt-2.5" : undefined}>
          <p className="m-0 mb-1.5 font-serif text-sm leading-[1.55] text-body">
            <LocalText text={duty.text} />
          </p>
          <p className="m-0 text-[11.5px] leading-[1.4] font-medium text-gold-faint">
            {t("duties")} <LocalText text={duty.source} />
          </p>
        </div>
      ))}
      footer={
        <p className="m-0 mt-auto border-t border-rule-soft px-3 py-[7px] text-[11px] leading-[1.4] font-medium text-desc min-[621px]:px-[18px] min-[621px]:py-2.5">
          {t("sourceGlobalCouncil202628")}
        </p>
      }
    />
  );
}

type LeadershipProps = {
  directory: LeadershipDirectory;
  /** Portrait per person id. */
  images: Record<string, ImageInfo | null>;
  /** By-Laws duty per role id (Global Office Bearers). */
  duties: Record<string, RoleDutyText>;
  /** Designation email for office bearers. */
  email: string;
};

export function LeadershipPage({ directory, images, duties, email }: LeadershipProps) {
  const t = useTranslations("Governance");
  const tg = useTranslations("GovernancePage");
  const tc = useTranslations("Common");
  const term = directory.term.label;

  const data = (card: DirectoryCard): CardData => ({
    card,
    name: card.personId ? (directory.people[card.personId]?.name ?? null) : null,
    image: card.personId ? (images[card.personId] ?? null) : null,
    term,
  });
  const grid = (cards: DirectoryCard[], open = false) => (
    <div className={GRID}>
      {cards.map((c) =>
        open ? (
          <OfficeBearerCard
            key={c.key}
            {...data(c)}
            duties={c.appointments.flatMap((a) => (duties[a.roleId] ? [duties[a.roleId]!] : []))}
          />
        ) : (
          <StaticCard key={c.key} {...data(c)} />
        ),
      )}
    </div>
  );
  /**
   * A region's or province's cards in two groups: the `lead` cards (Chairman, President,
   * Secretary, Treasurer) on a row of their own, then, after a clear gap, the other posts.
   * One group when either is empty.
   */
  const committeeGrid = (cards: DirectoryCard[], lead: number) => {
    const groups = [cards.slice(0, lead), cards.slice(lead)].filter((g) => g.length);
    return groups.map((group, i) => (
      <div key={i} className={cx(i > 0 && "mt-10")}>
        {grid(group)}
      </div>
    ));
  };
  const count = (n: number) => (
    <span className="font-sans text-[13px] leading-none font-semibold text-gold-pale">
      {tg("peopleCount", { count: n })}
    </span>
  );

  /** A Global section: heading with the level marker, then its cards. */
  const globalSection = (id: string, title: string, cards: DirectoryCard[], open = false) => (
    <section key={id} aria-labelledby={id} className={cx("mb-[52px]", SHOWN_IN.global)}>
      <h2
        id={id}
        className={cx(
          "m-0 mb-[22px] flex flex-wrap items-baseline gap-x-3 gap-y-1 border-l-4 pl-3 font-display text-[30px] leading-[1.1] font-semibold text-forest",
          LEVEL_STYLE.global.bar,
        )}
      >
        {title}
        {count(cards.length)}
      </h2>
      {cards.length ? grid(cards, open) : <NeedData />}
    </section>
  );

  return (
    <>
      <div className="mb-[22px] flex flex-wrap items-center justify-between gap-3.5">
        <p className="m-0 max-w-[70ch] flex-[1_1_360px] font-serif text-base leading-[1.6] text-body">
          {t("electedAtThe15thBiennial")}
        </p>
        <span className="flex-none rounded-full bg-action px-3 py-2 text-xs leading-none font-bold whitespace-nowrap text-white">
          {tg("currentTerm", { term })}
        </span>
      </div>
      <LeadershipFilter
        label={tg("filterLabel")}
        options={[
          { value: "all", label: tg("filterAll") },
          { value: "global", label: tg("filterGlobal") },
          { value: "regional", label: tg("filterRegional") },
          { value: "provincial", label: tg("filterProvincial") },
        ]}
      >
        {globalSection("office-bearers", tg("officeBearers"), directory.officeBearers, true)}
        {globalSection("executive-council", tg("executiveCouncil"), directory.executiveCouncil)}
        {globalSection("cabinet", tg("cabinet"), directory.cabinet)}
        {globalSection("standalone-positions", tg("standalonePositions"), directory.standalone)}

        <section
          aria-labelledby="regional-provincial"
          className={cx("mb-[52px]", SHOWN_IN.regions)}
        >
          <h2
            id="regional-provincial"
            className="m-0 mb-[26px] font-display text-[30px] leading-[1.1] font-semibold text-forest"
          >
            {tg("regionalProvincial")}
          </h2>
          {directory.regions.map((r) => (
            <RegionBlock key={r.id} id={r.id} title={<LocalText text={r.name} />}>
              {r.regional.length ? (
                <div className={cx("mb-8", SHOWN_IN.regional)}>
                  <SubHeading level="regional" count={count(r.regional.length)}>
                    {tg("regionalLeadership")}
                  </SubHeading>
                  {committeeGrid(r.regional, r.regionalLead)}
                </div>
              ) : null}
              {r.provinces.map((p) => (
                <div key={p.id} className={cx("mb-8", SHOWN_IN.provincial)}>
                  <SubHeading level="provincial" count={count(p.cards.length)}>
                    <LocalText text={p.name} />
                  </SubHeading>
                  {committeeGrid(p.cards, p.lead)}
                </div>
              ))}
            </RegionBlock>
          ))}
        </section>
      </LeadershipFilter>
      <p className="m-0 text-[13.5px] leading-[1.6] text-muted">
        {t("toContactAnOfficeBearer")} <a href={`mailto:${email}`}>{email}</a> {t("orUseThe")}{" "}
        <EnquiryLink topic="general">{tc("enquiryForm")}</EnquiryLink>
        {t("personalPhoneNumbersAndEmail")}
      </p>
    </>
  );
}

function RegionBlock({
  id,
  title,
  children,
}: {
  id: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`region-${id}`} className="mb-10">
      <h3
        id={`region-${id}`}
        className="m-0 mb-5 bg-forest px-4 py-2.5 font-display text-2xl leading-[1.15] font-semibold text-white"
      >
        {title}
      </h3>
      {children}
    </section>
  );
}

function SubHeading({
  level,
  count,
  children,
}: {
  level: "regional" | "provincial";
  count: ReactNode;
  children: ReactNode;
}) {
  return (
    <h4
      className={cx(
        "m-0 mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-l-4 pl-3 font-display text-[22px] leading-[1.15] font-semibold text-forest",
        LEVEL_STYLE[level].bar,
      )}
    >
      {children}
      {count}
    </h4>
  );
}
