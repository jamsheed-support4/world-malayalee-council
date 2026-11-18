"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { FOOT, SystemView } from "@/components/sections/legal/SystemView";
import { useSystemTexts } from "@/components/sections/legal/SystemTexts";

/** Something failed while showing a page (reference #lg-500). A static site has no server 500. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("LegalPage");
  const { serverError, popular } = useSystemTexts();
  // Time and a reference the visitor can quote to the helpdesk, fixed when the error shows.
  const [stamp] = useState(() => {
    const now = new Date();
    return {
      time: now.toISOString().replace("T", " ").slice(0, 16),
      ref: `WMC-ERR-${String(now.getTime()).slice(-6)}`,
    };
  });

  return (
    <SystemView
      page={serverError}
      popular={popular}
      action={
        <button
          type="button"
          onClick={reset}
          className="cursor-pointer rounded-[5px] border-0 bg-forest px-[22px] py-3.5 text-[15px] max-nav:py-[14.5px] leading-none font-semibold text-white hover:bg-action"
        >
          {t("tryAgain")}
        </button>
      }
      foot={<p className={FOOT}>{t("foot500", stamp)}</p>}
    />
  );
}
