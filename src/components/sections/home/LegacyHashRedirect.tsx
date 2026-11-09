"use client";

import { useLocale } from "next-intl";
import { useEffect } from "react";
import type { Locale } from "@/i18n/routing";
import { resolveLegacyHash, type LegacyData } from "@/lib/legacy-hash-map";
import { localePath } from "@/lib/seo/metadata";

/**
 * Old mockup links such as /#gov-leaders: home section hashes scroll to the section,
 * the rest are replaced with their new path in the same language.
 */
export function LegacyHashRedirect({ data }: { data: LegacyData }) {
  const locale = useLocale() as Locale;

  useEffect(() => {
    const handle = () => {
      const action = resolveLegacyHash(window.location.hash, data);
      if (action.kind === "redirect") {
        const cut = action.path.search(/[?#]/);
        const path = cut < 0 ? action.path : action.path.slice(0, cut);
        const rest = cut < 0 ? "" : action.path.slice(cut);
        window.location.replace(localePath(locale, path) + rest);
      } else if (action.kind === "section") {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document
          .getElementById(action.id)
          ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      }
    };
    handle();
    window.addEventListener("hashchange", handle);
    return () => window.removeEventListener("hashchange", handle);
  }, [data, locale]);

  return null;
}
