/**
 * Name of the pre-rendered image of a Malayalam word (see <MlWord> and scripts/ml-glyphs.ts):
 * an FNV-1a hash of the weight, display size, line height and text, so the component and the
 * script agree without a shared list.
 */
export function mlGlyphKey(
  text: string,
  weight: number,
  size: number,
  lineHeight: number | null,
): string {
  let h = 0x811c9dc5;
  for (const ch of `${weight}|${size}|${lineHeight ?? ""}|${text}`) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}
