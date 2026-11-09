import "./globals.css";
import { fontVariables } from "./fonts";
import en from "@/messages/en.json";

// Static 404.html for unknown URLs. The full page from WMC Legal.dc.html (#lg-404) replaces this later.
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
