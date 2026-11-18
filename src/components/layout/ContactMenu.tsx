"use client";

import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CONTACT_MENU } from "@/lib/navigation";

/** Utility bar "Contact" dropdown (above 640px). Opens on hover, click or keyboard. */
export function ContactMenu() {
  const t = useTranslations();

  return (
    // Labelled, or Radix names it "Main" (English on /ml, and a second "Main" landmark).
    <NavigationMenu.Root
      aria-label={t(CONTACT_MENU.label)}
      delayDuration={0}
      className="relative hidden tablet:block"
    >
      <NavigationMenu.List className="m-0 flex list-none p-0">
        <NavigationMenu.Item className="relative">
          <NavigationMenu.Trigger className="tap block cursor-pointer border-0 bg-transparent py-[5px] text-[13px] leading-none font-medium text-mint hover:text-gold-light max-desktop:py-1.5 data-[state=open]:text-gold-light">
            {t(CONTACT_MENU.label)}
          </NavigationMenu.Trigger>
          <NavigationMenu.Content className="absolute top-full left-[-14px] max-desktop:right-[-14px] max-desktop:left-auto z-70 min-w-[220px] border border-t-2 border-gold-border border-t-kasavu bg-white py-2 shadow-dropdown">
            <ul className="m-0 list-none p-0">
              {CONTACT_MENU.links.map((link) => (
                <li key={link.label}>
                  <NavigationMenu.Link asChild>
                    <Link
                      href={link.href}
                      className="block px-4 py-2.5 text-sm leading-[1.2] max-nav:py-[13.5px] font-medium text-ink hover:bg-cream hover:text-action"
                    >
                      {t(link.label)}
                    </Link>
                  </NavigationMenu.Link>
                </li>
              ))}
            </ul>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
      </NavigationMenu.List>
    </NavigationMenu.Root>
  );
}
