"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export type ContentsItem = { id: string; num: string; title: ReactNode };

/** An article counts as current once its top is this close to the top of the window. */
const ACTIVE_LINE = 160;

/**
 * Old links used upper-case anchors (#art-IV-s-II); the ids are lower-case now.
 * Rewrites the hash and scrolls to the article or section.
 */
function fixHashCase() {
  const hash = window.location.hash;
  if (!/^#art-/i.test(hash) || hash === hash.toLowerCase()) return;
  const id = hash.slice(1).toLowerCase();
  history.replaceState(null, "", `#${id}`);
  document.getElementById(id)?.scrollIntoView();
}

/**
 * The By-Laws reader's sidebar (search and contents) and reading-progress bar. The text itself
 * is rendered on the server and passed in as `children`; search hides articles that don't match.
 */
export function ReaderTools({ items, children }: { items: ContentsItem[]; children: ReactNode }) {
  const t = useTranslations("ByLawsPage");
  const textRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState<Set<string> | null>(null);
  const [active, setActive] = useState(items[0]?.id ?? "");
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fixHashCase();
    window.addEventListener("hashchange", fixHashCase);
    return () => window.removeEventListener("hashchange", fixHashCase);
  }, []);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const root = document.documentElement;
        const max = root.scrollHeight - window.innerHeight;
        const share = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        barRef.current?.style.setProperty("transform", `scaleX(${share})`);
        let current = "";
        for (const el of textRef.current?.querySelectorAll<HTMLElement>("[data-art]") ?? []) {
          if (!el.hidden && el.getBoundingClientRect().top < ACTIVE_LINE) current = el.id;
        }
        if (current) setActive(current);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  /** Shows only the articles whose text contains the query. */
  const search = (value: string) => {
    setQuery(value);
    const q = value.trim().toLowerCase();
    const matched = new Set<string>();
    for (const el of textRef.current?.querySelectorAll<HTMLElement>("[data-art]") ?? []) {
      const hit = !q || (el.textContent ?? "").toLowerCase().includes(q);
      el.hidden = !hit;
      if (hit) matched.add(el.id);
    }
    setShown(q ? matched : null);
  };

  const listed = shown ? items.filter((i) => shown.has(i.id)) : items;
  const searching = shown !== null;

  return (
    <>
      <div
        ref={barRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[60] h-[3px] w-full origin-left bg-kasavu [transform:scaleX(0)] print:hidden"
      />
      <div className="relative z-[1] grid grid-cols-1 items-start min-[1001px]:grid-cols-[290px_minmax(0,1fr)] min-[1001px]:gap-[72px] print:block">
        <aside className="sticky top-[calc(var(--head-now,0px)+5px)] hidden max-h-[calc(100vh-var(--head-now,0px)-25px)] overflow-auto pr-1.5 min-[1001px]:block print:hidden">
          <label
            htmlFor="bylaws-find"
            className="mb-2.5 block text-xs leading-none font-semibold tracking-[0.14em] text-gold-muted uppercase"
          >
            {t("find")}
          </label>
          <input
            id="bylaws-find"
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder={t("findPlaceholder")}
            className="w-full rounded-md border border-band-rule bg-white px-[13px] py-3 text-[15px] leading-none text-ink outline-kasavu"
          />
          {searching ? (
            <p
              aria-live="polite"
              className="m-0 mt-2.5 text-[13px] leading-[1.4] font-medium text-gold-text"
            >
              {t("matches", { count: listed.length })} ·{" "}
              <button
                type="button"
                onClick={() => search("")}
                className="tap cursor-pointer border-0 bg-transparent p-0 text-[13px] leading-none font-semibold text-action"
              >
                {t("clear")}
              </button>
            </p>
          ) : null}
          <p className="m-0 mt-[26px] mb-2.5 text-xs leading-none font-semibold tracking-[0.14em] text-gold-muted uppercase">
            {t("contents")}
          </p>
          <nav aria-label={t("contents")} className="flex flex-col">
            {listed.map((item) => {
              const on = item.id === active;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={on ? "location" : undefined}
                  className={cx(
                    "grid grid-cols-[44px_minmax(0,1fr)] items-baseline gap-2 border-l-2 px-2.5 py-[9px] no-underline",
                    on
                      ? "border-kasavu bg-note-bg"
                      : "border-rule-faint hover:border-band-rule hover:bg-white",
                  )}
                >
                  <span
                    className={cx(
                      "font-display text-base leading-none",
                      on ? "font-bold text-gold-text-strong" : "font-semibold text-dash-line",
                    )}
                  >
                    {item.num}
                  </span>
                  <span
                    className={cx(
                      "text-sm leading-[1.35]",
                      on ? "font-semibold text-forest" : "font-medium text-ink-soft",
                    )}
                  >
                    {item.title}
                  </span>
                </a>
              );
            })}
          </nav>
        </aside>
        <div ref={textRef} className="min-w-0 max-w-[760px]">
          {searching && listed.length === 0 ? (
            <div className="rounded-lg border border-dashed border-band-rule bg-white px-7 py-10 text-center">
              <p className="m-0 mb-2 font-display text-[26px] leading-[1.2] font-semibold text-forest">
                {t("noMatchTitle", { query: query.trim() })}
              </p>
              <p className="m-0 font-serif text-[15px] leading-[1.6] text-ink-soft">
                {t("noMatchText")}
              </p>
            </div>
          ) : null}
          {children}
        </div>
      </div>
    </>
  );
}
