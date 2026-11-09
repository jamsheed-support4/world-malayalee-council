import { useTranslations } from "next-intl";
import { cx } from "@/lib/cx";

/**
 * Marks a value WMC has not supplied yet: "Need data from WMC" in red.
 * On dark backgrounds pass `onDark`: the text sits on a white chip so the red keeps its contrast.
 */
export function NeedData({ onDark = false, className }: { onDark?: boolean; className?: string }) {
  const t = useTranslations("Common");
  return (
    <span
      className={cx(
        "font-semibold text-need-data",
        onDark && "rounded-sm bg-white px-2 py-1 leading-none",
        className,
      )}
    >
      {t("needData")}
    </span>
  );
}
