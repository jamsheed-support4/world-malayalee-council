import type { ReactNode } from "react";
import { LocalText, NeedData, Portrait } from "@/components/ui";
import { cx } from "@/lib/cx";
import type { PictureRole, RoleList } from "@/lib/data";
import type { LocalizedText } from "@/lib/schemas/index.ts";
import { PersonName } from "../shared/Text";

export const H2 = "m-0 mb-3.5 font-display text-[28px] leading-[1.1] font-semibold text-forest";
export const ASIDE_H2 =
  "m-0 mb-1.5 font-display text-[22px] leading-[1.15] font-semibold text-forest";
export const BOX = "border border-gold-border bg-white px-5 py-[18px]";
const ROLE =
  "m-0 mb-1 text-[10.5px] leading-[1.2] font-bold tracking-[0.14em] text-gold-muted uppercase";

function Name({ name, className }: { name: string | null; className: string }) {
  return name ? (
    <PersonName className={className}>{name}</PersonName>
  ) : (
    <span className={className}>
      <NeedData />
    </span>
  );
}

/** The reference's empty-photo mark: a person outline in kasavu gold. */
function PersonIcon({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`text-kasavu ${className}`}>
      <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** A committee photo: 4:5, at most 150px wide; the gold person outline when there is none. */
function PhotoBox({ person }: { person: PictureRole }) {
  return (
    <span className="relative mx-auto mb-3 grid aspect-[4/5] w-full max-w-[150px] place-items-center overflow-hidden border border-gold-border bg-pick-hover">
      {person.image ? (
        <Portrait
          image={person.image}
          name={person.name}
          alt={person.name ?? ""}
          sizes="150px"
          initialsClass=""
        />
      ) : (
        <PersonIcon className="size-[34px]" />
      )}
    </span>
  );
}

/**
 * Photo cards of a committee (region, Kerala Council and province pages): photo, role, name,
 * then the place (when given) and `meta` (the province and term on a province page).
 * Two per row on phones. Above 640px each card (160px) is centred in an equal-width column,
 * so the cards spread across the list with equal space between them. The columns per row
 * follow the list's width (up to 6) and are balanced over the rows (7 cards: 4 + 3, not
 * 6 + 1); a shorter last row is centred.
 */
/**
 * A committee's photo cards in two groups: first the `lead` cards (Chairman, President,
 * Secretary, Treasurer) on a row of their own, centred and evenly spaced even when more would
 * fit; then, after a clear gap, every other post. With no lead cards, or only lead cards, one
 * group. Same card size in both (two per row on phones, so the four lead cards take two rows).
 */
export function CommitteeCards({
  entries,
  lead = 0,
  meta,
}: {
  entries: PictureRole[];
  lead?: number;
  meta?: ReactNode;
}) {
  const groups = [entries.slice(0, lead), entries.slice(lead)].filter((g) => g.length);
  return (
    <div className="@container">
      {groups.map((group, i) => {
        const columns = committeeColumns(group.length);
        return (
          <ul
            key={i}
            className={cx(
              "m-0 flex list-none flex-wrap justify-center gap-[18px] p-0 tablet:gap-x-0",
              i > 0 && "mt-10",
            )}
          >
            {group.map((e) => (
              <li
                key={e.roleId}
                className={cx("min-w-0 text-center max-tablet:w-[calc((100%-18px)/2)]", columns)}
              >
                <div className="tablet:mx-auto tablet:w-40">
                  <CommitteeCard entry={e} meta={meta} />
                </div>
              </li>
            ))}
          </ul>
        );
      })}
    </div>
  );
}

/**
 * Column width classes above 640px. A list fits k cards of 160px with at least 24px between
 * them from 184k − 24px wide (3: 528px, 4: 712px, 5: 896px, 6: 1080px). Written out in full
 * so Tailwind finds every class.
 */
const COLUMN_WIDTHS: Array<{ fits: number; width: Record<number, string> }> = [
  { fits: 2, width: { 1: "tablet:w-full", 2: "tablet:w-1/2" } },
  {
    fits: 3,
    width: {
      1: "tablet:@min-[528px]:w-full",
      2: "tablet:@min-[528px]:w-1/2",
      3: "tablet:@min-[528px]:w-1/3",
    },
  },
  {
    fits: 4,
    width: {
      1: "tablet:@min-[712px]:w-full",
      2: "tablet:@min-[712px]:w-1/2",
      3: "tablet:@min-[712px]:w-1/3",
      4: "tablet:@min-[712px]:w-1/4",
    },
  },
  {
    fits: 5,
    width: {
      1: "tablet:@min-[896px]:w-full",
      2: "tablet:@min-[896px]:w-1/2",
      3: "tablet:@min-[896px]:w-1/3",
      4: "tablet:@min-[896px]:w-1/4",
      5: "tablet:@min-[896px]:w-1/5",
    },
  },
  {
    fits: 6,
    width: {
      1: "tablet:@min-[1080px]:w-full",
      2: "tablet:@min-[1080px]:w-1/2",
      3: "tablet:@min-[1080px]:w-1/3",
      4: "tablet:@min-[1080px]:w-1/4",
      5: "tablet:@min-[1080px]:w-1/5",
      6: "tablet:@min-[1080px]:w-1/6",
    },
  },
];

/** Cards per row for each list width: as few rows as fit, with the cards spread evenly over them. */
function committeeColumns(count: number): string {
  return cx(
    ...COLUMN_WIDTHS.map(({ fits, width }) => {
      const rows = Math.ceil(count / fits);
      return width[Math.max(1, Math.ceil(count / rows))];
    }),
  );
}

function CommitteeCard({ entry: e, meta }: { entry: PictureRole; meta?: ReactNode }) {
  return (
    <>
      <PhotoBox person={e} />
      <p className={ROLE}>
        <LocalText text={e.position} />
      </p>
      <p className="m-0 text-[15px] leading-[1.35] font-semibold text-ink [overflow-wrap:anywhere]">
        <Name name={e.name} className="" />
      </p>
      {e.place ? (
        <p className="m-0 mt-[3px] text-xs leading-[1.35] font-medium text-gold-muted">
          <LocalText text={e.place} />
        </p>
      ) : null}
      {meta ? (
        <p className="m-0 mt-[3px] text-xs leading-[1.35] font-medium text-gold-muted">{meta}</p>
      ) : null}
    </>
  );
}

/** A list as role and name rows (former committees, other office bearers). */
export function RoleRows({
  list,
  layout = "split",
  heading,
}: {
  list: RoleList;
  /** "split": role left, name right. "stacked": role above name, with the place under it. */
  layout?: "split" | "stacked";
  heading?: ReactNode;
}) {
  return (
    <section className="min-w-0">
      {heading}
      <ul className="m-0 list-none p-0">
        {list.entries.map((e) =>
          layout === "split" ? (
            <li
              key={e.roleId}
              className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-t border-rule-soft py-[7px]"
            >
              <span className="min-w-0 text-[12.5px] leading-[1.35] font-medium text-gold-muted">
                <LocalText text={e.position} />
              </span>
              <Name
                name={e.name}
                className="min-w-0 flex-[1_1_140px] text-right text-sm leading-[1.35] font-semibold text-ink"
              />
            </li>
          ) : (
            <li key={e.roleId} className="grid gap-px border-t border-rule-soft py-2">
              <span className="text-[11.5px] leading-[1.3] font-semibold tracking-[0.04em] text-gold-text">
                <LocalText text={e.position} />
              </span>
              <Name name={e.name} className="text-[15px] leading-[1.3] font-semibold text-forest" />
              {e.place ? (
                <span className="text-[12.5px] leading-[1.3] text-muted">
                  <LocalText text={e.place} />
                </span>
              ) : null}
            </li>
          ),
        )}
      </ul>
    </section>
  );
}

export type SectionItem = { text: LocalizedText; meta?: LocalizedText | null };

/** A titled list (activities, services) or, when empty, the reference's empty-state text. */
export function ItemSection({
  title,
  items,
  empty,
  className = H2,
  dashed = false,
}: {
  title: ReactNode;
  items: SectionItem[];
  empty: ReactNode;
  className?: string;
  dashed?: boolean;
}) {
  return (
    <section className="mb-7">
      <h2 className={className}>{title}</h2>
      {items.length ? (
        <ul className="m-0 list-none p-0">
          {items.map((it, i) => (
            <li
              key={i}
              className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-rule-faint py-2.5 text-sm leading-normal text-ink"
            >
              <span className="min-w-0 flex-[1_1_280px]">
                <LocalText text={it.text} />
              </span>
              {it.meta ? (
                <span className="max-w-full flex-none text-xs leading-[1.4] font-medium text-gold-text tablet:max-w-[40%] tablet:text-right">
                  <LocalText text={it.meta} />
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div
          className={`border bg-white px-4 py-4 text-sm leading-normal text-muted ${dashed ? "border-dashed border-rule" : "border-gold-border"}`}
        >
          {empty}
        </div>
      )}
    </section>
  );
}

/** One of the small labelled boxes at the top of a region or province page. */
export function InfoCard({
  label,
  children,
  note,
}: {
  label: ReactNode;
  children: ReactNode;
  note?: ReactNode;
}) {
  return (
    <div className="min-w-0 border border-gold-border bg-white p-4">
      <p className="m-0 mb-2 text-[10.5px] leading-none font-bold tracking-[0.16em] text-gold-text uppercase">
        {label}
      </p>
      <div className="m-0 text-[15px] leading-[1.35] font-semibold text-ink">{children}</div>
      {note ? <p className="m-0 mt-1.5 text-xs leading-[1.35] text-desc">{note}</p> : null}
    </div>
  );
}
