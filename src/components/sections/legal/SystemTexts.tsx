"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SystemPage } from "@/lib/schemas/index.ts";
import type { PopularPage } from "./SystemView";

type SystemTexts = { serverError: SystemPage; popular: PopularPage[] };

const Context = createContext<SystemTexts | null>(null);

/**
 * Hands the 500 page its text. The error boundary is a client component and cannot read
 * the data layer itself, so the site shell passes the text down.
 */
export function SystemTextsProvider({
  value,
  children,
}: {
  value: SystemTexts;
  children: ReactNode;
}) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useSystemTexts(): SystemTexts {
  const value = useContext(Context);
  if (!value) throw new Error("useSystemTexts outside SystemTextsProvider");
  return value;
}
