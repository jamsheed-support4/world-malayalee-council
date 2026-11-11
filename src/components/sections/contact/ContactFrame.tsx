import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { SectionFrame } from "@/components/sections/shared/SectionFrame";

export type ContactPageKey = "contact" | "faq" | "newsletter" | "unsubscribe";

const TITLE: Record<ContactPageKey, [string, string]> = {
  contact: ["contactTitle", "contactLede"],
  faq: ["faqTitle", "faqLede"],
  newsletter: ["newsTitle", "newsLede"],
  unsubscribe: ["unsubTitle", "unsubLede"],
};

/**
 * Hero and tabs of the Contact pages (reference/WMC Contact.dc.html). Track my enquiry is
 * hidden in Phase 1; Unsubscribe sits under the Newsletter tab, as in the reference.
 */
export async function ContactFrame({
  page,
  children,
}: {
  page: ContactPageKey;
  children: ReactNode;
}) {
  const t = await getTranslations("ContactPage");
  const [title, lede] = TITLE[page];
  return (
    <SectionFrame
      section={{ label: t("eyebrow"), href: "/contact" }}
      crumb={page === "contact" ? undefined : t(title)}
      title={t(title)}
      lede={<p className="m-0">{t(lede)}</p>}
      watermark="ബന്ധം"
      tabs={{
        label: t("tabsLabel"),
        current: page === "unsubscribe" ? "newsletter" : page,
        items: [
          { key: "contact", href: "/contact", label: t("tabContact") },
          { key: "faq", href: "/faq", label: t("tabFaq") },
          { key: "newsletter", href: "/newsletter", label: t("tabNewsletter") },
        ],
      }}
    >
      {children}
    </SectionFrame>
  );
}

/** Two columns: the form and an aside (one column at 860px and below). */
export function ContactColumns({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(min(280px,100%),1fr)] items-start gap-7 max-gallery3:grid-cols-[minmax(0,1fr)]">
      {children}
    </div>
  );
}
