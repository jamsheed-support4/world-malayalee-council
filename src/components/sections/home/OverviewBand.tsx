import { Fragment } from "react";
import { getTranslations } from "next-intl/server";
import { Container, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import type { StatKey, Stats } from "@/lib/schemas/index.ts";
import { CheckIcon } from "./icons";

/** Figures in "WMC in numbers", in reference order, with their label keys. */
const FIGURES: ReadonlyArray<readonly [StatKey, string]> = [
  ["yearsOfService", "lYears"],
  ["regionalCouncils", "lRegional"],
  ["provinces", "lProv"],
  ["countries", "lCountries"],
  ["unitsInKerala", "lUnits"],
  ["members", "mem1"],
  ["globalConferences", "lConf"],
];

/** Column borders: one column on phones, two up to 1040px, four above. */
const COLUMN = [
  "",
  "max-tablet:border-t max-tablet:pt-6 tablet:border-l",
  "max-tablet:border-t max-tablet:pt-6 wide:border-l",
  "max-tablet:border-t max-tablet:pt-6 tablet:border-l",
];

const H2 = "m-0 mb-3 font-display text-[26px] leading-[1.08] font-semibold text-utility";
const MORE = "mt-3 mb-0 text-[13px] leading-none font-semibold";

/** About, objectives, member values and figures, in four columns under the hero. */
export async function OverviewBand({ stats }: { stats: Stats }) {
  const t = await getTranslations("Home");
  const cols = [
    <Fragment key="about">
      <h2 className={H2}>{t("navAbout")}</h2>
      <p className="m-0 mb-2.5 font-serif text-[15.5px] leading-[1.6] text-body">
        {t("aboutText")}
      </p>
      <p className="m-0 text-[13.5px] leading-[1.55] font-medium text-muted">{t("foundedLine")}</p>
      <p className={MORE}>
        <Link href="/about/our-story" className="tap text-leaf">
          {t("aboutWmc")}
        </Link>
      </p>
    </Fragment>,
    <Fragment key="objectives">
      <h2 className={H2}>{t("objectives")}</h2>
      <p className="m-0 mb-2.5 font-serif text-[15.5px] leading-[1.6] text-body">
        {t("toBringMalayaleesWorldwideTogether")}
      </p>
      <p className="m-0 font-serif text-[13.5px] leading-[1.55] text-muted">
        {t("weWorkThroughSecularismAnd")}
      </p>
      <p className={MORE}>
        <Link href="/about/objectives-and-values" className="tap text-leaf">
          {t("allFiveObjectives")}
        </Link>
      </p>
    </Fragment>,
    <Fragment key="values">
      <h2 className={H2}>{t("askMember")}</h2>
      <ul className="m-0 flex list-none flex-col gap-[9px] p-0">
        {(["v1", "v2", "v3", "v4", "v5"] as const).map((k) => (
          <li
            key={k}
            className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] font-medium text-body"
          >
            <CheckIcon />
            <span>{t(k)}</span>
          </li>
        ))}
      </ul>
    </Fragment>,
    <Fragment key="numbers">
      <h2 className={H2}>{t("inNumbers")}</h2>
      <dl className="m-0 flex flex-col gap-[9px]">
        {FIGURES.map(([key, label], i) => {
          const value = stats[key]?.value ?? null;
          return (
            <div
              key={key}
              className={cx(
                "flex items-baseline justify-between gap-3",
                i < FIGURES.length - 1 && "border-b border-row pb-[7px]",
              )}
            >
              <dt className="text-sm leading-[1.3] font-medium text-muted">{t(label)}</dt>
              <dd className="m-0 text-right">
                {value === null ? (
                  <NeedData className="text-[13px] leading-[1.3]" />
                ) : (
                  <span className="font-display text-[25px] leading-none font-semibold text-gold-text">
                    {value}
                  </span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-3 mb-0 border-l-3 border-kasavu bg-mint-soft px-3 py-[9px] text-[13px] leading-normal font-medium text-leaf">
        {t("ourGoalDoubleTheNumber")}
      </p>
    </Fragment>,
  ];

  return (
    <section id="about" className="bg-white">
      <Container size="section">
        <div className="grid grid-cols-1 gap-y-[18px] pt-11 pb-12 tablet:grid-cols-2 tablet:gap-y-7 wide:grid-cols-4 wide:gap-y-0">
          {cols.map((col, i) => (
            <div key={i} className={cx("min-w-0 border-band-rule px-[26px]", COLUMN[i])}>
              {col}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
