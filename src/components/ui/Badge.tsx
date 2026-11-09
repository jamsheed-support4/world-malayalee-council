import { useTranslations } from "next-intl";
import { cx } from "@/lib/cx";
import type { ProvinceStatus } from "@/lib/schemas/network.ts";

const STYLES: Record<ProvinceStatus, string> = {
  Active: "bg-status-active-bg text-moss",
  Inactive: "bg-status-inactive-bg text-muted",
  "Under formation": "bg-status-forming-bg text-status-forming",
  Proposed: "bg-status-proposed-bg text-status-proposed",
};

const LABELS = {
  Active: "Common.active",
  Inactive: "GlobalNetwork.inactive",
  "Under formation": "Common.underFormation",
  Proposed: "GlobalNetwork.proposed",
} as const satisfies Record<ProvinceStatus, string>;

/** Province status pill: Active, Inactive, Under formation or Proposed. */
export function Badge({ status, className }: { status: ProvinceStatus; className?: string }) {
  const t = useTranslations();
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-[9px] py-[5px] text-[11px] leading-none font-bold whitespace-nowrap",
        STYLES[status],
        className,
      )}
    >
      {t(LABELS[status])}
    </span>
  );
}
