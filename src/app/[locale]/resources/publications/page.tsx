import { getTranslations, setRequestLocale } from "next-intl/server";
import { Img, LocalText, NeedData } from "@/components/ui";
import { ResourcesFrame } from "@/components/sections/resources/ResourcesFrame";
import {
  SouvenirViewerFrame,
  SouvenirViewerProvider,
  SouvenirViewerToggle,
} from "@/components/sections/resources/SouvenirViewer";
import { TokenText } from "@/components/sections/shared/Text";
import { ClientMessages } from "@/i18n/client-messages";
import { Link } from "@/i18n/navigation";
import { fileUrl } from "@/lib/config/files";
import { cx } from "@/lib/cx";
import { getImage, getPublications } from "@/lib/data";
import { isFallback, pickText } from "@/lib/localized";
import type { LocalizedText } from "@/lib/schemas/index.ts";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/resources/publications">) {
  return messageMetadata(params, "/resources/publications", "publications");
}

/** Where a publication's action line links, when this site has the page it refers to. */
function actionHref(title: LocalizedText): string | null {
  if (title.en.startsWith("By-Laws")) return "/governance/by-laws";
  if (title.en.startsWith("Global Biennial Report")) return "#biennial-report";
  return null;
}

const COVER_FRAME = "block self-start border border-gold-border bg-white shadow-cover";

