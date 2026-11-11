"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { OPEN_ENQUIRY, topicFromHash, type EnquiryTopic } from "./enquiry-events";

const loading = function Loading() {
  return <EnquiryLoading />;
};

// The form and its lists load only when the dialog first opens.
const EnquiryForm = dynamic(() => import("./EnquiryForm").then((m) => m.EnquiryForm), {
  ssr: false,
  loading,
});

function EnquiryLoading() {
  const t = useTranslations("EnquiryDialog");
  return (
    <>
      <Dialog.Title className="sr-only">{t("kicker")}</Dialog.Title>
      <p className="m-0 py-6 text-[15px] text-muted">{t("loading")}</p>
    </>
  );
}

/**
 * The reference's enquiry dialog (WMC Landing Page.dc.html), on every page. It opens for an
 * old #enquiry, #enquiry-general or #enquiry-event hash and for <EnquiryLink> clicks.
 */
export function EnquiryDialog({ helpdesk }: { helpdesk: string }) {
  const t = useTranslations("EnquiryDialog");
  const [topic, setTopic] = useState<EnquiryTopic | null>(null);
  // Bumped on every opening, so the form starts again with the chosen topic.
  const [opening, setOpening] = useState(0);
  // The link that opened the dialog gets focus back when it closes.
  const returnTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const open = (next: EnquiryTopic) => {
      returnTo.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setTopic(next);
      setOpening((n) => n + 1);
    };
    const fromHash = () => {
      const next = topicFromHash(window.location.hash);
      if (next) open(next);
    };
    const fromEvent = (e: Event) => open((e as CustomEvent<EnquiryTopic>).detail);
    fromHash();
    window.addEventListener("hashchange", fromHash);
    window.addEventListener(OPEN_ENQUIRY, fromEvent);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      window.removeEventListener(OPEN_ENQUIRY, fromEvent);
    };
  }, []);

  const close = () => {
    setTopic(null);
    if (topicFromHash(window.location.hash))
      history.replaceState(null, "", window.location.pathname + window.location.search);
  };

  return (
    <Dialog.Root open={topic !== null} onOpenChange={(open) => (open ? undefined : close())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[200] flex items-start justify-center overflow-auto bg-overlay px-4 py-[6vh]">
          <Dialog.Content
            aria-describedby={undefined}
            onCloseAutoFocus={(e) => {
              const el = returnTo.current;
              if (el && el !== document.body && el.isConnected) {
                e.preventDefault();
                el.focus();
              }
            }}
            className="relative w-full max-w-[620px] border-t-[6px] border-kasavu bg-cream px-[30px] pt-[30px] pb-7 shadow-dialog outline-none max-tablet:px-5"
          >
            <Dialog.Close
              aria-label={t("close")}
              className="absolute top-3 right-3.5 size-9 cursor-pointer border-0 bg-transparent text-[26px] leading-none text-muted hover:text-forest"
            >
              ×
            </Dialog.Close>
            {topic ? (
              <EnquiryForm key={opening} initialTopic={topic} helpdesk={helpdesk} onClose={close} />
            ) : null}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
