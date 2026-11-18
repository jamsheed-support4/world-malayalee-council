import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Img, KasavuDivider, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { FOOTER_COUNCIL, FOOTER_POLICIES, FOOTER_REGIONS } from "@/lib/navigation";
import type { ImageInfo, Region, SiteContact, SocialNetwork } from "@/lib/schemas/index.ts";
import { LanguageSwitch } from "./LanguageSwitch";
import { MlWord } from "@/components/ui/MlWord";

const SOCIAL_ICONS: Record<SocialNetwork, ReactNode> = {
  facebook: (
    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.1v3h2.5V21h2.9z" />
  ),
  instagram: (
    <path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm4.9-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM12 4.6c2.4 0 2.7 0 3.6.1 2.4.1 3.6 1.3 3.7 3.7.1.9.1 1.2.1 3.6s0 2.7-.1 3.6c-.1 2.4-1.3 3.6-3.7 3.7-.9.1-1.2.1-3.6.1s-2.7 0-3.6-.1c-2.4-.1-3.6-1.3-3.7-3.7-.1-.9-.1-1.2-.1-3.6s0-2.7.1-3.6C4.8 6 6 4.8 8.4 4.7c.9-.1 1.2-.1 3.6-.1zM12 3c-2.4 0-2.8 0-3.7.1C5 3.2 3.2 5 3.1 8.3 3 9.2 3 9.6 3 12s0 2.8.1 3.7c.1 3.3 1.9 5.1 5.2 5.2.9.1 1.3.1 3.7.1s2.8 0 3.7-.1c3.3-.1 5.1-1.9 5.2-5.2.1-.9.1-1.3.1-3.7s0-2.8-.1-3.7C20.8 5 19 3.2 15.7 3.1 14.8 3 14.4 3 12 3z" />
  ),
  youtube: (
    <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z" />
  ),
  linkedin: (
    <path d="M6.9 8.9H3.6V20h3.3V8.9zM5.2 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM20.4 13.6c0-3-.6-5-3.9-5-1.6 0-2.6.9-3.1 1.7V8.9h-3.2V20h3.3v-5.5c0-1.4.3-2.8 2.1-2.8 1.7 0 1.8 1.6 1.8 2.9V20h3.3l-.3-6.4z" />
  ),
};

const COLUMN_HEADING =
  "m-0 mb-[18px] text-xs leading-none font-bold tracking-[0.16em] text-foot-gold uppercase";
// 900px and below: each link is a 44px row (text plus padding), with no gap between rows.
const COLUMN_LINK =
  "text-[15.5px] leading-[1.35] font-medium text-foot-text hover:text-gold-light max-nav:py-[11.5px]";
const COLUMN_LIST = "flex flex-col gap-[13px] max-nav:gap-0";

/** Social icons. Links appear once WMC supplies the URLs; until then the icons show with <NeedData />. */
function Social({ social }: { social: SiteContact["social"] }) {
  const t = useTranslations("Shell");
  const networks = Object.keys(SOCIAL_ICONS) as SocialNetwork[];
  const missing = networks.some((n) => social[n] === null);
  const circle =
    "grid size-[34px] place-items-center rounded-full border border-pale-gold/28 text-white";

  return (
    <div
      role="group"
      aria-label={t("socialMedia")}
      className="flex flex-wrap items-center gap-2 border-l border-pale-gold/22 pl-3.5"
    >
      {networks.map((network) => {
        const url = social[network];
        const icon = (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-current">
            {SOCIAL_ICONS[network]}
          </svg>
        );
        return url ? (
          <a
            key={network}
            href={url}
            target="_blank"
            rel="noopener"
            aria-label={t(network)}
            title={t(network)}
            className={`${circle} hover:border-gold-light hover:bg-gold-light hover:text-forest`}
          >
            {icon}
          </a>
        ) : (
          <span
            key={network}
            role="img"
            aria-label={t(network)}
            title={t(network)}
            className={circle}
          >
            {icon}
          </span>
        );
      })}
      {missing ? <NeedData onDark className="text-[13px]" /> : null}
    </div>
  );
}

