import "../globals.css";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/layout";
import { ShellMessages } from "@/i18n/client-messages";
import { routing } from "@/i18n/routing";
import { fontVariables } from "../fonts";

export const dynamicParams = false;

/** The reference's favicon is the WMC logo. */
export const metadata: Metadata = {
  icons: { icon: { url: "/images/logos/wmc-logo-128.webp", type: "image/webp" } },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <ShellMessages>
          <SiteShell>{children}</SiteShell>
        </ShellMessages>
      </body>
    </html>
  );
}
