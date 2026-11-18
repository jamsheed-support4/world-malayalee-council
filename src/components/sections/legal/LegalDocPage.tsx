import { getLocale, getTranslations } from "next-intl/server";
import { SectionFrame } from "@/components/sections/shared/SectionFrame";
import { TokenText } from "@/components/sections/shared/Text";
import { Link } from "@/i18n/navigation";
import { getCookieCategories, getLegalDates, getLegalDoc, getSiteContact } from "@/lib/data";
import { longDate } from "@/lib/dates";
import { isFallback, pickText } from "@/lib/localized";
import type { LegalDocKey, LocalizedText } from "@/lib/schemas/index.ts";
import { CookieChoices } from "./CookieChoices";
import { PrintButton } from "./PrintButton";
import { ClientMessages } from "@/i18n/client-messages";

const TABS: Array<{ key: LegalDocKey; href: string; label: string }> = [
  { key: "privacy", href: "/privacy", label: "Home.privTitle" },
  { key: "terms", href: "/terms", label: "Home.termsTitle" },
  { key: "accessibility", href: "/accessibility", label: "Home.a11yTitle" },
  { key: "cookies", href: "/cookies", label: "LegalPage.cookiesTab" },
];

/**
 * A policy page (reference/WMC Legal.dc.html): hero with the dates and the draft badge,
 * tabs between the four policies, a contents list, "In short" and the numbered sections.
 */
export async function LegalDocPage({ docKey }: { docKey: LegalDocKey }) {
  const [doc, dates, site, cookies, t, tl, locale] = await Promise.all([
    getLegalDoc(docKey),
    getLegalDates(),
    getSiteContact(),
    docKey === "cookies" ? getCookieCategories() : Promise.resolve([]),
    getTranslations(),
    getTranslations("LegalPage"),
    getLocale(),
  ]);
  const lang = (v: LocalizedText) => (isFallback(v, locale) ? "en" : undefined);
  const text = (v: LocalizedText) => <TokenText text={v} />;
  const email = site.emails.globalNrk;

  return (
    <SectionFrame
      section={{ label: tl("eyebrow"), href: "/privacy" }}
      title={<span lang={lang(doc.title)}>{pickText(doc.title, locale)}</span>}
      watermark={doc.watermark}
      lede={
        <>
          <p lang={lang(doc.lede)} className="m-0 mb-[18px]">
            {pickText(doc.lede, locale)}
          </p>
          <p className="m-0 flex flex-wrap items-center gap-2.5 font-sans text-[13.5px] leading-[1.4] font-medium text-mint">
            <span>
              {tl.rich("lastUpdated", {
                date: longDate(dates.updated, locale),
                b: (c) => (
                  <strong>
                    <time dateTime={dates.updated}>{c}</time>
                  </strong>
                ),
              })}
            </span>
            <span aria-hidden="true" className="text-kasavu">
              ·
            </span>
            <span>{tl("nextReview", { date: pickText(dates.review, locale) })}</span>
            <span className="rounded-full bg-gold-light px-[9px] py-[5px] text-[11px] leading-none font-bold text-forest">
              {tl("draft")}
            </span>
          </p>
        </>
      }
      tabs={{
        label: tl("tabsLabel"),
        current: docKey,
        items: TABS.map((tab) => ({ key: tab.key, href: tab.href, label: t(tab.label) })),
      }}
    >
      <div className="grid grid-cols-[250px_minmax(0,1fr)] items-start gap-12 max-nav:grid-cols-[minmax(0,1fr)] max-nav:gap-5 print:grid-cols-[minmax(0,1fr)]">
        <nav
          aria-label={tl("onThisPage")}
          className="sticky top-[calc(var(--head-now,0px)+20px)] max-nav:static print:hidden"
        >
          <p className="m-0 mb-2.5 text-[11.5px] leading-none font-bold tracking-[0.14em] text-gold-muted uppercase">
            {tl("onThisPage")}
          </p>
          <ol className="m-0 mb-[18px] grid list-none gap-0.5 border-l-2 border-gold-border p-0">
            {doc.sections.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="-ml-0.5 block border-l-2 border-transparent py-[7px] max-nav:py-[13px] pl-3.5 text-sm leading-[1.35] font-medium text-body no-underline hover:border-kasavu hover:text-forest hover:no-underline"
                >
                  {i + 1}. <span lang={lang(s.title)}>{pickText(s.title, locale)}</span>
                </a>
              </li>
            ))}
          </ol>
          <PrintButton label={tl("print")} />
        </nav>

        <article className="max-w-[72ch]">
          <section className="mb-[30px] border border-notice-line bg-note-bg px-5 py-[18px]">
            <h2 className="m-0 mb-2 font-display text-[22px] leading-[1.15] font-semibold text-forest">
              {tl("inShort")}
            </h2>
            <ul className="m-0 list-disc pl-[18px] text-[15.5px] leading-[1.7] text-body">
              {doc.short.map((s) => (
                <li key={s.en}>{text(s)}</li>
              ))}
            </ul>
          </section>

          {docKey === "cookies" ? (
            <ClientMessages islands={["cookieChoices"]}>
              <CookieChoices categories={cookies} />
            </ClientMessages>
          ) : null}

          {doc.sections.map((s, i) => (
            <section key={s.id} className="mb-7">
              <h2
                id={s.id}
                tabIndex={-1}
                className="m-0 mb-2.5 scroll-mt-[calc(var(--head-now,0px)+70px)] font-display text-[28px] leading-[1.15] font-semibold text-forest outline-none"
              >
                <span className="mr-2 text-watermark">{i + 1}</span>
                <span lang={lang(s.title)}>{pickText(s.title, locale)}</span>
              </h2>
              {s.paras.map((p) => (
                <p
                  key={p.en}
                  className="m-0 mb-3 font-serif text-[17px] leading-[1.75] text-pretty text-ink-body"
                >
                  {text(p)}
                </p>
              ))}
              {s.list.length ? (
                <ul className="m-0 mb-3 list-disc pl-[22px] font-serif text-[16.5px] leading-[1.75] text-ink-body">
                  {s.list.map((l) => (
                    <li key={l.en} className="mb-1">
                      {text(l)}
                    </li>
                  ))}
                </ul>
              ) : null}
              {s.note ? (
                <p className="m-0 text-[12.5px] leading-normal font-semibold text-status-forming">
                  {text(s.note)}
                </p>
              ) : null}
            </section>
          ))}

          <section className="mt-2.5 border-t border-gold-border pt-[22px]">
            <p className="m-0 mb-1.5 text-sm leading-[1.6] font-medium text-body">
              {tl.rich("questions", {
                email,
                contact: (c) => <Link href="/contact">{c}</Link>,
                mail: (c) => <a href={`mailto:${email}`}>{c}</a>,
              })}
            </p>
            <p className="m-0 text-[13px] leading-normal font-medium text-desc">
              {tl("history", { history: pickText(doc.history, locale) })}
            </p>
          </section>
        </article>
      </div>
    </SectionFrame>
  );
}
