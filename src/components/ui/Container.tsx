import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cx } from "@/lib/cx";

type ContainerProps<T extends ElementType> = {
  as?: T;
  /** "content" is 1200px (footer, text pages), "section" 1280px (home sections), "wide" 1600px (header). */
  size?: "content" | "section" | "wide";
} & Omit<ComponentPropsWithoutRef<T>, "as">;

const SIZES = {
  content: "max-w-[1200px] px-[clamp(20px,4vw,40px)]",
  section: "max-w-[1280px] px-5 tablet:px-6",
  wide: "max-w-[1600px] px-[clamp(20px,3vw,56px)]",
} as const;

/** Centred page width with the side gutter. 20px gutter on phones. */
export function Container<T extends ElementType = "div">({
  as,
  size = "content",
  className,
  ...rest
}: ContainerProps<T>) {
  const Tag: ElementType = as ?? "div";
  return <Tag className={cx("mx-auto w-full", SIZES[size], className)} {...rest} />;
}
