import { useTranslations } from "next-intl";
import { LocalText } from "@/components/ui";
import { cx } from "@/lib/cx";
import type { LocalizedText } from "@/lib/schemas/index.ts";

/** The green "WMC announcement" label on WMC's own news (never on press coverage). */
export function AnnouncementBadge({ size = "md" }: { size?: "sm" | "md" }) {
  const t = useTranslations("News");
  return (
    <span
      className={cx(
        "inline-block flex-none rounded-sm bg-action leading-none font-bold whitespace-nowrap text-white",
        size === "sm" ? "px-[7px] py-1 text-[10.5px]" : "px-2 py-[5px] text-[11px]",
      )}
    >
      {t("wmcAnnouncement")}
    </span>
  );
}

const PILL =
  "inline-flex flex-none items-center rounded-full px-2 py-1 text-[11px] leading-none font-semibold whitespace-nowrap";

/** Region, type and (when set) forum pills of a news item. */
export function NewsPills({
  region,
  type,
  forum = null,
  className,
}: {
  region: LocalizedText;
  type: LocalizedText;
  forum?: LocalizedText | null;
  className?: string;
}) {
  return (
    <p className={cx("m-0 flex flex-wrap items-center gap-1.5", className)}>
      <span className={cx(PILL, "bg-mint text-forest")}>
        <LocalText text={region} />
      </span>
      <span className={cx(PILL, "bg-note-bg text-gold-muted")}>
        <LocalText text={type} />
      </span>
      {forum ? (
        <span className={cx(PILL, "bg-forum-bg text-forum")}>
          <LocalText text={forum} />
        </span>
      ) : null}
    </p>
  );
}
