import {
  Cormorant_Garamond,
  Manjari,
  Oswald,
  Source_Sans_3,
  Source_Serif_4,
} from "next/font/google";

// Display headings, card names, years.
export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

// UI, labels, buttons.
export const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

// Long-form editorial text. Not preloaded: it is only used further down the page.
export const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
  preload: false,
});

// Malayalam. It is the fallback in every font stack, so Malayalam glyphs always render in it.
// Not preloaded, so English pages don't download it; the browser fetches it when Malayalam text appears.
export const manjari = Manjari({
  subsets: ["malayalam", "latin"],
  weight: ["400", "700"],
  variable: "--font-manjari",
  display: "swap",
  preload: false,
});

// Header wordmark only.
export const oswald = Oswald({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-oswald",
  display: "swap",
});

export const fontVariables = [cormorant, sourceSans, sourceSerif, manjari, oswald]
  .map((font) => font.variable)
  .join(" ");
