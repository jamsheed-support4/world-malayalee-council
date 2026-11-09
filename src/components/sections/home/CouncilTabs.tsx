"use client";

import * as Tabs from "@radix-ui/react-tabs";
import type { ReactNode } from "react";

type Group = { id: string; label: string; content: ReactNode };

/**
 * "All" plus one tab per group. Groups are rendered on the server and passed in;
 * only the active panel is mounted, so each portrait is in the page once.
 */
export function CouncilTabs({
  label,
  allLabel,
  groups,
}: {
  label: string;
  allLabel: string;
  groups: Group[];
}) {
  const tabs = [{ id: "all", label: allLabel }, ...groups];
  return (
    <Tabs.Root defaultValue="all">
      <Tabs.List aria-label={label} className="mb-10 flex flex-wrap gap-1 border-b border-line">
        {tabs.map((tab) => (
          <Tabs.Trigger
            key={tab.id}
            value={tab.id}
            className="relative cursor-pointer border-0 bg-transparent px-4 pt-3 pb-3.5 text-[15px] leading-none font-semibold text-ink-deep hover:text-pink data-[state=active]:after:absolute data-[state=active]:after:inset-x-0 data-[state=active]:after:-bottom-px data-[state=active]:after:h-[3px] data-[state=active]:after:bg-pink"
          >
            {tab.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      <Tabs.Content value="all" className="outline-none">
        {groups.map((g) => (
          <div key={g.id}>{g.content}</div>
        ))}
      </Tabs.Content>
      {groups.map((g) => (
        <Tabs.Content key={g.id} value={g.id} className="outline-none">
          {g.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
