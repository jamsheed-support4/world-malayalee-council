"use client";

import { useTranslations } from "next-intl";
import { createContext, useContext, useState, type ReactNode } from "react";

const ViewerOpen = createContext<[boolean, (open: boolean) => void]>([false, () => {}]);

/** Shares the "viewer open" state between the toggle in the Souvenir card and the viewer under it. */
export function SouvenirViewerProvider({ children }: { children: ReactNode }) {
  const state = useState(false);
  return <ViewerOpen.Provider value={state}>{children}</ViewerOpen.Provider>;
}

export function SouvenirViewerToggle() {
  const t = useTranslations("Resources");
  const [open, setOpen] = useContext(ViewerOpen);
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls="souvenir-viewer"
      onClick={() => setOpen(!open)}
      className="cursor-pointer rounded-[5px] border border-rule bg-white px-[18px] py-3 text-sm max-nav:py-[14px] leading-none font-semibold text-forest hover:bg-cream-soft"
    >
      {open ? t("closeViewer") : t("openViewer")}
    </button>
  );
}

/** The PDF viewer; the 61 MB file is requested only after the visitor opens it. */
export function SouvenirViewerFrame({ url }: { url: string }) {
  const t = useTranslations("ResourcesPage");
  const [open] = useContext(ViewerOpen);
  if (!open) return null;
  return (
    <div id="souvenir-viewer" className="-mt-3 mb-7 border border-gold-border bg-clip-bg">
      <iframe
        src={`${url}#view=FitH`}
        title={t("souvenirPdf")}
        className="block h-[78vh] min-h-[520px] w-full border-0"
      />
      <p className="m-0 border-t border-gold-border px-3.5 py-2.5 text-[13px] leading-normal font-medium text-muted">
        {t("viewerBlank")}{" "}
        <a href={url} target="_blank" rel="noopener">
          {t("openPdf")}
        </a>
        .
      </p>
    </div>
  );
}
