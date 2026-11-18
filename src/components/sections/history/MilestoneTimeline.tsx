"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import type { LocalizedText, Milestone } from "@/lib/schemas/index.ts";
import { PrecisionValue } from "../shared/Precision";

export type MilestoneItem = Pick<
  Milestone,
  "id" | "date" | "precision" | "category" | "title" | "text" | "source"
>;

export type CategoryItem = { slug: string; name: LocalizedText };

/** The milestones timeline with its category chips. */
export function MilestoneTimeline({
  milestones,
  categories,
}: {
  milestones: MilestoneItem[];
  categories: CategoryItem[];
}) {
  const t = useTranslations("HistoryPage");
  const th = useTranslations("History");
  const tc = useTranslations("Common");
  const thome = useTranslations("Home");
  const [category, setCategory] = useState("");
  const names = new Map(categories.map((c) => [c.slug, c.name]));
  const shown = milestones.filter((m) => !category || m.category === category);

  const chips = [
    { slug: "", label: thome("all"), count: milestones.length },
    ...categories.map((c) => ({
      slug: c.slug,
      label: <LocalText text={c.name} />,
      count: milestones.filter((m) => m.category === c.slug).length,
    })),
  ];

  return (
    <>
      <div role="group" aria-label={t("categories")} className="mb-2.5 flex flex-wrap gap-1.5">
        {chips.map((c) => {
          const on = c.slug === category;
          return (
            <button
              key={c.slug || "all"}
              type="button"
              aria-pressed={on}
              onClick={() => setCategory(c.slug)}
              className={cx(
                "cursor-pointer rounded-full border px-[13px] py-2 text-[13px] max-nav:py-[14.5px] leading-none font-semibold whitespace-nowrap",
                on
                  ? "border-forest bg-forest text-white"
                  : "border-chip-line-soft bg-white text-forest hover:border-forest",
              )}
            >
              {c.label} · {c.count}
            </button>
          );
        })}
      </div>
      <p className="m-0 mb-6 max-w-[80ch] text-[13.5px] leading-[1.55] text-muted">
        {th("milestonesAreMeaningfulFirstsMajor")}
      </p>
      {shown.length === 0 ? (
        <p className="m-0 mb-6 border border-dashed border-rule bg-white p-4 text-[14.5px] leading-[1.55] text-muted">
          {t("noMilestones")}
        </p>
      ) : null}
      <ol className="relative m-0 mb-10 list-none p-0 pl-[30px]">
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-1.5 w-2.5 bg-[linear-gradient(to_right,var(--color-kasavu)_0_5px,var(--color-cream)_5px_7px,var(--color-kasavu)_7px_8px,transparent_8px)]"
        />
        {shown.map((m) => {
          const cat = names.get(m.category);
          return (
            <li key={m.id} className="relative pb-[26px] pl-[18px]">
              <span
                aria-hidden="true"
                className="absolute top-1 -left-[30px] size-[22px] rounded-full border-3 border-kasavu bg-cream"
              />
              <p className="m-0 mb-1 flex flex-wrap items-center gap-2">
                <strong className="text-sm leading-none font-bold whitespace-nowrap text-gold-text">
                  <LocalText text={m.date} />
                </strong>
                <span className="text-[11.5px] leading-none font-medium whitespace-nowrap text-meta">
                  {tc("precision")} <PrecisionValue value={m.precision} />
                </span>
                {cat ? (
                  <span className="rounded-full bg-mint px-2 py-1 text-[11px] leading-none font-semibold whitespace-nowrap text-forest">
                    <LocalText text={cat} />
                  </span>
                ) : null}
              </p>
              <Link
                href={`/history/milestones/${m.id}`}
                className="tap block font-display text-2xl leading-[1.2] font-semibold text-forest no-underline hover:text-gold-text hover:underline"
              >
                <LocalText text={m.title} />
              </Link>
              <p className="m-0 my-1 font-serif text-[15px] leading-[1.6] text-body">
                <LocalText text={m.text} />
              </p>
              {m.source ? (
                <p className="m-0 text-xs leading-[1.45] font-medium text-desc">
                  {tc("source")} <LocalText text={m.source} />
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </>
  );
}
