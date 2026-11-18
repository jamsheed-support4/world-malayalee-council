import { useLocale, useTranslations } from "next-intl";
import { Button, Img } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { JOIN_LINK, SEARCH_LINK } from "@/lib/navigation";
import type { ImageInfo } from "@/lib/schemas/index.ts";
import { HeaderBehaviour } from "./HeaderBehaviour";
import { MegaMenu, type MenuArgs } from "./MegaMenu";
import { MobileNav } from "./MobileNav";

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[19px]">
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Logo, wordmark and tagline. Shrinks to the compact logo once the page is scrolled. */
function Brand({ logo }: { logo: ImageInfo }) {
  const t = useTranslations();
  const name = t("Metadata.siteName");
  const tagline = t("Home.footerTagline");

  return (
    <Link
      href="/"
      aria-label={t("Shell.homeLink", { name, tagline })}
      className="flex min-h-11 flex-none items-center no-underline max-sm:min-w-0 max-sm:flex-auto"
    >
      <span className="flex items-center gap-[clamp(10px,1.1vw,18px)] compact:group-data-compact/head:gap-[clamp(8px,0.8vw,12px)] max-sm:gap-2">
        <Img
          image={logo}
          alt=""
          sizes="104px"
          priority
          pictureClassName="contents"
          className="block h-auto w-[clamp(64px,6.4vw,104px)] flex-none compact:group-data-compact/head:w-[clamp(48px,4.4vw,70px)] group-data-expand/head:origin-[30%_50%] group-data-expand/head:animate-logo-in max-compact:w-[46px] max-sm:w-[38px] motion-reduce:animate-none"
        />
        <span className="flex min-w-0 flex-col items-start gap-[clamp(5px,0.5vw,8px)] group-data-compact/head:gap-0">
          {/* The wordmark is the logo: it stays in English on Malayalam pages. */}
          <span
            lang="en"
            className="font-wordmark text-[clamp(19px,1.85vw,30px)] leading-[0.92] font-bold tracking-[0.01em] whitespace-nowrap text-wordmark uppercase compact:group-data-compact/head:text-[clamp(18px,1.6vw,26px)] max-compact:text-base max-sm:text-[13px] max-sm:leading-[1.05] max-xs:text-xs"
          >
            {t("Shell.wordmarkTop")}
            <br />
            {t("Shell.wordmarkBottom")}
          </span>
          <span className="rounded-full bg-tag px-2.5 py-1 text-[clamp(9px,0.72vw,11.5px)] max-nav:text-xs leading-none font-semibold whitespace-nowrap text-white group-data-compact/head:hidden max-tagline:hidden">
            {tagline}
          </span>
        </span>
      </span>
    </Link>
  );
}

/** Main header: brand, mega-menu (or hamburger at 900px and below), Join WMC and search. */
export function Header({ args, logo }: { args: MenuArgs; logo: ImageInfo }) {
  const t = useTranslations();
  const navLabel = t("Shell.mainNav");
  const locale = useLocale();

  return (
    <HeaderBehaviour
      slimLabel={t("Metadata.siteName")}
      showMenuLabel={t("Shell.showMenu")}
      wrapNav={locale === "ml"}
    >
      <Brand logo={logo} />
      <MegaMenu args={args} label={navLabel} />
      <div className="ml-[clamp(16px,1.6vw,28px)] flex flex-none flex-nowrap items-center gap-[clamp(12px,1.2vw,20px)] max-desktop:ml-auto navwrap:ml-auto max-nav:gap-2 max-sm:gap-1.5">
        <Button
          href={JOIN_LINK.href}
          size="header"
          className={cx(
            "tap flex-none max-compact:px-3 max-compact:py-[9px] max-compact:text-[13.5px] max-sm:px-[11px] max-sm:py-2 max-sm:text-[12.5px] max-sm:whitespace-nowrap max-xs:px-[9px] max-xs:py-[7px] max-xs:text-xs",
            // "WMC-യിൽ ചേരുക" is twice as wide as "Join WMC": at 400px and below it goes on two
            // lines so the wordmark keeps its room.
            // It also keeps the compact size up to 640px: at full size the header is 535px wide.
            locale === "ml" &&
              "max-tablet:px-3 max-tablet:py-[9px] max-tablet:text-[13.5px] max-xs:max-w-[76px] max-xs:text-center max-xs:leading-[1.15] max-xs:whitespace-normal",
          )}
        >
          {t(JOIN_LINK.label)}
        </Button>
        <Link
          href={SEARCH_LINK.href}
          aria-label={t(SEARCH_LINK.label)}
          className="tap grid size-8 flex-none place-items-center text-forest hover:text-action max-compact:size-[34px] max-xs:hidden"
        >
          <SearchIcon />
        </Link>
        <MobileNav args={args} label={navLabel} />
      </div>
    </HeaderBehaviour>
  );
}
