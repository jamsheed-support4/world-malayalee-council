import { getTranslations } from "next-intl/server";
import { Card, Container, LocalText, Portrait } from "@/components/ui";
import type { HomeContent, ImageInfo } from "@/lib/schemas/index.ts";
import { cx } from "@/lib/cx";
import { PersonName } from "../shared/Text";

export type LegacyCard = HomeContent["legacy"][number] & { image: ImageInfo | null };

/** A short gold rule with a diamond in the middle, as on WMC's sample design. Decorative. */
function GoldRule({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cx("flex items-center justify-center gap-2.5", className)}>
      <span className="h-px w-16 bg-kasavu max-tablet:w-10" />
      <span className="size-1.5 rotate-45 bg-kasavu" />
      <span className="h-px w-16 bg-kasavu max-tablet:w-10" />
    </span>
  );
}

/**
 * "Honouring Our Legacy": WMC's distinguished former Chairmen and President (WMC, 2 December
 * 2026). Below the Global Council photos on the home page. Three cards of one size and frame:
 * photo on top, name, post and years below as text.
 */
export async function LegacySection({ cards }: { cards: LegacyCard[] }) {
  const t = await getTranslations("HomePage");
  return (
    <section
      id="legacy"
      aria-labelledby="legacy-title"
      className="border-y border-gold-border bg-cream-soft py-20 max-nav:py-14"
    >
      <Container size="section">
        <header className="mb-12 text-center max-nav:mb-9">
          <div className="flex items-center justify-center gap-5 max-tablet:gap-3">
            <span aria-hidden="true" className="h-px max-w-40 flex-1 bg-kasavu" />
            <h2
              id="legacy-title"
              className="m-0 font-display text-[clamp(30px,4.2vw,44px)] leading-[1.08] font-semibold text-forest"
            >
              {t("legacyTitle")}
            </h2>
            <span aria-hidden="true" className="h-px max-w-40 flex-1 bg-kasavu" />
          </div>
          <p className="m-0 mt-3 font-display text-[clamp(18px,2vw,22px)] leading-[1.3] font-medium text-gold-text-strong italic">
            {t("legacySubtitle")}
          </p>
        </header>
        <ul className="m-0 mx-auto grid max-w-[1000px] list-none grid-cols-3 gap-8 p-0 max-nav:gap-5 max-tablet:max-w-[340px] max-tablet:grid-cols-1 max-tablet:gap-7">
          {cards.map((c) => (
            <li key={c.personId} className="flex">
              <Card top={4} className="flex w-full flex-col">
                <div className="border-b border-gold-border bg-pale-gold p-3 max-nav:p-2">
                  <div className="grid aspect-[4/5] place-items-center overflow-hidden border-2 border-kasavu bg-portrait-bg">
                    <Portrait
                      image={c.image}
                      name={c.name}
                      alt=""
                      sizes="(min-width: 1041px) 300px, (min-width: 641px) 30vw, 320px"
                      initialsClass="text-5xl text-gold-pale"
                    />
                  </div>
                </div>
                <div className="flex flex-1 flex-col items-center px-4 pt-5 pb-6 text-center max-nav:px-2.5 max-nav:pt-4 max-nav:pb-5">
                  <h3 className="m-0 font-display text-[26px] leading-[1.15] font-semibold text-forest max-nav:text-xl max-tablet:text-[26px]">
                    <PersonName>{c.name}</PersonName>
                  </h3>
                  <GoldRule className="my-3" />
                  <p className="m-0 text-[13px] leading-[1.4] font-semibold tracking-[0.12em] text-gold-text uppercase max-nav:text-[11.5px] max-nav:tracking-[0.08em] max-tablet:text-[13px] max-tablet:tracking-[0.12em]">
                    <LocalText text={c.position} />
                    <span aria-hidden="true" className="mx-2 text-kasavu">
                      |
                    </span>
                    <span className="sr-only">, </span>
                    <LocalText text={c.period} />
                  </p>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
