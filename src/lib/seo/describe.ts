/**
 * A meta description from page text: the whole text when it is short, otherwise cut at the
 * last full word before 160 characters. `{needData}` tokens are left out.
 */
export function describe(text: string, max = 160): string {
  const clean = text
    .replace(/\s*\{needData\}\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:·\s]+$/, "")}…`;
}
