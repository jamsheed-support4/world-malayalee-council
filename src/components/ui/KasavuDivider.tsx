import { cx } from "@/lib/cx";

/** Kasavu sari border: gold rules around a zigzag band. Decorative. */
export function KasavuDivider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cx("border-y-3 border-kasavu bg-cream py-[3px] leading-none", className)}
    >
      <div className="bg-kasavu-zigzag h-3.5 w-full" />
    </div>
  );
}
