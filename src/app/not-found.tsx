import "./globals.css";
import { fontVariables } from "./fonts";
import en from "@/messages/en.json";

// Paths outside a locale only. The static export replaces this 404.html with the full English
// page from src/app/[locale]/404 (scripts/export-default-locale.mjs), and paths inside a locale
// use src/app/[locale]/not-found.tsx. Next renders this boundary with every page, so it must
// not call setRequestLocale or render the site shell (that switched /ml pages to English).
export default function NotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <main className="mx-auto max-w-3xl px-6 py-24">
          <p className="text-xs font-semibold tracking-[0.16em] text-gold-text uppercase">
            {en.NotFound.kicker}
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-forest">
            {en.NotFound.title}
          </h1>
        </main>
      </body>
    </html>
  );
}
