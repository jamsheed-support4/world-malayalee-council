/** Text for matching: lower case, no accents or punctuation, single spaces. */
export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Same matching as the reference: whole term, prefix, or (4+ letters) anywhere in a term. */
export const hit = (terms: string[], q: string) =>
  terms.some((t) => t === q || t.startsWith(q) || (q.length > 3 && t.includes(q)));
