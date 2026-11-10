import type { ReactNode } from "react";
import { LocalText, NeedData, Portrait } from "@/components/ui";
import type { PictureRole, RoleList } from "@/lib/data";
import type { LocalizedText } from "@/lib/schemas/index.ts";
import { PersonName } from "../shared/Text";

export const H2 = "m-0 mb-3.5 font-display text-[28px] leading-[1.1] font-semibold text-forest";
export const ASIDE_H2 =
  "m-0 mb-1.5 font-display text-[22px] leading-[1.15] font-semibold text-forest";
export const BOX = "rounded-md border border-gold-border bg-white px-5 py-[18px]";
const ROLE =
  "m-0 mb-1 text-[10.5px] leading-[1.2] font-bold tracking-[0.14em] text-gold-muted uppercase";

function Name({ name, className }: { name: string | null; className: string }) {
  return name ? (
    <PersonName className={className}>{name}</PersonName>
  ) : (
    <span className={`${className} italic`}>
      <NeedData />
    </span>
  );
}

function PhotoBox({ person, size }: { person: PictureRole; size: "card" | "lead" | "small" }) {
  const box = {
    card: "mx-auto mb-3 aspect-[4/5] w-full max-w-[150px] rounded-md",
    lead: "aspect-[4/5] w-[78px] flex-none rounded-md",
    small: "aspect-[4/5] w-14 flex-none rounded",
  }[size];
  return (
    <span
      className={`relative grid place-items-center overflow-hidden border border-gold-border bg-portrait-bg ${box}`}
    >
      <Portrait
        image={person.image}
        name={person.name}
        alt={person.name ?? ""}
        sizes={size === "card" ? "150px" : "80px"}
        imgClassName="object-[center_18%]"
        initialsClass={
          size === "card" ? "text-[34px] text-gold-pale" : "text-lg leading-none text-gold-pale"
        }
      />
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

/** The provincial committee: the president's card first and larger, then the others. */
export function ProvinceCommittee({
  entries,
  leadNote,
}: {
  entries: PictureRole[];
  leadNote: string;
}) {
  const leadIndex = Math.max(
    0,
    entries.findIndex((e) => /^president/i.test(e.position.en)),
  );
  const lead = entries[leadIndex];
  const rest = entries.filter((_, i) => i !== leadIndex);
  if (!lead) return null;
  return (
    <div className="grid grid-cols-[minmax(260px,1.15fr)_minmax(0,2fr)] gap-4 max-[760px]:grid-cols-1">
      <div className="flex items-center gap-4 rounded-md border border-gold-border bg-cream-warm p-4">
        <PhotoBox person={lead} size="lead" />
        <div className="min-w-0">
          <p className={ROLE}>
            <LocalText text={lead.position} />
          </p>
          <p className="m-0 font-display text-[22px] leading-[1.15] font-semibold text-forest">
            <Name name={lead.name} className="" />
          </p>
          <p className="m-0 mt-1 text-[12.5px] leading-[1.35] text-muted">{leadNote}</p>
        </div>
      </div>
      {rest.length ? (
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3 p-0">
          {rest.map((e) => (
            <li
              key={e.roleId}
              className="flex items-center gap-3 rounded-md border border-gold-border bg-white p-3"
            >
              <PhotoBox person={e} size="small" />
              <div className="min-w-0">
                <p className={ROLE}>
                  <LocalText text={e.position} />
                </p>
                <p className="m-0 text-sm leading-[1.3] font-semibold text-ink">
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
          className={`border bg-white px-4 py-4 text-sm leading-normal text-muted ${dashed ? "border-dashed border-rule" : "rounded-md border-gold-border"}`}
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
    <div className="min-w-0 rounded-md border border-gold-border bg-white p-4">
      <p className="m-0 mb-2 text-[10.5px] leading-none font-bold tracking-[0.16em] text-gold-text uppercase">
        {label}
      </p>
      <div className="m-0 text-[15px] leading-[1.35] font-semibold text-ink">{children}</div>
      {note ? <p className="m-0 mt-1.5 text-xs leading-[1.35] text-desc">{note}</p> : null}
    </div>
  );
}
