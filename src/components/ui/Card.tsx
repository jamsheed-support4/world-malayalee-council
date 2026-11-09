import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cx } from "@/lib/cx";

type CardProps<T extends ElementType> = {
  as?: T;
  /** Gold top border width: 3px or 4px. */
  top?: 3 | 4;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

/** White card with a 1px gold border and a kasavu gold top border. Square corners. */
export function Card<T extends ElementType = "article">({
  as,
  top = 3,
  className,
  ...rest
}: CardProps<T>) {
  const Tag: ElementType = as ?? "article";
  return (
    <Tag
      className={cx(
        "min-w-0 border border-gold-border border-t-kasavu bg-white",
        top === 4 ? "border-t-4" : "border-t-3",
        className,
      )}
      {...rest}
    />
  );
}
