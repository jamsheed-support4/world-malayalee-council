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
};

/**
 * The photo and name part of a leader or member card: photo on the left up to 620px, above the
 * text from 621px. The card frame is LEADER_CARD (and LeaderCard for a card that opens).
 */
export function PersonCardSummary({ image, name, sizes, before, after }: PersonCardSummaryProps) {
  return (
    <>
      <span className="grid aspect-[4/5] w-24 flex-none place-items-center overflow-hidden border-r-3 border-kasavu bg-portrait-bg min-[621px]:w-full min-[621px]:border-r-0 min-[621px]:border-b-3">
        {/* One placeholder for every missing photo: the initials, or nothing for an unknown holder. */}
        <Portrait
          image={image}
          name={name}
          alt=""
          sizes={sizes}
          initialsClass="text-[28px] leading-none text-gold-pale min-[621px]:text-[46px]"
        />
      </span>
      <span className="block min-w-0 flex-auto px-3 py-2.5 [overflow-wrap:anywhere] min-[621px]:px-[18px] min-[621px]:pt-4 min-[621px]:pb-3.5">
        {before}
        <span className="mt-1 mb-2 block font-display text-xl leading-[1.15] font-semibold text-forest min-[621px]:mt-1.5 min-[621px]:mb-2.5 min-[621px]:text-[22px]">
          {name ? <PersonName>{name}</PersonName> : <NeedData />}
        </span>
        {after}
      </span>
    </>
  );
}