export default async function Page({ params }: PageProps<"/[locale]/resources/publications">) {
  const locale = await pageLocale(params);
  setRequestLocale(locale);
  const [pubs, t, tr, tc, nav] = await Promise.all([
    getPublications(),
    getTranslations("ResourcesPage"),
    getTranslations("Resources"),
    getTranslations("Common"),
    getTranslations("Nav"),
  ]);
  const { souvenir, biennialReport: report } = pubs;
  const cover = await getImage(souvenir.cover.src);
  if (!cover) throw new Error("No image variants for the Souvenir cover");
  // Follow-up 8: without the hosted URL there is no download, link or viewer.
  const pdf = fileUrl(souvenir.file);
  const coverImg = (
    <Img
      image={cover}
      alt={pickText(souvenir.cover.alt, locale)}
      altLang={isFallback(souvenir.cover.alt, locale) ? "en" : undefined}
      sizes="(min-width: 641px) 220px, 100vw"
      className="block h-auto w-full"
    />
  );

  return (
    <ResourcesFrame
      tab="publications"
      title={nav("publicationsAndReports")}
      lede={tr("souvenirsBiennialReportsAndApproved")}
    >
      <ClientMessages islands={["resources"]}>
        <SouvenirViewerProvider>
          <section className="mb-7 grid grid-cols-1 gap-6 border border-t-5 border-gold-border border-t-kasavu bg-white p-[22px] tablet:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
            {pdf ? (
              <a
                href={pdf}
                target="_blank"
                rel="noopener"
                title={t("openSouvenir")}
                className={cx(COVER_FRAME, "hover:shadow-panel")}
              >
                {coverImg}
              </a>
            ) : (
              <div className={cx(COVER_FRAME, "max-tablet:max-w-[220px]")}>{coverImg}</div>
            )}
            <div className="min-w-0">
              <p className="m-0 mb-1.5 text-[11px] leading-none font-bold tracking-[0.1em] text-moss uppercase">
                {tr("latestPublication")}
              </p>
              <h2 className="m-0 mb-3 font-display text-[32px] leading-[1.1] font-semibold text-forest">
                <LocalText text={souvenir.title} />
              </h2>
              <dl className="m-0 mb-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[14.5px] leading-[1.4]">
                <dt className="text-muted">{tc("edition")}</dt>
                <dd className="m-0">
                  <LocalText text={souvenir.edition} />
                </dd>
                <dt className="text-muted">{t("date")}</dt>
                <dd className="m-0">
                  <LocalText text={souvenir.date} />
                </dd>
                <dt className="text-muted">{tr("file")}</dt>
                <dd className="m-0">
                  <LocalText text={souvenir.fileLine} />
                </dd>
              </dl>
              {pdf ? (
                <div className="mb-2.5 flex flex-wrap gap-2.5">
                  <a
                    href={pdf}
                    download="WMC-Souvenir-2026.pdf"
                    className="inline-block rounded-[5px] bg-action px-[18px] py-[13px] text-sm max-nav:py-[15px] leading-none font-semibold text-white no-underline hover:bg-forest hover:text-white"
                  >
                    {tc("downloadPdf")}
                  </a>
                  <a
                    href={pdf}
                    target="_blank"
                    rel="noopener"
                    className="inline-block rounded-[5px] border border-rule bg-white px-[18px] py-3 text-sm max-nav:py-[14px] leading-none font-semibold text-forest no-underline hover:bg-cream-soft"
                  >
                    {t("openNewTab")}
                  </a>
                  <SouvenirViewerToggle />
                </div>
              ) : null}
              <details className="mx-0 mt-4 mb-0 border-t border-rule-faint pt-3">
                <summary className="cursor-pointer text-sm leading-[1.4] font-semibold text-action max-nav:py-3">
                  {t("whatsInside")}
                </summary>
                <p className="mx-0 mt-2.5 mb-2 text-sm leading-[1.55] text-body">
                  <LocalText text={souvenir.summary} />
                </p>
                <ul className="m-0 mb-2.5 pl-[18px] text-sm leading-[1.7] text-body">
                  {souvenir.contents.map((c) => (
                    <li key={c.en}>
                      <LocalText text={c} />
                    </li>
                  ))}
                </ul>
                <p className="m-0 mb-2 text-[13.5px] leading-[1.55] text-body">
                  <strong className="font-semibold">{t("editorialBoard")}</strong>{" "}
                  <LocalText text={souvenir.editorialBoard} />
                </p>
                <blockquote className="m-0 border-l-3 border-kasavu bg-cream-soft px-3.5 py-2.5 font-serif text-[15px] leading-[1.6] text-forest italic">
                  <LocalText text={souvenir.quote.text} />
                  <span className="mt-1 block font-sans text-xs leading-[1.4] font-semibold text-gold-muted not-italic">
                    <LocalText text={souvenir.quote.attribution} />
                  </span>
                </blockquote>
              </details>
              {pdf ? (
                <p className="m-0 mt-2.5 text-[12.5px] leading-normal text-desc">
                  {tr("thePdfIsLargeSo")}
                </p>
              ) : null}
            </div>
          </section>
          {pdf ? <SouvenirViewerFrame url={pdf} /> : null}
        </SouvenirViewerProvider>
      </ClientMessages>

      <section
        id="biennial-report"
        className="mx-0 mt-1.5 mb-[30px] border border-t-4 border-gold-border border-t-kasavu bg-white px-[26px] py-6 max-tablet:px-[18px]"
      >
        <p className="m-0 mb-1 text-[11.5px] leading-none font-bold tracking-[0.14em] text-gold-text uppercase">
          <LocalText text={report.kicker} />
        </p>
        <h2 className="m-0 mb-1 font-display text-[30px] leading-[1.1] font-semibold text-forest">
          <LocalText text={report.title} />
        </h2>
        <p className="m-0 mb-4 text-[13.5px] leading-[1.4] font-medium text-muted">
          <LocalText text={report.presentedBy} />
        </p>
        <p className="m-0 mb-2.5 font-serif text-[15.5px] leading-[1.65] text-body">
          <LocalText text={report.intro} />
        </p>
        {report.sections.map((s) => (
          <details key={s.title.en} open={s.open} className="border-t border-gold-border py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-[21px] max-nav:py-[9px] leading-[1.25] font-semibold text-forest [&::-webkit-details-marker]:hidden">
              <LocalText text={s.title} />
              <span
                aria-hidden="true"
                className="font-sans text-[22px] leading-none font-normal text-gold-text"
              >
                +
              </span>
            </summary>
            <div className="pt-2">
              {s.intro ? (
                <p className="m-0 mb-2.5 font-serif text-[15.5px] leading-[1.65] text-body">
                  <LocalText text={s.intro} />
                </p>
              ) : null}
              <ul className="m-0 list-none p-0">
                {s.rows.map((r) => (
                  <li
                    key={r.text.en}
                    className="flex flex-wrap justify-between gap-3.5 border-t border-rule-soft py-2 text-[14.5px] leading-normal text-ink"
                  >
                    <span className="min-w-0 flex-[1_1_300px]">
                      <LocalText text={r.text} />
                    </span>
                    {r.meta ? (
                      <span className="text-[12.5px] leading-[1.4] font-semibold text-gold-muted">
                        <LocalText text={r.meta} />
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </details>
        ))}
        <blockquote className="mx-0 mt-4 mb-0 border-l-3 border-kasavu bg-cream-soft px-[18px] py-3.5 font-serif text-[16.5px] leading-[1.6] text-forest italic">
          <LocalText text={report.closingQuote} />
        </blockquote>
      </section>

      {pubs.groups.map((g) => (
        <section key={g.title.en} className="mb-6">
          <h2 className="m-0 mb-2.5 font-display text-[26px] leading-[1.1] font-semibold text-forest">
            <LocalText text={g.title} />
          </h2>
          <ul className="m-0 list-none border-t border-gold-border p-0">
            {g.items.map((i) => {
              const href = actionHref(i.title);
              const pale = !i.action || i.action.en.includes("{needData}");
              const action = i.action ? <TokenText text={i.action} /> : <NeedData />;
              return (
                <li
                  key={i.title.en}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-gold-border px-1 py-3"
                >
                  <span className="min-w-0">
                    <strong
                      lang={isFallback(i.title, locale) ? "en" : undefined}
                      className="block text-base leading-[1.3] font-semibold"
                    >
                      {pickText(i.title, locale)}
                    </strong>
                    <span className="text-[12.5px] leading-[1.4] text-meta max-nav:text-base">
                      <LocalText text={i.meta} />
                    </span>
                  </span>
                  <span
                    className={cx(
                      "text-[13px] leading-[1.3] font-medium [&_a]:tap",
                      pale ? "text-gold-pale" : "text-action",
                    )}
                  >
                    {href?.startsWith("#") ? (
                      <a href={href}>{action}</a>
                    ) : href ? (
                      <Link href={href}>{action}</Link>
                    ) : (
                      action
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </ResourcesFrame>
  );
}
