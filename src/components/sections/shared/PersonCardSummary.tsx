import type { ReactNode } from "react";
import { NeedData, Portrait } from "@/components/ui";
import type { ImageInfo } from "@/lib/schemas/index.ts";
import { PersonName } from "./Text";

type PersonCardSummaryProps = {
  image: ImageInfo | null;
  /** null: unknown, shown as <NeedData />. */
  name: string | null;
  /** Portrait `sizes` for the card's width in its grid. */
  sizes: string;
  /** Lines above the name (level badge, designations). */
  before?: ReactNode;
  /** Lines below the name (title, notes, pills). */
  after?: ReactNode;
  /**
   * "leader": photo on the left up to 620px, above the text from 621px (Global Leadership).
   * "member": photo always above the text, for narrow cards in a row (forum Members). The name
   * keeps two lines' height, so the lines after it start level across a row, and the text
   * column fills the card so its last line can sit at the bottom (`mt-auto`).
   */
  variant?: "leader" | "member";
};

const STYLE = {
  leader: {
    photo:
      "grid aspect-[4/5] w-24 flex-none place-items-center overflow-hidden border-r-3 border-kasavu bg-portrait-bg min-[621px]:w-full min-[621px]:border-r-0 min-[621px]:border-b-3",
    initials: "text-[28px] leading-none text-gold-pale min-[621px]:text-[46px]",
    text: "block min-w-0 flex-auto px-3 py-2.5 [overflow-wrap:anywhere] min-[621px]:px-[18px] min-[621px]:pt-4 min-[621px]:pb-3.5",
    name: "mt-1 mb-2 block font-display text-xl leading-[1.15] font-semibold text-forest min-[621px]:mt-1.5 min-[621px]:mb-2.5 min-[621px]:text-[22px]",
  },
  member: {
    photo:
      "relative grid aspect-[4/5] w-full flex-none place-items-center overflow-hidden border-b-3 border-kasavu bg-portrait-bg [&>picture]:absolute [&>picture]:inset-0",
    initials: "text-[34px] leading-none text-gold-pale min-[641px]:text-[44px]",
    text: "flex min-w-0 flex-auto flex-col px-3 pt-3 pb-3.5 [overflow-wrap:anywhere] min-[641px]:px-4 min-[641px]:pt-3.5 min-[641px]:pb-4",
    name: "mt-1 mb-1.5 block min-h-[2.3em] font-display text-[17px] leading-[1.15] font-semibold text-forest min-[641px]:text-xl min-[1100px]:text-[21px]",
  },
} as const;

/**
 * The photo and name part of a leader or member card. The card frame is LEADER_CARD (and
 * LeaderCard for a card that opens).
 */
export function PersonCardSummary({
  image,
  name,
  sizes,
  before,
  after,
  variant = "leader",
}: PersonCardSummaryProps) {
  const s = STYLE[variant];
  return (
    <>
      <span className={s.photo}>
        {/* One placeholder for every missing photo: the initials, or nothing for an unknown holder. */}
        <Portrait image={image} name={name} alt="" sizes={sizes} initialsClass={s.initials} />
      </span>
      <span className={s.text}>
        {before}
        <span className={s.name}>{name ? <PersonName>{name}</PersonName> : <NeedData />}</span>
        {after}
      </span>
    </>
  );
}
