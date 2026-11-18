"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { fieldClass, useQuery } from "@/components/forms/parts";
import { SystemView, type PopularPage } from "@/components/sections/legal/SystemView";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { SEARCH_QUICK_LINKS, SEARCH_TYPES } from "@/lib/navigation";
import type { SystemPage } from "@/lib/schemas/index.ts";

// The parts of the Pagefind browser API this page uses (out/pagefind/pagefind.js).
type PagefindData = { url: string; excerpt: string; meta: { title?: string } };
type PagefindResult = { id: string; data: () => Promise<PagefindData> };
type PagefindSearch = {
  results: PagefindResult[];
  filters: Record<string, Record<string, number>>;
};
type Pagefind = {
  init: () => Promise<void>;
  /** Loads the filter data; until then searches return no filter counts. */
  filters: () => Promise<Record<string, Record<string, number>>>;
  search: (
    q: string,
    options?: { filters?: Record<string, string> },
  ) => Promise<PagefindSearch | null>;
  debouncedSearch: (
    q: string,
    options?: { filters?: Record<string, string> },
    ms?: number,
  ) => Promise<PagefindSearch | null>;
};

const PAGE = 20;
let pagefindCache: Promise<Pagefind> | null = null;

/** Loads the index script written by scripts/build-search.ts (missing in `pnpm dev`). */
function loadPagefind(): Promise<Pagefind> {
  const url = "/pagefind/pagefind.js";
  pagefindCache ??= (
    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url) as Promise<Pagefind>
  ).then(async (pf) => {
    await pf.init();
    await pf.filters();
    return pf;
  });
  pagefindCache.catch(() => {
    pagefindCache = null;
  });
  return pagefindCache;
}

type Done = {
  /** Term and filter these results are for. */
  key: string;
  q: string;
  counts: Record<string, number>;
  total: number;
  list: PagefindResult[];
  shown: PagefindData[];
};
type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "unavailable"; key: string }
  | ({ kind: "done" } & Done);

/**
 * The search page: box, filter tabs by kind of page, results with their excerpt, and the
 * reference's "No results" block (#lg-noresults) with the visitor's own term.
 */
