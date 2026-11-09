import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Eyebrow } from "./Eyebrow";

type SectionHeadingProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Intro paragraph under the heading. */
  children?: ReactNode;
  as?: "h1" | "h2";
  /** "light" for dark green sections. */
  tone?: "dark" | "light";
  id?: string;
  className?: string;
};

/** Eyebrow, Cormorant heading and optional intro, as used by the home sections. */
export function SectionHeading({
  eyebrow,
  title,
  children,
  as: Tag = "h2",
  tone = "dark",
  id,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cx("min-w-0", className)}>
      {eyebrow ? (
        <Eyebrow tone={tone === "dark" ? "gold" : "light"} className="mb-3">
          {eyebrow}
        </Eyebrow>
      ) : null}
      <Tag
        id={id}
        className={cx(
          "m-0 mb-3 font-display text-[clamp(30px,4.4vw,48px)] leading-[1.04] font-semibold max-tablet:mb-3.5",
          tone === "dark" ? "text-utility" : "text-white",
        )}
      >
        {title}
      </Tag>
      {children ? (
        <p
          className={cx(
            "m-0 max-w-[62ch] font-serif text-lg leading-[1.62]",
            tone === "dark" ? "text-body" : "text-mint",
          )}
        >
          {children}
        </p>
      ) : null}
    </div>
  );
}
