import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { EnquiryDialog } from "@/components/forms/EnquiryDialog";
import { SystemTextsProvider } from "@/components/sections/legal/SystemTexts";
import {
  getImage,
  getPopularPages,
  getProjectCount,
  getRegions,
  getSiteContact,
  getSystemPage,
} from "@/lib/data";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { UtilityBar } from "./UtilityBar";

/** Utility bar, header, page content and footer, shared by every page. */
export async function SiteShell({ children }: { children: ReactNode }) {
  const [t, contact, regions, projectCount, logo, logoIcon, serverError, popular] =
    await Promise.all([
      getTranslations("Shell"),
      getSiteContact(),
      getRegions(),
      getProjectCount(),
      getImage("assets/opt/wmc-logo.webp"),
      getImage("assets/wmc-logo-icon.png"),
      getSystemPage("500"),
      getPopularPages(),
    ]);
  if (!logo || !logoIcon) throw new Error("Logo images missing: run pnpm images");

  return (
    <SystemTextsProvider value={{ serverError, popular }}>
      <a
        href="#main"
        className="sr-only z-100 bg-forest px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t("skipToContent")}
      </a>
      <UtilityBar contact={contact} />
      <Header args={{ projectCount }} logo={logoIcon} />
      <main id="main" tabIndex={-1} data-pagefind-body className="outline-none">
        {children}
      </main>
      <Footer contact={contact} regions={regions} logo={logo} />
      <EnquiryDialog helpdesk={contact.emails.helpdesk} />
    </SystemTextsProvider>
  );
}
