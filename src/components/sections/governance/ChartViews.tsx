"use client";

import * as Tabs from "@radix-ui/react-tabs";
import type { ReactNode } from "react";

type ChartViewsProps = {
  label: string;
  structureLabel: string;
  decisionsLabel: string;
  structure: ReactNode;
  decisions: ReactNode;
};

const TRIGGER =
  "cursor-pointer rounded-full border-0 bg-transparent px-[18px] py-2.5 text-sm max-nav:py-[15px] leading-none font-semibold text-forest data-[state=active]:bg-forest data-[state=active]:text-white";

/** The organisation chart's two views: Structure and How decisions are made. */
export function ChartViews({
  label,
  structureLabel,
  decisionsLabel,
  structure,
  decisions,
}: ChartViewsProps) {
  return (
    <Tabs.Root defaultValue="structure">
      <Tabs.List
        aria-label={label}
        className="mb-6 inline-flex gap-1 rounded-full bg-toggle-bg p-1 print:hidden"
      >
        <Tabs.Trigger value="structure" className={TRIGGER}>
          {structureLabel}
        </Tabs.Trigger>
        <Tabs.Trigger value="decisions" className={TRIGGER}>
          {decisionsLabel}
        </Tabs.Trigger>
      </Tabs.List>
      {/* Both views stay in the page HTML (search and print); the inactive one is hidden. */}
      <Tabs.Content value="structure" forceMount className="data-[state=inactive]:hidden">
        {structure}
      </Tabs.Content>
      <Tabs.Content value="decisions" forceMount className="data-[state=inactive]:hidden">
        {decisions}
      </Tabs.Content>
    </Tabs.Root>
  );
}
