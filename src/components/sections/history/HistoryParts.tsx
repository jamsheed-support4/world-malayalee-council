import { useLocale, useTranslations } from "next-intl";
import { Fragment } from "react";
import { Img, LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { isFallback, pickText } from "@/lib/localized";
import type {
  AnniversaryYear,
  Conference,
  ImageInfo,
  LocalizedText,
  Milestone,
  UndatedMilestone,
} from "@/lib/schemas/index.ts";
import { PrecisionValue } from "../shared/Precision";
import { TokenText } from "../shared/Text";

const BACK =
  "tap mt-[18px] inline-block text-sm leading-none font-semibold text-action no-underline hover:text-gold-text hover:underline";

/** "Undated historical initiatives": known work without an established start date. */
export function UndatedBox({
  items,
  categories,
}: {
  items: UndatedMilestone[];
  categories: Map<string, LocalizedText>;
}) {
  const t = useTranslations("History");
  return (
    <section className="border border-gold-border bg-cream-soft px-6 py-[22px] max-tablet:px-[18px]">
      <h2 className="m-0 mb-1.5 font-display text-[28px] leading-[1.1] font-semibold text-forest">
        {t("undatedHistoricalInitiatives")}
      </h2>
      <p className="m-0 mb-3.5 text-sm leading-[1.55] text-muted">{t("workTheCouncilIsKnown")}</p>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-2.5 p-0">
        {items.map((u) => {
          const cat = categories.get(u.category);
          return (
            <li key={u.title.en} className="border border-gold-border bg-white px-4 py-3.5">
              <strong className="block font-display text-lg leading-[1.25] font-semibold text-forest">
                <LocalText text={u.title} />
              </strong>
              <span className="mt-1 block text-xs leading-[1.4] font-medium text-gold-pale">
                {t("dateNotYetEstablished")} {cat ? <LocalText text={cat} /> : null}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** One milestone: date, category, text, photograph and source. */
export function MilestoneDetail({
  milestone,
  category,
  image,
}: {
  milestone: Milestone;
  category: LocalizedText | null;
  image: ImageInfo | null;
}) {
  const t = useTranslations("History");
  const tc = useTranslations("Common");
  const locale = useLocale();
  return (
    <article className="max-w-[760px]">
      <p className="m-0 mb-2 flex flex-wrap items-center gap-2">
        <strong className="text-[15px] leading-none font-bold text-gold-text">
          <LocalText text={milestone.date} />
        </strong>
        <span className="text-xs leading-none font-medium text-meta">
          {tc("precision")} <PrecisionValue value={milestone.precision} />
        </span>
        {category ? (
          <span className="rounded-full bg-mint px-2 py-1 text-[11px] leading-none font-semibold text-forest">
            <LocalText text={category} />
          </span>
        ) : null}
      </p>
      <p className="m-0 mb-[18px] font-serif text-[19px] leading-[1.7] text-ink-body">
        <LocalText text={milestone.text} />
      </p>
      {milestone.photo && image ? (
        <figure className="m-0 mb-4">
          <Img
            image={image}
            alt={pickText(milestone.title, locale)}
            altLang={isFallback(milestone.title, locale) ? "en" : undefined}
            sizes="(min-width: 800px) 760px, 100vw"
            className="block max-h-[420px] w-full border border-gold-border object-cover"
          />
          <figcaption className="mt-1.5 text-[12.5px] leading-[1.4] font-medium text-desc">
            <LocalText text={milestone.photo.alt} />
          </figcaption>
        </figure>
      ) : null}
      {milestone.source ? (
        <p className="m-0 text-[13px] leading-normal font-medium text-muted">
          {tc("source")} <LocalText text={milestone.source} />
        </p>
      ) : null}
      <Link href="/history" className={BACK}>
        {t("allMilestones")}
      </Link>
    </article>
  );
}

/** "1st · July 1995 · WMC formed on its final day": edition and the other card details. */
export function EditionLine({ conference }: { conference: Conference }) {
  return (
    <>
      {[conference.edition, ...conference.details].map((part, i) => (
        <Fragment key={i}>
          {i > 0 ? " · " : null}
          <LocalText text={part} />
        </Fragment>
      ))}
    </>
  );
}

export type ConferenceCard = { conference: Conference; image: ImageInfo | null };

/** All Global Conferences: the current one as a wide feature card, the others in a grid. */
export function ConferenceGrid({ items }: { items: ConferenceCard[] }) {
  const t = useTranslations("History");
  const tp = useTranslations("HistoryPage");
  const locale = useLocale();
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(250px,100%),1fr))] gap-3.5">
        {items.map(({ conference: c, image }) => {
          const big = c.current;
          return (
            <Link
              key={c.year}
              href={`/history/conferences/${c.year}`}
              className={cx(
                "flex flex-col border border-t-4 border-gold-border border-t-kasavu no-underline hover:no-underline hover:shadow-card-hover",
                big
                  ? "col-span-full bg-forest text-white min-[761px]:grid min-[761px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
                  : "bg-white text-ink",
              )}
            >
              <span
                className={cx(
                  "block overflow-hidden bg-mint",
                  big ? "aspect-[16/8]" : "aspect-video",
                )}
              >
                {image && c.image ? (
                  <Img
                    image={image}
                    alt={pickText(c.image.alt, locale)}
                    altLang={isFallback(c.image.alt, locale) ? "en" : undefined}
                    sizes={
                      big ? "(min-width: 761px) 640px, 100vw" : "(min-width: 600px) 300px, 100vw"
                    }
                    className="block h-full w-full object-cover"
                    pictureClassName="block h-full w-full"
                  />
                ) : null}
              </span>
              <span className="flex flex-1 flex-col gap-1.5 px-[18px] py-4">
                <span className="flex items-baseline justify-between gap-2">
                  <strong
                    className={cx(
                      "font-display leading-none font-semibold",
                      big ? "text-[56px] text-gold-light" : "text-[34px] text-gold-text",
                    )}
                  >
                    {c.year}
                  </strong>
                  <span
                    className={cx(
                      "text-right text-[11px] leading-[1.2] font-bold",
                      big ? "text-gold-light" : "text-action",
                    )}
                  >
                    <EditionLine conference={c} />
                    {big ? <> · {tp("current")}</> : null}
                  </span>
                </span>
                <span
                  className={cx("leading-[1.2] font-semibold", big ? "text-[22px]" : "text-[15px]")}
                >
                  <LocalText text={c.place} />
                </span>
              </span>
            </Link>
          );
        })}
      </div>
      <p className="m-0 mt-4 text-[13px] leading-[1.55] text-muted">{t("noConferenceWasHeldIn")}</p>
    </>
  );
}

/** One Global Conference: its landmark photograph and card line. */
export function ConferenceDetail({ item }: { item: ConferenceCard }) {
  const t = useTranslations("History");
  const locale = useLocale();
  const { conference: c, image } = item;
  return (
    <article className="max-w-[820px]">
      <div className="mb-[18px] aspect-[16/7] w-full overflow-hidden border border-gold-border bg-mint">
        {image && c.image ? (
          <Img
            image={image}
            alt={pickText(c.image.alt, locale)}
            altLang={isFallback(c.image.alt, locale) ? "en" : undefined}
            sizes="(min-width: 880px) 820px, 100vw"
            priority
            className="block h-full w-full object-cover"
            pictureClassName="block h-full w-full"
          />
        ) : null}
      </div>
      <p className="m-0 mb-4 text-[15px] leading-[1.4] font-semibold text-ink">
        <EditionLine conference={c} /> · <LocalText text={c.place} /> · {c.year}
      </p>
      <Link href="/history/conferences" className={cx(BACK, "mt-1.5")}>
        {t("allConferences")}
      </Link>
    </article>
  );
}

/** Souvenirs and commemorative publications by year, in their original wording. */
export function AnniversaryList({ years }: { years: AnniversaryYear[] }) {
  const t = useTranslations("History");
  return (
    <>
      <p className="m-0 mb-[22px] max-w-[86ch] border border-notice-line bg-note-bg px-3.5 py-3 text-sm leading-[1.55] font-medium text-notice-text">
        {t("eachPublicationIsListedWith")}
      </p>
      {years.map((y) => (
        <section
          key={y.year}
          className="grid grid-cols-[110px_minmax(0,1fr)] gap-5 border-t border-gold-border py-5 max-tablet:grid-cols-[72px_minmax(0,1fr)] max-tablet:gap-3"
        >
          <strong className="font-display text-[34px] leading-none font-semibold text-gold-text">
            {y.year}
          </strong>
          <ul className="m-0 grid list-none gap-2.5 p-0">
            {y.items.map((p) => (
              <li key={p.title.en} className="border border-gold-border bg-white p-3.5">
                <span className="block text-[11px] leading-none font-semibold tracking-[0.1em] text-gold-muted uppercase">
                  <LocalText text={p.kind} />
                </span>
                <strong className="mt-[5px] mb-1 block font-display text-xl leading-[1.25] font-semibold text-forest">
                  <LocalText text={p.title} />
                </strong>
                <span className="block font-serif text-sm leading-normal text-body">
                  {t("originalWording")}{" "}
                  {p.wording ? (
                    <q>
                      <LocalText text={p.wording} />
                    </q>
                  ) : (
                    <NeedData />
                  )}
                </span>
                {p.note ? (
                  <span className="mt-1.5 block text-xs leading-[1.4] font-medium text-desc">
                    <TokenText text={p.note} />
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
