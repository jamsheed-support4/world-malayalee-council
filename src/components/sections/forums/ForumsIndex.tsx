import { useTranslations } from "next-intl";
import { LocalText, NeedData, Portrait } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { Affiliate, Forum, ImageInfo } from "@/lib/schemas/index.ts";
import { PersonName } from "../shared/Text";

export type ForumCard = {
  forum: Forum;
  president: string | null;
  image: ImageInfo | null;
  /** Term label of the listed president ("2024–26"). */
  term: string | null;
};

const PILL =
  "rounded-full bg-gold-light px-[9px] py-[5px] text-[11px] leading-none font-bold text-forest";

export function ForumsIndex({
  cards,
  affiliates,
}: {
  cards: ForumCard[];
  affiliates: Affiliate[];
}) {
  const t = useTranslations("ForumsPage");
  const tf = useTranslations("Forums");
  const tc = useTranslations("Common");
  const core = cards.filter((c) => c.forum.core);
  const international = cards.filter((c) => !c.forum.core);

  return (
    <>
      <p className="m-0 mb-[26px] inline-block border border-notice-line bg-note-bg px-3.5 py-2.5 text-sm leading-normal font-semibold text-notice-text">
        {t("membershipOpen")}{" "}
        <span className="font-medium text-gold-faint">{tf("byLawsArtIvV")}</span>
      </p>

      <ul className="m-0 mb-10 flex list-none flex-wrap justify-center gap-4 p-0">
        {core.map(({ forum, president, image }) => (
          <li key={forum.slug} className="w-full min-[761px]:w-[calc((100%-16px)/2)]">
            <Link
              href={`/forums/${forum.slug}`}
              className="block h-full border-b-5 border-kasavu bg-forest p-7 text-pale-gold no-underline hover:bg-leaf hover:text-pale-gold max-tablet:p-5"
            >
              <span className="mb-3.5 flex items-center gap-3.5">
                <span className="grid size-16 flex-none place-items-center overflow-hidden rounded-full border-2 border-kasavu bg-action">
                  <Portrait
                    image={image}
                    name={president}
                    alt={president ?? ""}
                    sizes="64px"
                    initialsClass="text-xl text-gold-light"
                  />
                </span>
                <span>
                  <span className="block text-[11.5px] leading-[1.3] font-semibold tracking-[0.06em] text-gold-light uppercase">
                    {tf("globalPresident202628")}
                  </span>
                  <span className="mt-[3px] block font-display text-xl leading-[1.2] font-semibold text-white">
                    {president ? <PersonName>{president}</PersonName> : <NeedData onDark />}
                  </span>
                </span>
              </span>
              <strong className="block font-display text-[34px] leading-[1.1] font-semibold text-white">
                <LocalText text={forum.name} />
              </strong>
              <span className="mt-2 mb-3.5 block font-serif text-base leading-[1.6] text-foot-mail">
                <LocalText text={forum.purpose} />
              </span>
              <span className="flex flex-wrap gap-1.5">
                <span className={PILL}>{t("global")}</span>
                <span className={PILL}>{tc("regional")}</span>
                <span className={PILL}>{tc("provincial")}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="m-0 mb-1.5 font-display text-[32px] leading-[1.1] font-semibold text-forest">
        {tc("internationalForums")}
      </h2>
      <p className="m-0 mb-4 text-[14.5px] leading-[1.55] text-muted">
        {tf("globalCaucusesOfWmcMembers")}{" "}
        <span className="text-[12.5px] text-gold-faint">{tf("byLawsArtXiIii")}</span>
      </p>
      <ul className="m-0 mb-10 list-none border-t border-gold-border p-0">
        {international.map(({ forum, president, term }) => (
          <li
            key={forum.slug}
            className="grid grid-cols-1 gap-x-4 gap-y-1.5 border-b border-gold-border px-1 py-4 min-[901px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_minmax(0,1fr)_auto] min-[901px]:items-center"
          >
            <strong className="font-display text-[21px] leading-[1.2] font-semibold text-forest">
              <LocalText text={forum.name} />
            </strong>
            <span className="text-[14.5px] leading-normal text-body max-nav:text-base">
              <LocalText text={forum.purpose} />
            </span>
            <span className="text-[13.5px] leading-[1.35] font-medium text-ink">
              {president ? (
                <>
                  {t("president")} <PersonName>{president}</PersonName>
                  {forum.card.detail ? (
                    <>
                      {" · "}
                      <LocalText text={forum.card.detail} />
                    </>
                  ) : null}
                  {term ? ` · ${term}` : null}
                </>
              ) : (
                <span className="italic">
                  <NeedData />
                </span>
              )}
            </span>
            <Link
              href={`/forums/${forum.slug}`}
              className="tap text-[13.5px] leading-none font-semibold whitespace-nowrap text-action hover:text-gold-text"
            >
              {t("openForum")}
            </Link>
          </li>
        ))}
      </ul>

      {affiliates.map((a) => (
        <section
          key={a.slug}
          className="border-[1.5px] border-dashed border-dash-line bg-cream-soft px-6 py-[22px]"
        >
          <p className="m-0 mb-1.5 text-[11px] leading-none font-bold tracking-[0.1em] text-status-forming uppercase">
            <LocalText text={a.eyebrow} />
          </p>
          <h2 className="m-0 mb-2 font-display text-[26px] leading-[1.15] font-semibold text-forest">
            <LocalText text={a.name} />
          </h2>
          <p className="m-0 mb-2 max-w-[78ch] text-[15px] leading-[1.6] text-body">
            <LocalText text={a.text} />
          </p>
          <p className="m-0 text-[12.5px] leading-normal font-medium text-desc">
            {tc("source")}{" "}
            <Link href="/governance/by-laws#art-xi">
              <LocalText text={a.source} />
            </Link>
          </p>
        </section>
      ))}
    </>
  );
}
