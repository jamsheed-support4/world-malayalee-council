"use client";

import { useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export type LeadershipFilterValue = "all" | "global" | "regional" | "provincial";

type LeadershipFilterProps = {
  /** Accessible name of the button group. */
  label: string;
  options: Array<{ value: LeadershipFilterValue; label: string }>;
  /** The sections, rendered on the server. Each level's blocks hide themselves with CSS. */
  children: ReactNode;
};

/**
 * "All Leadership" / Global / Regional / Provincial. The choice is set as `data-show` on the
 * wrapper (group `leaders`); blocks hide with `group-data-[show=…]/leaders:hidden`. Without
 * JavaScript everything stays visible.
 */
export function LeadershipFilter({ label, options, children }: LeadershipFilterProps) {
  const [show, setShow] = useState<LeadershipFilterValue>("all");
  return (
    <div data-show={show} className="group/leaders">
      <div
        role="group"
        aria-label={label}
        className="mb-8 inline-flex max-w-full flex-wrap gap-1 rounded-full bg-cream-warm p-1"
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={show === o.value}
            onClick={() => setShow(o.value)}
            className={cx(
              "cursor-pointer rounded-full border-0 px-[18px] py-2.5 text-sm max-nav:py-[15px] leading-none font-semibold whitespace-nowrap",
              show === o.value
                ? "bg-forest text-white"
                : "bg-transparent text-forest hover:bg-white",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
