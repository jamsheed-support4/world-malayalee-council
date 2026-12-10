import { Fragment, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Container, LocalText, NeedData } from "@/components/ui";
import { Portrait as SharedPortrait } from "@/components/ui/Portrait";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import type { ListedRole, RoleList } from "@/lib/data";
import { pickText } from "@/lib/localized";
import type { ImageInfo } from "@/lib/schemas/index.ts";
import { CouncilTabs } from "./CouncilTabs";
import { Decor } from "./Decor";

export type CouncilMember = ListedRole & { image: ImageInfo | null };
export type CouncilGroup = Omit<RoleList, "entries"> & { entries: CouncilMember[] };

/** Names are never translated: on Malayalam pages they are English text. */
function Name({ name, className }: { name: string | null; className: string }) {
  const locale = useLocale();
  return (
    <p lang={locale === "ml" ? "en" : undefined} className={className}>
      {name ?? <NeedData />}
    </p>
  );
}

function Portrait({
  member,
  sizes,
  initialsClass,
}: {
  member: CouncilMember;
  sizes: string;
  initialsClass: string;
}) {
  return (
    <SharedPortrait
      image={member.image}
      name={member.name}
      sizes={sizes}
      initialsClass={cx("text-utility", initialsClass)}
    />
  );
}

const PILL = "rounded-full border border-sage-line bg-mint text-utility font-medium leading-none";

