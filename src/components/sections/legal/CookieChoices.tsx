"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, useSyncExternalStore } from "react";
import { cx } from "@/lib/cx";
import { formatDay } from "@/lib/forms/reference";
import { isFallback, pickText } from "@/lib/localized";
import type { CookieCategory } from "@/lib/schemas/index.ts";

/** Where the choice is kept on this device (the reference's key). */
const KEY = "wmc.cookies";

type Saved = { choices: Record<string, boolean>; at: number; necessary: true };

function read(): Saved | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
  } catch {
    return null;
  }
}

const noSubscribe = () => () => {};
let snapshot: string | null | undefined;
/** The stored value as a string, so the snapshot is stable between renders. */
function storedRaw(): string | null {
  if (snapshot === undefined) {
    try {
      snapshot = localStorage.getItem(KEY);
    } catch {
      snapshot = null;
    }
  }
  return snapshot;
}

/** "Your choices" on the Cookie preferences page (reference/WMC Legal.dc.html `#lg-cookies`). */
export function CookieChoices({ categories }: { categories: CookieCategory[] }) {
  const t = useTranslations("LegalPage");
  const locale = useLocale();
  const raw = useSyncExternalStore(noSubscribe, storedRaw, () => null);
  const saved = raw ? read() : null;
  const [draft, setDraft] = useState<Record<string, boolean> | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const choices = draft ?? saved?.choices ?? {};

  const save = (next: Record<string, boolean>, key: "savedChoices" | "savedAll" | "savedNone") => {
    const at = Date.now();
    try {
      localStorage.setItem(KEY, JSON.stringify({ choices: next, at, necessary: true }));
    } catch {
      // Storage blocked: the choice still applies to this visit.
    }
    setDraft(next);
    setMessage(t(key, { date: formatDay(new Date(at), locale) }));
  };
  const optional = categories.filter((c) => !c.locked);
  const all = (on: boolean) => Object.fromEntries(optional.map((c) => [c.key, on]));
  const status =
    message ?? (saved ? t("lastSaved", { date: formatDay(new Date(saved.at), locale) }) : "");
  const lang = (v: { en: string; ml?: string }) => (isFallback(v, locale) ? "en" : undefined);

  return (
    <section className="mb-[34px] border border-t-4 border-gold-border border-t-kasavu bg-white p-[22px] print:hidden">
      <h2 className="m-0 mb-1.5 font-display text-[26px] leading-[1.1] font-semibold text-forest">
        {t("choicesTitle")}
      </h2>
      <p className="m-0 mb-3.5 text-[14.5px] leading-[1.55] text-muted">{t("choicesIntro")}</p>
      <ul className="m-0 mb-[18px] list-none p-0">
        {categories.map((c) => {
          const on = c.locked || Boolean(choices[c.key]);
          const id = `ck-${c.key}`;
          return (
            <li
              key={c.key}
              className="flex items-start justify-between gap-4 border-t border-rule-soft py-4"
            >
              <label htmlFor={id} className="flex-1 cursor-pointer">
                <strong className="block text-base leading-[1.3] font-semibold text-ink">
                  <span lang={lang(c.name)}>{pickText(c.name, locale)}</span>{" "}
                  <span
                    className={cx(
                      "text-xs leading-none font-semibold",
                      on ? "text-moss" : "text-desc",
                    )}
                  >
                    · {c.locked ? t("alwaysOn") : on ? t("on") : t("off")}
                  </span>
                </strong>
                <span
                  lang={lang(c.desc)}
                  className="mt-1 block text-sm leading-[1.55] text-ink-soft"
                >
                  {pickText(c.desc, locale)}
                </span>
                <span
                  lang={lang(c.examples)}
                  className="mt-1 block text-[12.5px] leading-[1.4] font-medium text-meta"
                >
                  {pickText(c.examples, locale)}
                </span>
              </label>
              <input
                id={id}
                type="checkbox"
                role="switch"
                checked={on}
                disabled={c.locked}
                onChange={(e) => {
                  setDraft({ ...choices, [c.key]: e.target.checked });
                  setMessage(t("notSaved"));
                }}
                className="relative m-0 h-[26px] w-[46px] flex-none cursor-pointer appearance-none rounded-full bg-closed-line transition-colors after:absolute after:top-[3px] after:left-[3px] after:size-5 after:rounded-full after:bg-white after:shadow-[0_1px_3px_rgb(0_0_0/0.25)] after:transition-transform checked:bg-action checked:after:translate-x-5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-kasavu disabled:cursor-not-allowed disabled:bg-switch-locked motion-reduce:transition-none motion-reduce:after:transition-none"
              />
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => save({ ...all(false), ...choices }, "savedChoices")}
          className="cursor-pointer rounded-[5px] border-0 bg-action px-5 py-[13px] text-[14.5px] max-nav:py-[15px] leading-none font-semibold text-white hover:bg-forest"
        >
          {t("save")}
        </button>
        {(
          [
            [t("acceptAll"), true, "savedAll"],
            [t("rejectOptional"), false, "savedNone"],
          ] as const
        ).map(([label, value, key]) => (
          <button
            key={key}
            type="button"
            onClick={() => save(all(value), key)}
            className="cursor-pointer rounded-[5px] border border-action bg-white px-[18px] py-3 text-[14.5px] max-nav:py-[14px] leading-none font-semibold text-forest hover:bg-cream"
          >
            {label}
          </button>
        ))}
      </div>
      <p
        role="status"
        aria-live="polite"
        className="m-0 mt-3 min-h-[1.4em] text-[13.5px] leading-[1.4] font-semibold text-moss"
      >
        {status}
      </p>
    </section>
  );
}
