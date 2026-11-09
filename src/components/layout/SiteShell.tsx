import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { getProjectCount, getRegions, getSiteContact } from "@/lib/data";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { UtilityBar } from "./UtilityBar";

/** Utility bar, header, page content and footer, shared by every page. */
export async function SiteShell({ children }: { children: ReactNode }) {
  const [t, contact, regions, projectCount] = await Promise.all([
    getTranslations("Shell"),
    getSiteContact(),
    getRegions(),
    getProjectCount(),
  ]);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-100 bg-forest px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t("skipToContent")}
      </a>
      <UtilityBar contact={contact} />
      <Header args={{ projectCount }} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer contact={contact} regions={regions} />
    </>
  );
}
