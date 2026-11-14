import type { ReactNode } from "react";
import { LocalText, NeedData, Portrait } from "@/components/ui";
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

function PhotoBox({ person, size }: { person: PictureRole; size: "card" | "lead" | "small" }) {
  const box = {
    card: "mx-auto mb-3 w-full max-w-[150px]",
    lead: "w-[78px] flex-none",
    small: "w-14 flex-none",
  }[size];
  const icon = { card: "size-[34px]", lead: "size-[26px]", small: "size-5" }[size];
  return (
    <span
      className={`relative grid aspect-[4/5] place-items-center overflow-hidden border border-gold-border bg-pick-hover ${box}`}
    >
      {person.image ? (
        <Portrait
          image={person.image}
          name={person.name}
          alt={person.name ?? ""}
          sizes={size === "card" ? "150px" : "80px"}
          imgClassName="object-[center_18%]"
          initialsClass=""
        />
      ) : (
        <PersonIcon className={icon} />
      )}
    </span>
  );
}

/** Photo cards of a committee: role, name and, when given, province. */
export function CommitteeCards({ entries }: { entries: PictureRole[] }) {
  return (
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-[18px] p-0 max-[900px]:grid-cols-2 max-[520px]:grid-cols-1">
      {entries.map((e) => (
        <li key={e.roleId} className="text-center">
          <PhotoBox person={e} size="card" />
          <p className={ROLE}>
            <LocalText text={e.position} />
          </p>
          <p className="m-0 text-[15px] leading-[1.35] font-semibold text-ink">
            <Name name={e.name} className="" />
          </p>
          {e.place ? (
            <p className="m-0 mt-[3px] text-xs leading-[1.35] font-medium text-gold-muted">
              <LocalText text={e.place} />
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

const PC_CARD =
  "flex min-w-0 items-center border border-l-3 border-gold-border border-l-kasavu bg-stripe";
const PC_ROLE =
  "m-0 mb-1.5 text-[10.5px] leading-none font-bold tracking-[0.16em] text-gold-text-strong uppercase";

/**
 * The provincial committee as the reference lays it out: the president's card on the left,
 * the others in a grid of equal cards on the right (two columns at 761–900px, one below).
 */
export function ProvinceCommittee({
  entries,
  leadNote,
}: {
  entries: PictureRole[];
  leadNote: string;
}) {
  const leadIndex = Math.max(
    0,
    entries.findIndex((e) => /^president$/i.test(e.position.en.trim())),
  );
  const lead = entries[leadIndex];
  const rest = entries.filter((_, i) => i !== leadIndex);
  if (!lead) return null;
  return (
    <div className="grid grid-cols-[minmax(260px,1.15fr)_minmax(0,2fr)] items-stretch gap-3 max-[900px]:grid-cols-2 max-[760px]:grid-cols-1">
      <div className={`${PC_CARD} gap-3.5 p-3.5`}>
        <PhotoBox person={lead} size="lead" />
        <div className="min-w-0">
          <p className={PC_ROLE}>
            <LocalText text={lead.position} />
          </p>
          <p className="m-0 mb-1 text-[17px] leading-[1.3] font-semibold text-ink">
            <Name name={lead.name} className="" />
          </p>
          <p className="m-0 text-[12.5px] leading-[1.4] text-pick-meta">{leadNote}</p>
        </div>
      </div>
      {rest.length ? (
        <ul className="m-0 grid list-none auto-rows-fr grid-cols-[repeat(auto-fit,minmax(140px,1fr))] content-stretch gap-3 p-0">
          {rest.map((e) => (
            <li key={e.roleId} className={`${PC_CARD} gap-3 px-3.5 py-3`}>
              <PhotoBox person={e} size="small" />
              <div className="min-w-0">
                <p className={PC_ROLE}>
                  <LocalText text={e.position} />
                </p>
                <p className="m-0 text-[14.5px] leading-[1.3] font-semibold text-ink [overflow-wrap:anywhere]">
                  <Name name={e.name} className="" />
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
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
