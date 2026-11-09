import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";

type Variant = "primary" | "secondary";

const BASE =
  "inline-flex items-center justify-center gap-2 font-semibold no-underline transition-colors";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-action text-white hover:bg-forest",
  secondary: "border border-watermark bg-white text-ink hover:bg-cream",
};

/** "md" is the home hero button, "header" the Join WMC button in the header. */
const SIZES = {
  md: "rounded-[5px] px-[25px] leading-[1.2] py-[15px] text-[15.5px]",
  header: "rounded-md px-[26px] py-[13px] text-[15px] leading-none",
} as const;

type Common = {
  variant?: Variant;
  size?: keyof typeof SIZES;
  className?: string;
  children: ReactNode;
};
type LinkProps = Omit<ComponentPropsWithoutRef<typeof Link>, "href" | "className" | "children">;
type ButtonProps = Omit<ComponentPropsWithoutRef<"button">, "className" | "children">;

/** Primary (green) or secondary (white, gold border) action. With `href` it is a locale-aware link. */
export function Button(
  props: (Common & { href: string } & LinkProps) | (Common & { href?: undefined } & ButtonProps),
) {
  if (props.href !== undefined) {
    const { variant = "primary", size = "md", className, children, href, ...rest } = props;
    return (
      <Link href={href} className={cx(BASE, SIZES[size], VARIANTS[variant], className)} {...rest}>
        {children}
      </Link>
    );
  }
  const { variant = "primary", size = "md", className, children, type = "button", ...rest } = props;
  const buttonProps: ButtonProps = rest;
  return (
    <button
      type={type}
      className={cx(BASE, SIZES[size], VARIANTS[variant], className)}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
