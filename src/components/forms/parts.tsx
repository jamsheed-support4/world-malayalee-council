"use client";

import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { STATES_URL, type StateLists } from "@/lib/forms/options";

/** Text input, select and textarea, as `[data-gi-f]` / `[data-ct-f]` in the reference. 16px on phones. */
export function fieldClass(invalid: boolean, tone: "involve" | "contact" | "dialog" = "involve") {
  return cx(
    "w-full rounded-md border bg-white px-[13px] py-3 text-ink-deep outline-kasavu max-tablet:text-base",
    tone === "dialog" ? "text-[15px] leading-[1.2]" : "text-[15.5px] leading-[1.3]",
    invalid ? "border-error" : tone === "dialog" ? "border-sage-line" : "border-closed-line",
    invalid && tone === "contact" && "bg-error-bg",
  );
}

/** Message under a field. `id` lets the field point at it with aria-describedby. */
export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <span
      id={id}
      role="alert"
      className="block text-[13px] leading-[1.35] font-semibold text-error"
    >
      {children}
    </span>
  );
}

/** Hidden spam trap: people never see or reach it, so a value means a bot filled the form. */
export function Honeypot({ field, label }: { field: UseFormRegisterReturn; label?: string }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
      <label>
        {label}
        <input tabIndex={-1} autoComplete="off" {...field} />
      </label>
    </div>
  );
}

/** "See the privacy notice" link inside consent text. */
export function PrivacyLink({ children }: { children: ReactNode }) {
  // Underlined: inside a sentence, colour alone must not mark a link (WCAG 1.4.1).
  return (
    <Link href="/privacy" className="underline">
      {children}
    </Link>
  );
}

/**
 * Shown when the form service is not set up or the request failed: the visitor's text is
 * kept and they can email the helpdesk instead.
 */
export function ServiceFallback({ email, className }: { email: string; className?: string }) {
  const t = useTranslations("Forms");
  return (
    <p
      role="alert"
      className={cx("m-0 text-[13.5px] leading-[1.4] font-semibold text-error", className)}
    >
      {t.rich("unavailable", {
        email,
        mail: (chunks) => <a href={`mailto:${email}`}>{chunks}</a>,
      })}
    </p>
  );
}

let statesCache: Promise<StateLists> | null = null;

/** The state list for a country ("Emirate", "State", …), fetched once when first needed. */
export function useStateList(country: string): { label: string; list: string[] } | null {
  const [lists, setLists] = useState<StateLists | null>(null);
  useEffect(() => {
    if (!country || lists) return;
    statesCache ??= fetch(STATES_URL).then((r) => {
      if (!r.ok) throw new Error(`${STATES_URL}: ${r.status}`);
      return r.json() as Promise<StateLists>;
    });
    let live = true;
    statesCache
      .then((data) => live && setLists(data))
      .catch(() => {
        // Without the lists the field stays a free-text box.
        statesCache = null;
      });
    return () => {
      live = false;
    };
  }, [country, lists]);
  return (country && lists?.[country]) || null;
}

/** Query string values read once in the browser (a static page has none at build time). */
export function useQuery(): URLSearchParams | null {
  const search = useSyncExternalStore(
    noSubscribe,
    () => window.location.search,
    () => null,
  );
  return useMemo(() => (search === null ? null : new URLSearchParams(search)), [search]);
}

/** The query string only changes with a page load, so there is nothing to subscribe to. */
const noSubscribe = () => () => {};
