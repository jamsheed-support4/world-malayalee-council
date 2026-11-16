"use client";

import * as Collapsible from "@radix-ui/react-collapsible";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { LEADER_CARD } from "./leader-card-style";

type LeaderCardProps = {
  /** Photo, role, name and pills: the button that opens the card. */
  summary: ReactNode;
  /** The role's By-Laws duty, shown when the card is open. */
  duty: ReactNode;
  footer: ReactNode;
  /** Extra classes on the card (the level's top border). */
  className?: string;
};

/** A Global Office Bearer card that opens to show the role's duties. */
export function LeaderCard({ summary, duty, footer, className }: LeaderCardProps) {
  return (
    <Collapsible.Root asChild>
      <article
        className={cx(
          LEADER_CARD,
          "transition-[translate,scale,box-shadow,border-color] duration-250 ease-[cubic-bezier(.22,1,.36,1)] hover:z-[2] hover:-translate-y-1 hover:scale-[1.035] hover:border-kasavu hover:shadow-[0_18px_36px_rgb(4_61_50/0.16)] motion-reduce:transition-none motion-reduce:hover:translate-none motion-reduce:hover:scale-none",
          className,
        )}
      >
        <Collapsible.Trigger className="flex w-full min-w-0 cursor-pointer items-center border-0 bg-transparent p-0 text-left font-[inherit] whitespace-normal min-[621px]:flex-col min-[621px]:items-stretch">
          {summary}
        </Collapsible.Trigger>
        <Collapsible.Content className="mx-[18px] border-t border-dashed border-gold-border pt-3 pb-3.5">
          {duty}
        </Collapsible.Content>
        {footer}
      </article>
    </Collapsible.Root>
  );
}
