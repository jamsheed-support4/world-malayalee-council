import { getLocale, getTranslations } from "next-intl/server";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { Container, LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { JOIN_LINK } from "@/lib/navigation";
import type { Event, NewsItem, SiteContact, SocialNetwork } from "@/lib/schemas/index.ts";
import { Decor } from "./Decor";
import { ClientMessages } from "@/i18n/client-messages";

/** "21 August 2026", "August 2026" or "2026", as precise as the date is. */
function formatDate(date: string, locale: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const value = new Date(Date.UTC(y ?? 2000, (m ?? 1) - 1, d ?? 1));
  const options: Intl.DateTimeFormatOptions = d
    ? { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }
    : m
      ? { month: "long", year: "numeric", timeZone: "UTC" }
      : { year: "numeric", timeZone: "UTC" };
  return new Intl.DateTimeFormat(locale === "ml" ? "ml-IN" : "en-GB", options).format(value);
}

function eventDate(e: Event, locale: string): string | null {
  if (!e.start) return null;
  const start = formatDate(e.start, locale);
  return e.end && e.end !== e.start ? `${start} – ${formatDate(e.end, locale)}` : start;
}

const TAG =
  "inline-block rounded-full border border-sage-line bg-mint px-[9px] py-[5px] text-[11.5px] leading-none font-medium text-utility";

/** Latest news beside the upcoming events card. */
export async function NewsEvents({ news, events }: { news: NewsItem[]; events: Event[] }) {
  const [t, locale] = await Promise.all([getTranslations("Home"), getLocale()]);
  return (
    <section
      id="news"
      aria-labelledby="news-title"
      className="relative overflow-hidden bg-white py-28 max-tablet:py-16"
    >
      <Decor
        words={[
          {
            text: "വാർത്ത",
            className: "-bottom-[1%] -left-[1%] text-[170px] text-watermark opacity-5",
          },
        ]}
        art={[
          {
            kind: "mandala",
            className: "top-[6%] -right-[3%] size-[230px] text-leaf opacity-[0.06]",
          },
        ]}
      />
      <Container
        size="section"
        className="relative grid grid-cols-1 items-start gap-10 wide:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] wide:gap-14"
      >
        <div>
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2
              id="news-title"
              className="m-0 font-display text-[clamp(27px,3.6vw,40px)] leading-[1.04] font-semibold text-utility"
            >
              {t("newsroom")}
            </h2>
            <Link href="/news" className="tap text-sm leading-none font-semibold text-link">
              {t("allNews")}
            </Link>
          </div>
          {news.map((n) => (
            <article
              key={`${n.year}/${n.slug}`}
              className="grid grid-cols-1 gap-2.5 border-t border-line py-[22px] tablet:grid-cols-[140px_minmax(0,1fr)] tablet:gap-6"
            >
              <div>
                <p className="m-0 mb-2 text-[13px] leading-none font-medium text-muted">
                  <LocalText text={n.dateLabel} />
                </p>
                <span className={TAG}>
                  <LocalText text={n.region} />
                </span>
              </div>
              <div>
                <h3 className="m-0 mb-1.5 font-serif text-[21px] leading-[1.35] font-normal">
                  <Link
                    href={`/news/${n.year}/${n.slug}`}
                    className="tap text-ink-deep hover:text-pink"
                  >
                    <LocalText text={n.title} />
                  </Link>
                </h3>
                <p className="m-0 text-[15px] leading-[1.6] text-body">
                  <LocalText text={n.summary} />
                </p>
              </div>
            </article>
          ))}
        </div>
        <div id="events" className="border border-gold-border bg-pale-gold p-7 max-tablet:p-5">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="m-0 font-display text-[clamp(25px,3.2vw,32px)] leading-[1.04] font-semibold text-utility">
              {t("upcoming")}
            </h2>
            <Link href="/events" className="tap text-sm leading-none font-semibold text-link">
              {t("allEvents")}
            </Link>
          </div>
          {events.length ? (
            events.map((e) => (
              <article key={e.slug} className="border-t border-gold-border py-5">
                <p className="m-0 mb-1.5 text-[13px] leading-none font-semibold text-pink">
                  {eventDate(e, locale) ?? <NeedData />}
                </p>
                <h3 className="m-0 mb-1.5 font-display text-2xl leading-[1.08] font-semibold">
                  <Link href={`/events/${e.slug}`} className="tap text-utility hover:text-pink">
                    <LocalText text={e.title} />
                  </Link>
                </h3>
                {e.venue ? (
                  <p className="m-0 text-[14.5px] leading-normal text-body">
                    <LocalText text={e.venue} />
                  </p>
                ) : null}
              </article>
            ))
          ) : (
            <p className="m-0 border-t border-gold-border pt-[18px] pb-1 text-[14.5px] leading-normal">
              <NeedData />
            </p>
          )}
        </div>
      </Container>
    </section>
  );
}

const INVOLVE = [
  {
    title: "Home.joinWmc",
    text: "Home.membershipIsHeldThroughYour",
    cta: "Home.registerYourInterest",
    href: JOIN_LINK.href,
  },
  {
    title: "Nav.volunteer",
    text: "Home.giveTimeToAForum",
    cta: "Nav.volunteer",
    href: "/get-involved/volunteer",
  },
  {
    title: "Home.supportAProject",
    text: "Home.fundAHomeAScholarship",
    cta: "Common.support",
    href: "/get-involved/support-a-project",
  },
  {
    title: "Nav.partnerWithWmc",
    text: "Home.forGovernmentsInstitutionsAndCorporate",
    cta: "Home.contactUs",
    href: "/get-involved/partner",
  },
] as const;

/** Four ways to take part, on the dark green band. */
export async function GetInvolved() {
  const t = await getTranslations();
  return (
    <section
      id="join"
      aria-labelledby="join-title"
      className="relative overflow-hidden bg-utility bg-diagonal-lines py-28 text-mint max-tablet:py-16"
    >
      <Decor
        words={[
          { text: "ഒരുമ", className: "top-[2%] -left-[1%] text-[200px] text-kasavu opacity-10" },
        ]}
        art={[
          {
            kind: "lamp",
            className: "right-[3%] bottom-[4%] h-[200px] w-[120px] text-pale-gold opacity-[0.12]",
          },
        ]}
      />
      <Container size="section" className="relative">
        <h2
          id="join-title"
          className="m-0 mb-3 text-center font-display text-[clamp(30px,4.4vw,48px)] leading-[1.04] font-semibold text-pale-gold"
        >
          {t("Home.involveTitle")}
        </h2>
        <p className="mx-auto mt-0 mb-12 max-w-[56ch] text-center font-serif text-[19px] leading-[1.6] text-sage max-tablet:mb-[22px]">
          {t("Home.involveSub")}
        </p>
        <div className="grid grid-cols-1 gap-px border border-pale-gold/20 bg-pale-gold/20 tablet:grid-cols-2 wide:grid-cols-4">
          {INVOLVE.map((item) => (
            <div key={item.href} className="flex flex-col gap-3 bg-utility px-[26px] py-8">
              <h3 className="m-0 font-display text-[28px] leading-[1.05] font-semibold text-pale-gold">
                {t(item.title)}
              </h3>
              <p className="m-0 mb-auto font-serif text-base leading-[1.6] text-sage">
                {t(item.text)}
              </p>
              <Link
                href={item.href}
                className="mt-4 self-start rounded-md bg-pink px-[22px] py-[15px] text-[15px] leading-none font-semibold text-white no-underline hover:bg-pink-hover hover:text-white"
              >
                {t(item.cta)}
              </Link>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

const SOCIAL_ORDER: SocialNetwork[] = ["facebook", "linkedin", "instagram", "youtube"];
const SOCIAL_NAME: Record<SocialNetwork, string> = {
  facebook: "Facebook",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  youtube: "YouTube",
};

/** Official social channels beside the newsletter sign-up. */
export async function ChannelsNewsletter({ contact }: { contact: SiteContact }) {
  const t = await getTranslations("Home");
  return (
    <section
      aria-labelledby="channels-title"
      className="relative overflow-hidden bg-white py-24 max-tablet:py-16"
    >
      <Decor
        words={[
          {
            text: "ബന്ധം",
            className: "-right-[1%] bottom-0 text-[165px] text-watermark opacity-5",
          },
        ]}
        art={[
          {
            kind: "palm",
            className: "top-[4%] left-[1%] h-[168px] w-[140px] text-leaf opacity-[0.07]",
          },
        ]}
      />
      <Container
        size="section"
        className="relative grid grid-cols-1 items-center gap-10 wide:grid-cols-2 wide:gap-16"
      >
        <div>
          <h2
            id="channels-title"
            className="m-0 mb-3 font-display text-[clamp(25px,3.2vw,36px)] leading-[1.06] font-semibold text-utility"
          >
            {t("channels")}
          </h2>
          <p className="m-0 mb-6 max-w-[52ch] font-serif text-[17px] leading-[1.6] text-body">
            {t("oneGlobalBrandWithA")}
          </p>
          <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
            {SOCIAL_ORDER.map((network) => {
              const url = contact.social[network];
              return (
                <li key={network}>
                  {url ? (
                    <a
                      href={url}
                      rel="me noopener"
                      className="inline-flex rounded-md border border-sage-line px-4 py-3 max-nav:py-[14px] text-sm leading-none font-semibold text-utility"
                    >
                      {SOCIAL_NAME[network]}
                    </a>
                  ) : (
                    <span className="inline-flex flex-col gap-[5px] rounded-md border border-dashed border-sage-line px-4 py-3 text-sm leading-none font-semibold text-utility">
                      <span lang="en">{SOCIAL_NAME[network]}</span>
                      <NeedData className="text-[11px] leading-none" />
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        <div id="newsletter" className="border border-sage-line bg-mint p-7 max-tablet:p-5">
          <ClientMessages islands={["newsletterForm"]}>
            <NewsletterForm helpdesk={contact.emails.helpdesk} />
          </ClientMessages>
        </div>
      </Container>
    </section>
  );
}

/** Helpdesk contacts and four common questions. */
export async function HelpPolicies({ contact }: { contact: SiteContact }) {
  const t = await getTranslations("Home");
  const link = "tap text-[15px] leading-normal font-medium text-action";
  return (
    <section className="border-t border-rule-faint bg-cream py-[88px] max-tablet:py-16">
      <Container
        size="section"
        className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] items-start gap-12"
      >
        <div id="helpdesk">
          <h2 className="m-0 mb-3 font-display text-[clamp(25px,3.2vw,36px)] leading-[1.06] font-semibold text-forest">
            {t("helpTitle")}
          </h2>
          <p className="m-0 mb-5 font-serif text-[17px] leading-[1.6] text-body">{t("helpBody")}</p>
          <div className="grid gap-2.5">
            <a href={`tel:${contact.phone.tel}`} className={link}>
              {contact.phone.display}
            </a>
            <a href={`mailto:${contact.emails.helpdesk}`} className={link}>
              {contact.emails.helpdesk}
            </a>
            <a href={`mailto:${contact.emails.globalNrk}`} className={`${link} break-all`}>
              {contact.emails.globalNrk}
            </a>
          </div>
        </div>
        <div id="faq">
          <h2 className="m-0 mb-2 font-display text-[clamp(25px,3.2vw,36px)] leading-[1.06] font-semibold text-forest">
            {t("faqTitle")}
          </h2>
          {(["1", "2", "3", "4"] as const).map((n) => (
            <details key={n} className="group border-t border-line py-4">
              <summary className="flex cursor-pointer list-none justify-between gap-4 text-[17px] max-nav:py-2.5 leading-[1.4] font-semibold text-forest [&::-webkit-details-marker]:hidden">
                {t(`q${n}`)}
                <span
                  aria-hidden="true"
                  className="text-xl leading-none text-gold-text transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-2.5 mb-0 font-serif text-base leading-[1.65] text-body">
                {t(`a${n}`)}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
