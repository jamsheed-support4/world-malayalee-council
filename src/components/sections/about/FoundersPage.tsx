import { useTranslations } from "next-intl";
import { initials, LocalText, NeedData } from "@/components/ui";
import { EnquiryLink } from "@/components/forms/EnquiryLink";
import type { AboutContent, Founder } from "@/lib/schemas/index.ts";
import { Kicker, PersonName, SourceLine } from "../shared/Text";

function FounderRow({ founder }: { founder: Founder }) {
  const names = founder.names?.map((n) => n.name).join(", ") ?? null;
  return (
    <li className="grid grid-cols-[64px_minmax(0,1fr)] items-start gap-4 border border-gold-border bg-white p-[18px]">
      <span
        aria-hidden="true"
        className="grid size-16 place-items-center rounded-full border-2 border-kasavu bg-portrait-bg font-display text-[22px] leading-none font-semibold text-gold-pale"
      >
        {founder.names?.[0] ? initials(founder.names[0].name) : "?"}
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-baseline justify-between gap-2.5">
          <strong className="text-[13px] leading-[1.3] font-semibold tracking-[0.04em] text-gold-text uppercase">
            <LocalText text={founder.role} />
          </strong>
          <span className="text-[13px] leading-none font-semibold text-muted">{founder.years}</span>
        </span>
        <span className="mt-1.5 mb-1 block font-display leading-[1.2] font-semibold">
          {names ? (
            <PersonName className="text-[26px] text-forest">{names}</PersonName>
          ) : (
            <span className="text-xl italic">
              <NeedData />
            </span>
          )}
        </span>
        {founder.note !== undefined ? (
          <span className="block text-[14.5px] leading-[1.55] text-muted">
            {founder.note ? <LocalText text={founder.note} /> : <NeedData />}
          </span>
        ) : null}
        <SourceLine as="span" size="xs" className="mt-2 block">
          {founder.source ? <LocalText text={founder.source} /> : <NeedData />}
        </SourceLine>
      </span>
    </li>
  );
}

type FoundersProps = Pick<AboutContent, "founders" | "foundingBodies">;

export function FoundersPage({ founders, foundingBodies }: FoundersProps) {
  const t = useTranslations("About");
  const H2 = "m-0 mb-3.5 font-display text-[30px] leading-[1.1] font-semibold text-forest";

  return (
    <div className="grid grid-cols-1 items-start gap-7 min-[861px]:grid-cols-[minmax(0,1.35fr)_minmax(min(280px,100%),1fr)] min-[861px]:gap-12">
      <div className="min-w-0">
        <p className="m-0 mb-[26px] font-serif text-[19px] leading-[1.7] text-ink-body">
          {t("theCouncilWasFoundedBy")}
        </p>
        <h2 className={H2}>{t("rollOfFoundersAndFirst")}</h2>
        <ul className="m-0 mb-10 grid list-none gap-3 p-0">
          {founders.map((f, i) => (
            <FounderRow key={i} founder={f} />
          ))}
        </ul>
        <h2 className={H2}>{t("theFoundingBodies")}</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
          {foundingBodies.map((b) => (
            <div key={b.title.en} className="bg-forest p-5 text-pale-gold">
              <strong className="block font-display text-[22px] leading-[1.2] font-semibold text-white">
                <LocalText text={b.title} />
              </strong>
              <span className="mt-1.5 block text-[14.5px] leading-[1.55] text-sage">
                <LocalText text={b.text} />
              </span>
            </div>
          ))}
        </div>
        <SourceLine className="mt-2.5" href="/governance/by-laws#art-xxiii">
          {t("byLawsArticleXxiiiSpecial")}
        </SourceLine>
      </div>

      <aside className="grid gap-4">
        <div className="border border-dashed border-rule bg-note-bg px-5 py-[18px]">
          <p className="m-0 mb-1.5 text-[13px] leading-[1.3] font-bold text-note-text">
            {t("helpUsCompleteThisRoll")}
          </p>
          <p className="m-0 mb-3 text-[13.5px] leading-[1.6] text-ink-soft">
            {t("ifYouHold1995Convention")}
          </p>
          <EnquiryLink
            topic="general"
            className="inline-block rounded-[5px] border border-rule bg-white px-3.5 py-[11px] text-[13.5px] max-nav:py-[14.5px] leading-none font-semibold text-forest no-underline hover:bg-cream"
          >
            {t("shareARecord")}
          </EnquiryLink>
        </div>
        <div className="border border-gold-border bg-white px-5 py-[18px]">
          <Kicker className="mb-2 text-xs font-semibold tracking-[0.14em] text-gold-muted">
            {t("readingThisRoll")}
          </Kicker>
          <ul className="m-0 list-disc pl-[18px] text-[13.5px] leading-[1.7] text-body">
            <li>{t("rolesAndYearsComeFrom")}</li>
            <li>
              <em>
                <NeedData />
              </em>{" "}
              {t("meansTheRecordExistsBut")}
            </li>
            <li>{t("laterOfficeBearersAreListed")}</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