/** Site footer: kasavu edge, four columns, language pill, policies and social links. */
export function Footer({
  contact,
  regions,
  logo,
}: {
  contact: SiteContact;
  regions: Region[];
  logo: ImageInfo;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const regionName = new Map(regions.map((r) => [r.slug, r.name]));

  return (
    <>
      <KasavuDivider />
      <footer className="bg-utility text-foot-text">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-4 px-[clamp(20px,4vw,40px)] pt-11 pb-[34px] tablet:grid-cols-2 tablet:gap-8 wide:grid-cols-[minmax(0,1.7fr)_repeat(3,minmax(0,1fr))] wide:gap-10">
          <div className="min-w-0">
            <Link
              href="/"
              className="inline-block rounded-xl border-3 border-logo-frame bg-white px-3.5 py-2.5 ring-2 ring-logo-ring"
            >
              <Img
                image={logo}
                alt={t("Shell.logoAlt")}
                sizes="180px"
                className="block h-auto w-[180px]"
              />
            </Link>
            <p
              lang="ml"
              className="mt-[18px] mb-3 mlw-host font-ml text-[19px] leading-[1.3] font-bold text-foot-gold"
            >
              <MlWord text={t("Shell.malayalamName")} size={19} lineHeight={1.3} />
            </p>
            <p className="m-0 mb-3 max-w-[22ch] font-serif text-[21px] leading-[1.35] font-semibold text-white">
              {t("Home.ft1")}
            </p>
            <p className="m-0 text-[13px] leading-normal font-medium text-foot-muted">
              {t("Home.footerTagline")}
            </p>
          </div>

          <nav aria-label={t("Shell.regions")} className="min-w-0">
            <p className={COLUMN_HEADING}>{t("Shell.regions")}</p>
            <div className={COLUMN_LIST}>
              {FOOTER_REGIONS.map((r) => {
                const name = regionName.get(r.slug);
                const label = r.label
                  ? t(r.label)
                  : name && locale === "ml" && name.ml
                    ? name.ml
                    : name?.en;
                return label ? (
                  <Link key={r.slug} href={r.href} className={COLUMN_LINK}>
                    {label}
                  </Link>
                ) : null;
              })}
            </div>
          </nav>

          <nav aria-label={t("Home.ft3")} className="min-w-0">
            <p className={COLUMN_HEADING}>{t("Home.ft3")}</p>
            <div className={COLUMN_LIST}>
              {FOOTER_COUNCIL.map((link) => (
                <Link key={link.label} href={link.href} className={COLUMN_LINK}>
                  {t(link.label)}
                </Link>
              ))}
            </div>
          </nav>

          <div className="min-w-0">
            <p className={COLUMN_HEADING}>{t("Home.ft9")}</p>
            <div className={COLUMN_LIST}>
              <a href={`tel:${contact.phone.tel}`} className={`${COLUMN_LINK} wrap-anywhere`}>
                {contact.phone.display}
              </a>
              <a
                href={`mailto:${contact.emails.helpdesk}`}
                className="text-foot-mail hover:text-gold-light max-nav:py-[11px]"
              >
                {contact.emails.helpdesk}
              </a>
              <a
                href={`mailto:${contact.emails.globalNrk}`}
                className={`${COLUMN_LINK} wrap-anywhere`}
              >
                {contact.emails.globalNrk}
              </a>
              <p className="m-0 mt-0.5 text-[13.5px] leading-[1.6] text-foot-soft max-nav:mt-2">
                {t("Home.ft11")}
                <br />
                {t("Home.ft12")}
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[1200px] px-[clamp(20px,4vw,40px)]">
          <div className="flex flex-wrap items-center gap-x-[26px] gap-y-3.5 border-t border-foot-gold/35 pt-5 pb-[26px]">
            <LanguageSwitch variant="footer" />
            <p className="m-0 flex-[1_1_320px] text-[13px] leading-normal text-foot-muted">
              {t("Home.ft13")}
            </p>
            <nav
              aria-label={t("Home.ft14")}
              className="flex flex-wrap items-center gap-x-[22px] gap-y-2.5 text-[13.5px] leading-none font-semibold max-nav:-mx-2 max-nav:gap-x-1 max-nav:gap-y-0"
            >
              {FOOTER_POLICIES.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-foot-text hover:text-gold-light max-nav:inline-flex max-nav:min-h-11 max-nav:min-w-11 max-nav:items-center max-nav:justify-center max-nav:px-2"
                >
                  {t(link.label)}
                </Link>
              ))}
            </nav>
            <Social social={contact.social} />
          </div>
        </div>
      </footer>
    </>
  );
}