function PhotoCard({
  member,
  size,
  term,
}: {
  member: CouncilMember;
  size: "lg" | "md";
  term: string | null;
}) {
  const lg = size === "lg";
  return (
    <article className="flex min-w-0 flex-col border border-line bg-white">
      <div
        className={cx(
          "border-b border-gold-border bg-pale-gold",
          lg ? "p-2.5 max-tablet:p-1.5" : "p-2 max-tablet:p-1.5",
        )}
      >
        <div className="grid aspect-[4/5] place-items-center overflow-hidden border-2 border-kasavu bg-mint">
          <Portrait
            member={member}
            sizes="(min-width: 1041px) 280px, 46vw"
            initialsClass={
              lg ? "text-[56px] max-tablet:text-[34px]" : "text-[34px] max-tablet:text-[28px]"
            }
          />
        </div>
      </div>
      <div
        className={cx(
          "flex flex-col",
          lg ? "gap-2 p-[18px] pb-5" : "gap-1.5 p-3.5",
          "max-tablet:gap-1.5 max-tablet:p-2.5",
        )}
      >
        <p
          className={cx(
            "m-0 leading-[1.2] font-semibold text-pink",
            lg ? "text-[13px] tracking-[0.03em]" : "text-[11.5px] leading-[1.3]",
            "max-tablet:text-xs",
          )}
        >
          <LocalText text={member.position} />
        </p>
        <Name
          name={member.name}
          className={cx(
            "m-0 font-display leading-[1.08] font-semibold text-utility",
            lg ? "text-[26px]" : "text-[19px]",
            "max-tablet:text-lg",
          )}
        />
        <div className="flex flex-wrap items-center gap-2">
          {member.place ? (
            <span
              className={cx(PILL, lg ? "px-2.5 py-1.5 text-xs" : "px-[9px] py-[5px] text-[11px]")}
            >
              <LocalText text={member.place} />
            </span>
          ) : null}
          {lg && term ? (
            <span className="text-xs leading-none font-medium text-muted">{term}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function ForumCard({ member }: { member: CouncilMember }) {
  return (
    <div className="flex items-center gap-[22px] bg-white p-[22px] max-tablet:gap-3 max-tablet:p-3">
      <div className="grid h-[190px] w-[152px] flex-none place-items-center overflow-hidden border-2 border-kasavu bg-mint outline-4 outline-pale-gold max-tablet:h-[105px] max-tablet:w-[84px] max-tablet:outline-3">
        <Portrait member={member} sizes="152px" initialsClass="text-5xl max-tablet:text-[28px]" />
      </div>
      <div className="min-w-0">
        <p className="m-0 mb-1.5 text-[14.5px] leading-[1.25] font-semibold text-utility">
          <LocalText text={member.position} />
        </p>
        <Name
          name={member.name}
          className="m-0 font-display text-[21px] leading-[1.15] font-semibold text-utility"
        />
        {member.place ? (
          <p className="mt-1 mb-0 text-[13px] leading-[1.35] font-medium text-muted">
            <LocalText text={member.place} />
          </p>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Group heading (Principal officers, Executive, Other Appointed / Honorary Roles, Forum Office
 * Bearers): centred display type in forest green, larger than the card names (26px at most).
 * Phones: a short kasavu rule under the heading (a two-line title would push side rules to the
 * edges); from 641px: a rule on each side.
 */
const GROUP_TITLE =
  "m-0 mb-6 flex flex-col items-center justify-center gap-3 text-center font-display text-[clamp(24px,2vw_+_16px,34px)] leading-[1.15] font-semibold text-balance text-forest before:hidden before:h-px before:w-12 before:flex-none before:bg-kasavu after:h-px after:w-12 after:flex-none after:bg-kasavu tablet:mb-8 tablet:flex-row tablet:gap-4 tablet:before:block wide:mb-10 wide:before:w-16 wide:after:w-16";

/** Cards per row: the fewest rows at `max` per row, with the same number in each (8 at 5 → 4 + 4). */
const perRow = (count: number, max: number) =>
  Math.max(1, Math.ceil(count / Math.ceil(count / max)));

/**
 * Photo cards in balanced rows at their fixed width. From 1041px each row is spread across the
 * section with equal space between the cards and at the edges (space-evenly), at most `wideMax`
 * per row; below, two per row with the usual gap, a last single card centred. A zero-height,
 * full-width break ends each row (one set per layout), so rows hold the same number of cards and
 * line up; each row boundary is a break line plus two half gaps. From 1041px the first `lead`
 * cards (the CPST) are balanced rows of their own and the rest follow in theirs.
 */
function BalancedRows({
  count,
  wideMax,
  lead = count,
  children,
}: {
  count: number;
  wideMax: 4 | 5;
  lead?: number;
  children: ReactNode[];
}) {
  const wide = perRow(lead, wideMax);
  const wideRest = count > lead ? perRow(count - lead, wideMax) : 1;
  const narrow = perRow(count, 2);
  return (
    <div
      className={cx(
        "flex flex-wrap justify-center gap-x-3 gap-y-1.5 *:w-[calc((100%-12px)/2)] tablet:gap-x-5 tablet:gap-y-2.5 tablet:*:w-[calc((100%-20px)/2)] wide:justify-evenly wide:gap-x-0",
        wideMax === 4
          ? "wide:gap-y-3 wide:*:w-[calc((100%-72px)/4)]"
          : "wide:*:w-[calc((100%-80px)/5)]",
      )}
    >
      {children.map((child, j) => {
        const last = j === count - 1;
        const breakWide =
          !last &&
          (j < lead ? (j + 1) % wide === 0 || j === lead - 1 : (j + 1 - lead) % wideRest === 0);
        const breakNarrow = !last && (j + 1) % narrow === 0;
        return (
          <Fragment key={j}>
            {child}
            {breakWide || breakNarrow ? (
              <span
                aria-hidden="true"
                className={cx(
                  "h-0 basis-full",
                  breakWide && breakNarrow
                    ? "block"
                    : breakWide
                      ? "hidden wide:block"
                      : "wide:hidden",
                )}
              />
            ) : null}
          </Fragment>
        );
      })}
    </div>
  );
}

/**
 * Global Council for the current term: principal officers (the CPST, then the Advisory Board
 * Chairman and Goodwill Ambassador, shown there but not Office Bearers), executive, "Other
 * Appointed / Honorary Roles" (the Auditor; not an Office Bearer) and forum office bearers
 * (WMC, 3 December 2026).
 */
export async function CouncilSection({
  groups,
  term,
}: {
  /** In order: principal officers, executive, other appointed / honorary roles, forum office bearers. */
  groups: CouncilGroup[];
  term: string;
}) {
  const [t, locale] = await Promise.all([getTranslations("Home"), getLocale()]);
  const tp = await getTranslations("HomePage");

  const tabGroups = groups.map((g, i) => {
    const forum = g.id.endsWith("-forum-office-bearers");
    // Principal officers: the Global Council's CPST cards on a row of their own, then the
    // standalone posts listed after them.
    const cpst = g.entries.findIndex((m) => m.bodyId !== "global-council");
    return {
      id: g.id,
      label: forum ? t("forumsTitle") : pickText(g.title, locale),
      content: (
        <div className="mb-14">
          <h3 className={GROUP_TITLE}>
            <LocalText text={g.title} />
          </h3>
          {forum ? (
            <div className="grid grid-cols-1 gap-px border border-line bg-line tablet:grid-cols-2">
              {g.entries.map((m) => (
                <ForumCard key={m.roleId} member={m} />
              ))}
            </div>
          ) : (
            <BalancedRows
              count={g.entries.length}
              wideMax={i === 0 ? 4 : 5}
              lead={i === 0 && cpst > 0 ? cpst : undefined}
            >
              {g.entries.map((m) => (
                <PhotoCard key={m.roleId} member={m} size={i === 0 ? "lg" : "md"} term={term} />
              ))}
            </BalancedRows>
          )}
        </div>
      ),
    };
  });

  return (
    <section
      id="council"
      aria-labelledby="council-title"
      className="cv-section relative overflow-hidden bg-white pt-24 pb-28 [--cv-h:3650px] max-tablet:py-16 tablet:[--cv-h:5700px] wide:[--cv-h:2500px]"
    >
      <Decor
        words={[
          {
            text: "നേതൃത്വം",
            className: "top-[1%] -left-[2%] text-[190px] text-watermark opacity-5",
          },
        ]}
        art={[
          {
            kind: "lamp",
            className: "top-[12%] right-[2%] h-[184px] w-[110px] text-leaf opacity-[0.09]",
          },
        ]}
      />
      <Container size="section" className="relative">
        <div className="mb-8 flex flex-wrap items-end gap-10">
          <div className="min-w-0 flex-[1_1_520px]">
            <h2
              id="council-title"
              className="m-0 mb-3 font-display text-[clamp(30px,4.4vw,48px)] leading-[1.04] font-semibold text-utility"
            >
              {t("councilTitle")}
            </h2>
            <p className="m-0 max-w-[62ch] font-serif text-lg leading-[1.62] text-body">
              {t("councilBody")}
            </p>
          </div>
          <Link
            href="/governance/leadership"
            className="rounded-md border-[1.5px] border-utility px-[22px] py-[15px] text-[15px] leading-none font-semibold text-utility no-underline hover:bg-mint"
          >
            {t("viewFullGlobalCouncilAnd")}
          </Link>
        </div>
        <CouncilTabs label={tp("councilTabs")} allLabel={t("all")} groups={tabGroups} />
      </Container>
    </section>
  );
}
