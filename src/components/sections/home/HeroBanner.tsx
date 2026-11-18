import { getLocale, getTranslations } from "next-intl/server";
import { Img } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { JOIN_LINK } from "@/lib/navigation";
import type { ImageInfo, LocalizedText } from "@/lib/schemas/index.ts";

type HeroBannerProps = {
  image: ImageInfo;
  mobile: ImageInfo;
  alt: LocalizedText;
};

/** Kerala panorama with the headline over a cream fade. Text sits at the bottom on phones. */
export async function HeroBanner({ image, mobile, alt }: HeroBannerProps) {
  const [t, tp, locale] = await Promise.all([
    getTranslations("Home"),
    getTranslations("HomePage"),
    getLocale(),
  ]);
  const ml = locale === "ml";
  const cta =
    "rounded-[5px] font-semibold leading-[1.2] no-underline transition-colors text-[min(0.98vw,15.5px)] px-[min(1.6vw,25px)] py-[min(0.95vw,15px)] max-hero:px-[18px] max-hero:py-[13.5px] max-hero:text-[14.5px]";

  return (
    <section id="top" className="bg-cream">
      <div className="relative mx-auto w-full max-w-[1600px] overflow-hidden max-hero:h-[calc(100svh-var(--hero-top,112px))] max-hero:max-h-[900px] hero:min-h-[min(calc(100svh-var(--hero-top,186px)),56vw)]">
        <Img
          image={image}
          art={{ image: mobile, media: "(max-width: 820px)" }}
          alt={alt.en}
          altLang="en"
          sizes="100vw"
          priority
          className="absolute inset-0 size-full object-cover object-[right_center] max-hero:object-top"
        />
        <div
          className={cx(
            "absolute flex flex-col",
            // Phones: pinned to the bottom over a fade to cream.
            "max-hero:inset-x-0 max-hero:bottom-0 max-hero:bg-linear-to-b max-hero:from-cream/0 max-hero:via-cream/90 max-hero:via-30% max-hero:to-cream/97 max-hero:px-5 max-hero:pt-24 max-hero:pb-[22px]",
            // Wider: left 70%, fading to the right.
            "hero:inset-y-0 hero:left-0 hero:w-[70%] hero:justify-center hero:bg-[linear-gradient(to_right,rgb(255_253_248/.97)_0,rgb(255_253_248/.95)_44%,rgb(255_253_248/.86)_56%,rgb(255_253_248/.66)_68%,rgb(255_253_248/.4)_80%,rgb(255_253_248/.16)_91%,rgb(255_253_248/0)_100%)] hero:pr-[19%] hero:pb-[min(2vw,28px)] hero:pl-[6%]",
          )}
        >
          <p
            className={cx(
              "m-0 mb-[min(1.2vw,18px)] leading-[1.4] text-forest max-hero:mb-2.5 max-hero:text-xs",
              ml
                ? "text-[min(1.07vw,17px)] font-bold"
                : "text-[min(0.9vw,14px)] font-semibold tracking-[0.2em] uppercase max-hero:tracking-[0.18em]",
            )}
          >
            {tp("heroEyebrow")}
          </p>
          <h1
            className={cx(
              "m-0 mb-[min(0.9vw,14px)] text-balance text-forest max-hero:mb-1.5 max-hero:text-[clamp(30px,8.6vw,38px)] max-hero:leading-[1.05]",
              ml
                ? "text-[min(3.6vw,58px)] leading-[1.2] font-bold"
                : "font-display text-[min(4.4vw,73px)] leading-[1.02] font-semibold tracking-[-0.01em]",
            )}
          >
            {t("heroHeadline")}
          </h1>
          <p
            className={cx(
              "m-0 mb-[min(1.1vw,18px)] font-bold text-gold-text max-hero:mb-2.5 max-hero:text-[clamp(19px,5.4vw,23px)]",
              ml
                ? "text-[min(2vw,32px)] leading-[1.3]"
                : "font-display text-[min(2.2vw,36px)] leading-[1.2]",
            )}
          >
            {t("heroSub")}
          </p>
          <p className="m-0 mb-[min(1.8vw,28px)] max-w-[84%] text-[min(1.22vw,19px)] leading-[1.55] text-ink max-hero:mb-4 max-hero:max-w-none max-hero:text-base max-hero:leading-normal max-hero:[@media(max-height:700px)]:hidden">
            {t("heroVision")}
          </p>
          <div className="flex flex-wrap gap-[min(1.25vw,18px)] max-hero:flex-col max-hero:items-start max-hero:gap-2.5">
            <Link href="/#regions" className={cx(cta, "bg-action text-white hover:bg-forest")}>
              {t("ctaExplore")} <span aria-hidden="true">→</span>
            </Link>
            <Link
              href={JOIN_LINK.href}
              className={cx(cta, "border border-watermark bg-white text-ink hover:bg-cream")}
            >
              {t("ctaJoin")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
