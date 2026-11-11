import type { Article } from "@/lib/schemas/index.ts";

/** Reading time as the reference counts it: 200 words a minute, at least one. */
export const readingMinutes = (article: Article) => Math.max(1, Math.round(article.words / 200));

/** The first paragraph cut to about 190 characters at a word break, as the cards show it. */
export function articleSummary(article: Article): string {
  const first = article.blocks.find((b) => b.type === "p")?.text ?? "";
  return `${first.slice(0, 190).replace(/\s+\S*$/, "")}…`;
}

/** Message key of an article kind ("Poem" → "kindPoem"). */
export const kindKey = (kind: Article["kind"]) => `kind${kind}` as const;

/** Kind badge and the language the piece is written in. */
export function ArticleMeta({ kind, lang }: { kind: string; lang: "en" | "ml" }) {
  return (
    <span className="flex w-full items-center justify-between gap-2.5">
      <span className="bg-forum-bg px-2 py-[5px] text-[10.5px] leading-none font-bold tracking-[0.12em] text-forum uppercase">
        {kind}
      </span>
      <LanguageName lang={lang} className="text-xs leading-[1.3] font-semibold text-gold-muted" />
    </span>
  );
}

/** "English" or "മലയാളം", each in its own script (as the reference labels them). */
export function LanguageName({ lang, className }: { lang: "en" | "ml"; className?: string }) {
  return (
    <span lang={lang} className={className}>
      {lang === "ml" ? "മലയാളം" : "English"}
    </span>
  );
}
