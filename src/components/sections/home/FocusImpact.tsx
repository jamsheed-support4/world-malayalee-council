import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { JOIN_LINK } from "@/lib/navigation";
import { Decor } from "./Decor";
import { FOCUS_ICONS, IMPACT_ICONS } from "./icons";

const FOCUS: ReadonlyArray<readonly [string, string]> = [
  ["communityWelfare", "reliefHousingAndCareFor"],
  ["educationAndSkills", "scholarshipsGuidanceAndTrainingFor"],
  ["cultureAndHeritage", "onamFestivalsLanguageLiteratureAnd"],
  ["economicEmpowerment", "enterpriseTradeAndLivelihoodSupport"],
  ["womenAndYouth", "womenSForumYouthForum"],
  ["socialResponsibility", "environmentHealthAndCivicAction"],
];

const IMPACT = [
  "strongerGlobalMalayaleeNetwork",
  "meaningfulCommunityInitiatives",
  "supportInEducationHealthAnd",
  "culturalExchangeAndGlobalUnity",
  "economicAndSocialEmpowerment",
] as const;

const KICKER = "m-0 text-[12.5px] leading-none font-semibold tracking-[0.08em] text-gold-deep";

/** Six focus areas: the description shows on hover or focus (always on touch screens). */
export async function FocusAreas() {
  const t = await getTranslations("Home");
  return (
    <section aria-labelledby="focus-title" className="relative overflow-hidden bg-mint">
      <Decor
        words={[
          { text: "സേവനം", className: "-bottom-[2%] -left-[1%] text-[170px] text-leaf opacity-5" },
        ]}
        art={[
          {
            kind: "palm",
            className: "top-[6%] right-[1%] h-[180px] w-[150px] text-watermark opacity-[0.09]",
          },
        ]}
      />
      <Container size="section" className="relative">
        <div className="pt-2">
          <h2
            id="focus-title"
            className="m-0 mb-3 font-display text-[clamp(27px,3.6vw,40px)] leading-[1.12] font-semibold text-forest"
          >
            {t("focusTitle")}
          </h2>
          <p className="m-0 mb-2 max-w-[min(760px,72%)] text-base leading-[1.7] text-balance text-muted max-nav:max-w-full">
            {t("focusSub")}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-y-1 pt-5 pb-3 tablet:grid-cols-3 wide:grid-cols-6">
          {FOCUS.map(([title, desc], i) => (
            <div
              key={title}
              tabIndex={0}
              className={cx(
                "group flex min-w-0 flex-col gap-2.5 border-band-rule px-[18px] py-[22px] max-sm:px-3",
                i % 2 !== 0 && "max-tablet:border-l",
                i % 3 !== 0 && "tablet:max-wide:border-l",
                i > 0 && "wide:border-l",
              )}
            >
              {FOCUS_ICONS[i]}
              <h3 className="m-0 font-display text-[21px] leading-[1.1] font-semibold text-utility">
                {t(title)}
              </h3>
              <p className="m-0 max-h-0 overflow-hidden font-serif text-sm leading-normal text-body opacity-0 transition-[max-height,opacity] duration-200 motion-reduce:transition-none group-focus-within:max-h-[240px] group-focus-within:opacity-100 group-hover:max-h-[240px] group-hover:opacity-100 pointer-coarse:max-h-[240px] pointer-coarse:opacity-100 [@media(hover:none)]:max-h-[240px] [@media(hover:none)]:opacity-100">
                {t(desc)}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

/** "Our impact" row and the "Together, we can" band. */
export async function ImpactFigures() {
  const t = await getTranslations("Home");
  return (
    <>
      <section aria-labelledby="impact-title" className="relative overflow-hidden bg-white">
        <Decor
          words={[
            {
              text: "കരുണ",
              className: "top-[8%] -right-[1%] text-[180px] text-watermark opacity-[0.055]",
            },
          ]}
          art={[
            {
              kind: "mandala",
              className: "-bottom-[8%] -left-[3%] size-[260px] text-leaf opacity-[0.06]",
            },
          ]}
        />
        <Container size="section" className="relative">
          <div className="pt-16 pb-4">
            <p className={cx(KICKER, "mb-2")}>{t("impactKicker")}</p>
            <h2
              id="impact-title"
              className="m-0 mb-1.5 font-display text-[clamp(27px,3.6vw,40px)] leading-[1.05] font-semibold text-utility"
            >
              {t("impactTitle")}
            </h2>
            <p className="m-0 max-w-[64ch] font-serif text-base leading-[1.6] text-body">
              {t("homesForFamiliesInNeed")}
            </p>
          </div>
          <ul className="m-0 grid list-none grid-cols-1 gap-y-1 p-0 pt-3 pb-16 tablet:grid-cols-3 wide:grid-cols-5">
            {IMPACT.map((key, i) => (
              <li
                key={key}
                className={cx(
                  "flex min-w-0 flex-col gap-3 border-band-rule px-5 py-6",
                  i > 0 && "max-tablet:border-t",
                  i % 3 !== 0 && "tablet:max-wide:border-l",
                  i > 0 && "wide:border-l",
                )}
              >
                {IMPACT_ICONS[i]}
                <h3 className="m-0 font-display text-xl leading-[1.15] font-semibold text-utility">
                  {t(key)}
                </h3>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="together-title" className="bg-pale-gold">
        <div aria-hidden="true" className="flex flex-col">
          <span className="h-[9px] bg-kasavu" />
          <span className="h-1 bg-pale-gold" />
          <span className="h-0.5 bg-kasavu" />
        </div>
        <Container
          size="section"
          className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] items-center gap-10 pt-14 pb-[60px]"
        >
          <div className="min-w-0">
            <p className={cx(KICKER, "mb-2.5")}>{t("togetherKicker")}</p>
            <h2
              id="together-title"
              className="m-0 max-w-[22ch] font-display text-[clamp(30px,4.6vw,46px)] leading-[1.06] font-semibold text-utility"
            >
              {t("togetherTitle")}
            </h2>
          </div>
          <div className="flex min-w-0 flex-wrap gap-3.5 tablet:justify-end">
            <Link
              href={JOIN_LINK.href}
              className="rounded-md bg-pink px-7 py-[17px] text-base leading-none font-semibold text-white no-underline hover:bg-pink-hover"
            >
              {t("registerYourInterest")}
            </Link>
            <Link
              href="/#projects"
              className="rounded-md border-[1.5px] border-utility px-7 py-4 text-base leading-none font-semibold text-utility no-underline hover:bg-pale-gold"
            >
              {t("supportAProject")}
            </Link>
          </div>
        </Container>
        <div aria-hidden="true" className="flex flex-col">
          <span className="h-0.5 bg-kasavu" />
          <span className="h-1 bg-pale-gold" />
          <span className="h-[9px] bg-kasavu" />
        </div>
      </section>
    </>
  );
}
