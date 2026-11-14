import { mlGlyphKey } from "@/lib/ml-glyph-key";

type MlWordProps = {
  /** The Malayalam text, as it shows on Malayalam pages. */
  text: string;
  /** Font weight the surrounding element sets (the watermarks and labels are bold). */
  weight?: number;
  /** Font size it is shown at, in px (the largest, for a size that varies); sets the image resolution. */
  size: number;
  /**
   * Line height of the surrounding element as a multiple of the font size. Needed for small
   * labels: at small sizes the browser rounds the font's metrics, so the word is placed as
   * measured at this exact size and line height. Large watermarks leave it out.
   */
  lineHeight?: number;
};

/**
 * Malayalam words that English pages show (watermarks, the language switch, the footer
 * name). On Malayalam pages it is the text itself. On English pages the text is kept for
 * screen readers in a system font and the word is painted from an image of the same word in
 * Manjari, so English pages never download the Manjari font (globals.css, `.mlw-*`).
 * Place it inside the element that sets the font size, weight, line height and colour, and
 * give that element the class `mlw-host` (so English pages don't load Manjari for it).
 * The images come from `pnpm ml-glyphs`; `pnpm build` fails when one is missing.
 */
export function MlWord({ text, weight = 700, size, lineHeight }: MlWordProps) {
  return (
    <>
      <span className="mlw-text">{text}</span>
      <span
        aria-hidden="true"
        className={`mlw-img mlw-${mlGlyphKey(text, weight, size, lineHeight ?? null)}`}
        data-mlw={text}
        data-mlw-weight={weight}
        data-mlw-size={size}
        data-mlw-lh={lineHeight ?? ""}
      />
    </>
  );
}
