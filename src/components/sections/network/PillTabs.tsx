"use client";

import * as Tabs from "@radix-ui/react-tabs";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

type Tab = { id: string; label: string; content: ReactNode };

/**
 * Pill-shaped tabs. Panels are rendered on the server and passed in.
 * "outline": separate bordered pills (directory). "track": pills on a beige track (forum levels).
 */
export function PillTabs({
  label,
  tabs,
  variant = "outline",
}: {
  label: string;
  tabs: Tab[];
  variant?: "outline" | "track";
}) {
  return (
    <Tabs.Root defaultValue={tabs[0]?.id}>
      <Tabs.List
        aria-label={label}
        className={cx(
          "mb-[18px] flex flex-wrap items-center",
          variant === "outline"
            ? "gap-1.5"
            : "mb-6 inline-flex gap-1 rounded-full bg-toggle-bg p-1",
        )}
      >
        {tabs.map((tab) => (
          <Tabs.Trigger
            key={tab.id}
            value={tab.id}
            className={cx(
              "cursor-pointer rounded-full px-[18px] py-2.5 text-sm leading-none font-semibold whitespace-nowrap max-nav:py-[15px]",
              variant === "outline"
                ? "border border-gold-border bg-white text-forest hover:border-kasavu data-[state=active]:border-forest data-[state=active]:bg-forest data-[state=active]:text-white"
                : "border-0 bg-transparent text-forest data-[state=active]:bg-forest data-[state=active]:text-white",
            )}
          >
            {tab.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map((tab) => (
        <Tabs.Content
          key={tab.id}
          value={tab.id}
          forceMount
          className="data-[state=inactive]:hidden"
        >
          {tab.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
