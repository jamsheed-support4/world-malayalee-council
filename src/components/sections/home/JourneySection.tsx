import { Fragment } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { Container, Img, LocalText } from "@/components/ui";
import { isFallback, pickText } from "@/lib/localized";
import type { Conference, ImageInfo } from "@/lib/schemas/index.ts";
import { Decor } from "./Decor";
import { JourneyCarousel } from "./JourneyCarousel";

export type JourneyStop = Conference & { picture: ImageInfo | null };

const TEXT = "max-tablet:col-start-2 m-0";

/** "Our journey, 1995 to 2026": one stop per Biennial Global Conference. */
export async function JourneySection({ stops }: { stops: JourneyStop[] }) {
  const [t, tp, locale] = await Promise.all([
    getTranslations("Home"),
    getTranslations("HomePage"),
    getLocale(),
  ]);

  const slides = stops.map((c) => (
    <Fragment key={c.year}>
      <div aria-hidden="true" className="ml-3 h-[22px] w-px bg-tick max-tablet:hidden" />
      <div
        aria-hidden="true"
        className="mb-3 ml-2 size-[9px] rounded-full bg-utility max-tablet:absolute max-tablet:top-10 max-tablet:-left-[26px] max-tablet:m-0 max-tablet:size-2.5 max-tablet:-translate-x-px max-tablet:shadow-[0_0_0_3px_var(--color-mint)]"
      />
      {c.picture && c.image ? (
        <Img
          image={c.picture}
          alt={pickText(c.image.alt, locale)}
          altLang={isFallback(c.image.alt, locale) ? "en" : undefined}
          sizes="(min-width: 1181px) 260px, (min-width: 641px) 30vw, 92px"
          pictureClassName="max-tablet:col-start-1 max-tablet:row-span-8 max-tablet:row-start-1"
          className="mb-3 block aspect-square h-auto w-full border border-frame object-cover max-tablet:m-0 max-tablet:size-[92px]"
        />
      ) : (
        <div className="mb-3 aspect-square w-full border border-frame bg-mint max-tablet:col-start-1 max-tablet:row-span-8 max-tablet:row-start-1 max-tablet:m-0 max-tablet:size-[92px]" />
      )}
      <p className={`${TEXT} font-display text-[22px] leading-none font-semibold text-utility`}>
        {c.year}
      </p>
      {c.journey ? (
        <>
          <p
            className={`${TEXT} mt-[3px] text-[11px] leading-[1.3] font-semibold tracking-[0.03em] text-gold-text-strong max-tablet:text-xs`}
          >
            <LocalText text={c.journey.caption} />
          </p>
          <p className={`${TEXT} mt-1 text-[13px] leading-[1.35] font-medium text-body`}>
            <LocalText text={c.journey.city} />
          </p>
          {c.journey.line ? (
            <p className={`${TEXT} mt-[3px] text-xs leading-[1.45] text-muted`}>
              <LocalText text={c.journey.line} />
            </p>
          ) : null}
          {c.journey.tag ? (
            <p
              className={`${TEXT} mt-0.5 text-[11.5px] leading-[1.3] text-muted max-tablet:text-xs`}
            >
              <LocalText text={c.journey.tag} />
            </p>
          ) : null}
        </>
      ) : null}
    </Fragment>
  ));

  return (
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="cv-section relative overflow-hidden bg-mint py-28 [--cv-h:2150px] max-tablet:py-16 tablet:[--cv-h:780px] wide:[--cv-h:820px]"
    >
      <Decor
        words={[
          {
            text: "യാത്ര",
            className: "top-[2%] right-[1%] text-[190px] text-watermark opacity-[0.06]",
          },
        ]}
        art={[
          {
            kind: "boat",
            className: "bottom-[3%] -left-[2%] h-[158px] w-[420px] text-leaf opacity-[0.08]",
          },
        ]}
      />
      <Container size="section" className="relative">
        <h2
          id="journey-title"
          className="m-0 mb-3 font-display text-[clamp(30px,4.4vw,48px)] leading-[1.04] font-semibold text-utility"
        >
          {t("journeyTitle")}
        </h2>
        <p className="m-0 mb-10 max-w-[62ch] font-serif text-lg leading-[1.6] text-body max-tablet:mb-[22px]">
          {t("fifteenBiennialGlobalConferencesNumbered")}
        </p>
      </Container>
      <div className="relative">
        <JourneyCarousel
          slides={slides}
          prevLabel={tp("journeyPrev")}
          nextLabel={tp("journeyNext")}
        />
      </div>
    </section>
  );
}
