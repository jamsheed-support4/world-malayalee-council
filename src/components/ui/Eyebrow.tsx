import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cx } from "@/lib/cx";

type EyebrowProps<T extends ElementType> = {
  as?: T;
  /** "gold" on light backgrounds, "light" on dark green. */
  tone?: "gold" | "light";
} & Omit<ComponentPropsWithoutRef<T>, "as">;

/** Small uppercase label above a heading or menu column. */
export function Eyebrow<T extends ElementType = "p">({
  as,
  tone = "gold",
  className,
  ...rest
}: EyebrowProps<T>) {
  const Tag: ElementType = as ?? "p";
  return (
    <Tag
      className={cx(
        "m-0 text-xs leading-none font-bold tracking-[0.16em] uppercase",
        tone === "gold" ? "text-gold-text" : "text-foot-gold",
        className,
      )}
      {...rest}
    />
  );
}
