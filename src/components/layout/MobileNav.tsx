"use client";

import * as Accordion from "@radix-ui/react-accordion";
import * as Collapsible from "@radix-ui/react-collapsible";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { MAIN_NAV } from "@/lib/navigation";
import { Chevron, useLinkText, type MenuArgs } from "./MegaMenu";

const ROW =
  "flex min-h-12 w-full items-center justify-between border-0 border-b border-rule-soft bg-transparent px-5 py-3.5 text-left text-base leading-none font-semibold text-ink hover:text-action";

const BAR =
  "block h-0.5 w-5 rounded-[1px] bg-current transition-[transform,opacity] duration-200 motion-reduce:transition-none";

/** Hamburger menu (900px and below): a panel under the header with tap-to-expand sections. */
export function MobileNav({ args, label }: { args: MenuArgs; label: string }) {
  const t = useTranslations();
  const text = useLinkText(args);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // The header reads this to stay expanded while the menu is open.
    const header = rootRef.current?.closest("header");
    header?.toggleAttribute("data-navopen", open);
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Focus inside the closing panel would be lost: return it to the menu button.
      if (rootRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
      setOpen(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (header && !header.contains(e.target as Node)) setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 901px)");
    const onWide = () => wide.matches && setOpen(false);

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <Collapsible.Root ref={rootRef} open={open} onOpenChange={setOpen} className="nav:hidden">
      <Collapsible.Trigger
        ref={triggerRef}
        data-menu-toggle=""
        aria-label={t(open ? "Shell.closeMenu" : "Shell.openMenu")}
        className="group inline-flex size-11 flex-none cursor-pointer items-center justify-center rounded-md border border-rule bg-white p-0 text-forest"
      >
        <span className="grid gap-[5px]">
          <span
            className={`${BAR} group-data-[state=open]:translate-y-[7px] group-data-[state=open]:rotate-45`}
          />
          <span className={`${BAR} group-data-[state=open]:opacity-0`} />
          <span
            className={`${BAR} group-data-[state=open]:-translate-y-[7px] group-data-[state=open]:-rotate-45`}
          />
        </span>
      </Collapsible.Trigger>

      <Collapsible.Content asChild>
        <nav
          aria-label={label}
          className="absolute top-full right-0 left-0 z-80 max-h-[calc(100dvh-150px)] overflow-y-auto border-t border-b-3 border-t-rule-soft border-b-kasavu bg-white pt-1 pb-2.5 shadow-panel"
        >
          <Accordion.Root type="single" collapsible>
            {MAIN_NAV.map((item) =>
              item.kind === "link" ? (
                <Link key={item.label} href={item.href} onClick={close} className={ROW}>
                  {t(item.label)}
                </Link>
              ) : (
                <Accordion.Item key={item.label} value={item.label}>
                  <Accordion.Header asChild>
                    <div>
                      <Accordion.Trigger className={`group ${ROW} cursor-pointer`}>
                        {t(item.label)}
                        <Chevron className="h-2 w-3 transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
                      </Accordion.Trigger>
                    </div>
                  </Accordion.Header>
                  <Accordion.Content className="border-b border-rule-soft bg-cream-soft px-5 pt-2 pb-3">
                    {item.columns.map((column) => (
                      <div key={column.heading} className="mb-2">
                        <p className="m-0 mb-1.5 text-xs leading-none font-bold tracking-[0.14em] text-gold-text uppercase">
                          {t(column.heading)}
                        </p>
                        {column.links.map((link) => (
                          <Link
                            key={link.label}
                            href={link.href}
                            onClick={close}
                            className="flex min-h-11 items-center py-2.5 text-[15px] leading-[1.3] font-semibold text-ink hover:text-action"
                          >
                            {text(link).label}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </Accordion.Content>
                </Accordion.Item>
              ),
            )}
          </Accordion.Root>
        </nav>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}