export function SiteSearch({
  noResults,
  popular,
}: {
  noResults: SystemPage;
  popular: PopularPage[];
}) {
  const t = useTranslations();
  const ts = useTranslations("SearchPage");
  const tl = useTranslations("LegalPage");
  // ?q= and ?type= from links (the 404 page, old #lg-noresults?q= links) until the visitor types.
  const query = useQuery();
  const [typed, setTyped] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const q = typed ?? query?.get("q") ?? "";
  const linkedType = query?.get("type") ?? "";
  const type = picked ?? (SEARCH_TYPES.some((x) => x.key === linkedType) && q ? linkedType : "");
  const term = q.trim();
  const key = `${term}|${type}`;
  const [result, setResult] = useState<State>({ kind: "idle" });

  // Keep the address in step once the visitor has typed or picked a filter.
  const touched = typed !== null || picked !== null;
  useEffect(() => {
    if (!touched) return;
    const params = new URLSearchParams();
    if (term) params.set("q", term);
    if (term && type) params.set("type", type);
    const search = params.toString();
    history.replaceState(
      history.state,
      "",
      `${window.location.pathname}${search ? `?${search}` : ""}`,
    );
  }, [touched, term, type]);

  useEffect(() => {
    if (!term) return;
    let live = true;
    loadPagefind()
      .then(async (pf) => {
        const all = await pf.debouncedSearch(term, {}, 250);
        if (!all || !live) return;
        const counts = all.filters.type ?? {};
        const filtered = type ? await pf.search(term, { filters: { type } }) : all;
        if (!filtered || !live) return;
        const shown = await Promise.all(filtered.results.slice(0, PAGE).map((r) => r.data()));
        if (live)
          setResult({
            kind: "done",
            key,
            q: term,
            counts,
            total: all.results.length,
            list: filtered.results,
            shown,
          });
      })
      .catch(() => live && setResult({ kind: "unavailable", key }));
    return () => {
      live = false;
    };
  }, [term, type, key]);

  const state: State = !term
    ? { kind: "idle" }
    : (result.kind === "done" || result.kind === "unavailable") && result.key === key
      ? result
      : { kind: "loading" };
  const setQ = setTyped;
  const setType = setPicked;

  const more = async () => {
    if (state.kind !== "done") return;
    const next = await Promise.all(
      state.list.slice(state.shown.length, state.shown.length + PAGE).map((r) => r.data()),
    );
    setResult({ ...state, shown: [...state.shown, ...next] });
  };

  const tabs =
    state.kind === "done" && state.total > 0
      ? [
          { key: "", label: ts("all"), count: state.total },
          ...SEARCH_TYPES.filter((x) => state.counts[x.key]).map((x) => ({
            key: x.key,
            label: t(x.label),
            count: state.counts[x.key] ?? 0,
          })),
        ]
      : [];

  return (
    <>
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="mb-5 flex max-w-[760px] gap-2"
      >
        <label className="relative flex-1">
          <span className="sr-only">{tl("searchLabel")}</span>
          <input
            type="search"
            name="q"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              // A new term starts again from All.
              setType("");
            }}
            placeholder={tl("searchPlaceholder")}
            autoComplete="off"
            className={cx(fieldClass(false, "contact"), "py-3.5 pl-[42px] text-base")}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-desc"
          >
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path
              d="M15.5 15.5L21 21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </label>
        <button
          type="submit"
          className="flex-none cursor-pointer rounded-md border-0 bg-action px-5 text-[15px] leading-none font-semibold text-white hover:bg-forest"
        >
          {tl("search")}
        </button>
      </form>

      {tabs.length > 1 ? (
        <div role="group" aria-label={ts("filtersLabel")} className="mb-5 flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const on = tab.key === type;
            return (
              <button
                key={tab.key || "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setType(tab.key)}
                className={cx(
                  "cursor-pointer rounded-full border px-[13px] py-2 text-[13px] max-nav:py-[14.5px] leading-none font-semibold",
                  on
                    ? "border-forest bg-forest text-white"
                    : "border-chip-line-soft bg-white text-forest hover:border-kasavu",
                )}
              >
                {tab.label}{" "}
                <span className={on ? "text-gold-light" : "text-desc"}>{tab.count}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <p role="status" className="m-0 mb-3 text-[13px] leading-none font-medium text-muted">
        {state.kind === "loading"
          ? ts("searching")
          : state.kind === "done" && state.total > 0
            ? ts("resultsFor", { count: state.list.length, q: state.q })
            : ""}
      </p>

      {state.kind === "idle" ? (
        <ul aria-label={ts("quickLabel")} className="m-0 flex max-w-[760px] list-none flex-col p-0">
          {SEARCH_QUICK_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={ROW}>
                {t(l.label)}
                <span aria-hidden="true" className="text-kasavu">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {state.kind === "unavailable" ? (
        <p className="m-0 mb-4 text-[15px] leading-normal text-muted">{ts("unavailable")}</p>
      ) : null}

      {state.kind === "done" && state.total === 0 ? (
        <SystemView
          page={noResults}
          popular={popular}
          embedded
          title={tl("noResults", { q: state.q })}
        />
      ) : null}

      {state.kind === "done" && state.shown.length > 0 ? (
        <>
          <ol className="m-0 flex max-w-[760px] list-none flex-col p-0">
            {state.shown.map((r) => (
              <li key={r.url}>
                <a href={r.url} className={cx(ROW, "flex-col items-start gap-1.5")}>
                  <span className="flex w-full justify-between gap-4 font-semibold text-forest">
                    {r.meta.title ?? r.url}
                    <span aria-hidden="true" className="text-kasavu">
                      →
                    </span>
                  </span>
                  <span
                    className="font-serif text-sm leading-[1.6] text-muted [&_mark]:bg-note-bg [&_mark]:font-semibold [&_mark]:text-ink"
                    // Pagefind's excerpt: the page's own text with <mark> around the matches.
                    dangerouslySetInnerHTML={{ __html: r.excerpt }}
                  />
                </a>
              </li>
            ))}
          </ol>
          {state.shown.length < state.list.length ? (
            <button
              type="button"
              onClick={more}
              className="mt-5 cursor-pointer rounded-[5px] border border-watermark bg-white px-[18px] py-3 text-[14.5px] max-nav:py-[14px] leading-none font-semibold text-forest hover:bg-cream"
            >
              {ts("more")}
            </button>
          ) : null}
        </>
      ) : null}
    </>
  );
}

/** A result row, as the rows of the reference's search dialog. */
const ROW =
  "flex justify-between border-b border-rule-faint px-1 py-3 text-[15.5px] leading-[1.3] font-medium text-ink no-underline hover:bg-white hover:text-action hover:no-underline";
