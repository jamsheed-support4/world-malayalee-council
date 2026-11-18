import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CONTACT_MENU, FAQ_LINK } from "@/lib/navigation";
import type { SiteContact } from "@/lib/schemas/index.ts";
import { ContactMenu } from "./ContactMenu";
import { LanguageSwitch } from "./LanguageSwitch";

function MailIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5">
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M3.5 6l8.5 7 8.5-7" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

const Divider = ({ className = "" }: { className?: string }) => (
  <span aria-hidden="true" className={`h-4 w-px bg-pale-gold/25 ${className}`} />
);

/** Green bar above the header: secretariat note, NRK email, language switch, FAQ and Contact. */
export function UtilityBar({ contact }: { contact: SiteContact }) {
  const t = useTranslations();
  const mail = contact.emails.globalNrk;

  return (
    <div className="bg-utility text-mint">
      <div className="mx-auto flex max-w-[1600px] items-center justify-end gap-x-5 gap-y-2.5 px-[clamp(28px,4.2vw,76px)] py-[11px] text-[13px] leading-none font-medium max-desktop:flex-nowrap max-desktop:gap-3 max-tablet:justify-start max-tablet:px-3.5 max-tablet:py-2 max-sm:gap-2 max-sm:px-3 max-sm:py-[7px]">
        <p className="m-0 mr-auto hidden items-center gap-2 text-xs whitespace-nowrap opacity-72 desktop:flex">
          {t("Home.globalSecretariatWorldmalayaleecouncilOr")}
        </p>
        <a
          href={`mailto:${mail}`}
          className="hidden items-center gap-1.5 text-mint hover:text-gold-light mail:flex"
        >
          <MailIcon />
          {mail}
        </a>
        <div className="flex flex-none items-center gap-[18px] max-desktop:gap-3.5 max-tablet:min-w-0 max-tablet:flex-auto max-tablet:justify-between max-tablet:gap-3">
          <LanguageSwitch variant="bar" />
          <Divider className="max-sm:hidden" />
          <Link href={FAQ_LINK.href} className="tap text-mint hover:text-gold-light max-sm:hidden">
            {t(FAQ_LINK.label)}
          </Link>
          <ContactMenu />
          <Link
            href={CONTACT_MENU.href}
            className="tap flex min-h-10 items-center text-mint hover:text-gold-light tablet:hidden"
          >
            {t(CONTACT_MENU.label)}
          </Link>
        </div>
      </div>
    </div>
  );
}
