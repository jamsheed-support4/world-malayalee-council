"use client";

import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { MAIN_NAV, type NavLink } from "@/lib/navigation";

export type MenuArgs = { projectCount: number };

/** Top-level link and trigger style: gold underline on hover and when open. */
const TOP =
  "flex items-center gap-1.5 whitespace-nowrap border-0 border-b-2 border-transparent bg-transparent pt-3 pb-2.5 text-ink hover:border-kasavu hover:text-action data-[state=open]:border-kasavu data-[state=open]:text-action navwrap:pt-[11px] navwrap:pb-[9px]";

export function Chevron({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 10 6"
      className={cx("h-1.5 w-[9px] text-gold-text", className)}
    >
      <path
        d="M1 1l4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Label and optional description for a menu link, with message arguments filled in. */
export function useLinkText(args: MenuArgs) {
  const t = useTranslations();
  return (link: NavLink) => ({
    label: t(link.label),
    description: link.description
      ? t(link.description, link.descriptionArg ? { count: args[link.descriptionArg] } : {})
      : null,
  });
}

/** Pointer must rest this long on a menu item before its panel opens (hover intent), so
 *  passing over the menu on the way somewhere else doesn't flash panels open. */
const OPEN_DELAY_MS = 120;

/** Desktop main menu (above 900px). Panels open on hover, click and keyboard (Radix). */
export function MegaMenu({ args, label }: { args: MenuArgs; label: string }) {
  const t = useTranslations();
  const text = useLinkText(args);

  return (
    <NavigationMenu.Root
      aria-label={label}
      delayDuration={OPEN_DELAY_MS}
      className="relative ml-[clamp(20px,2.4vw,40px)] hidden min-w-0 flex-auto justify-center nav:flex navwrap:order-3 navwrap:mt-1.5 navwrap:ml-0 navwrap:w-full navwrap:basis-full navwrap:border-t navwrap:border-rule-soft desktop-row:min-w-max"
    >
      <NavigationMenu.List className="m-0 flex list-none flex-nowrap items-center gap-x-[clamp(16px,1.6vw,30px)] p-0 text-[clamp(14px,1.05vw,16px)] leading-none font-semibold navwrap:justify-center navwrap:gap-x-[clamp(22px,3.4vw,40px)]">
        {MAIN_NAV.map((item) =>
          item.kind === "link" ? (
            <NavigationMenu.Item key={item.label}>
              <NavigationMenu.Link asChild>
                <Link href={item.href} className={TOP}>
                  {t(item.label)}
                </Link>
              </NavigationMenu.Link>
            </NavigationMenu.Item>
          ) : (
            <NavigationMenu.Item key={item.label} className="static desktop-row:relative">
              <NavigationMenu.Trigger className={cx(TOP, "cursor-pointer")}>
                {t(item.label)}
                <Chevron />
              </NavigationMenu.Trigger>
              <NavigationMenu.Content
                className={cx(
                  "absolute top-full z-60 grid max-w-[calc(100vw-32px)] gap-x-[18px] gap-y-3 rounded-b-[10px] border border-t-3 border-gold-border border-t-kasavu bg-white px-3.5 py-[18px] shadow-mega navwrap:left-1/2 navwrap:-translate-x-1/2",
                  item.columns.length === 3 ? "w-[700px] grid-cols-3" : "w-[520px] grid-cols-2",
                  item.align === "left" ? "desktop-row:left-[-18px]" : "desktop-row:right-[-18px]",
                )}
              >
                {item.columns.map((column) => (
                  <div key={column.heading} className="flex min-w-0 flex-col gap-0.5">
                    <p className="m-0 mb-1.5 px-2.5 text-[11px] leading-none font-bold tracking-[0.14em] text-gold-text uppercase">
                      {t(column.heading)}
                    </p>
                    {column.links.map((link) => {
                      const { label: linkLabel, description } = text(link);
                      return (
                        <NavigationMenu.Link key={link.label} asChild>
                          <Link
                            href={link.href}
                            className="block rounded-md px-2.5 py-2 text-sm leading-[1.3] font-semibold text-ink hover:bg-cream-warm hover:text-action"
                          >
                            {linkLabel}
                            {description ? (
                              <span className="mt-0.5 block text-[12.5px] leading-[1.35] font-normal text-desc">
                                {description}
                              </span>
                            ) : null}
                          </Link>
                        </NavigationMenu.Link>
                      );
                    })}
                  </div>
                ))}
              </NavigationMenu.Content>
            </NavigationMenu.Item>
          ),
        )}
      </NavigationMenu.List>
    </NavigationMenu.Root>
  );
}
