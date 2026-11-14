import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { LocalText } from "@/components/ui";
import { NewsFrame } from "@/components/sections/news/NewsFrame";
import { PrintClippings, type Clipping } from "@/components/sections/news/PrintClippings";
import { SocialEmbed } from "@/components/sections/news/SocialEmbed";
import { ClientMessages } from "@/i18n/client-messages";
import { getImage, getPressCoverage } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/news/press-coverage">) {
  return messageMetadata(params, "/news/press-coverage", "press");
}

function PressSection({
  title,
  lede,
  children,
  last = false,
}: {
  title: string;
  lede: string;
  children: ReactNode;
  last?: boolean;
}) {
  return (
    <section className={last ? undefined : "mb-10"}>
      <h2 className="m-0 mb-1.5 font-display text-[30px] leading-[1.1] font-semibold text-forest">
        {title}
      </h2>
      <p className="m-0 mb-[18px] max-w-[70ch] text-[14.5px] leading-[1.55] text-muted">{lede}</p>
      {children}
    </section>
  );
}

export default async function Page({ params }: PageProps<"/[locale]/news/press-coverage">) {
  setRequestLocale(await pageLocale(params));
  const [press, covers, t, tn, nav] = await Promise.all([
    getPressCoverage(),
    Promise.all([
      getImage("assets/conference-group.jpeg"),
      getImage("assets/conference-lamp.jpeg"),
    ]),
    getTranslations("NewsPage"),
    getTranslations("News"),
    getTranslations("Nav"),
  ]);
  const clippings: Clipping[] = await Promise.all(
    press.print.map(async (p) => {
      const image = await getImage(p.image);
      if (!image) throw new Error(`No image variants for press clipping ${p.id}`);
      return {
        id: p.id,
        publication: p.publication,
        dateline: p.dateline,
        topic: p.topic,
        headline: p.headline,
        image,
      };
    }),
  );

  return (
    <ClientMessages islands={["pressCoverage"]}>
      <NewsFrame
        tab="press"
        crumb={nav("pressCoverage")}
        title={nav("pressCoverage")}
        lede={tn("whatNewspapersAndChannelsHave")}
      >
        <p className="m-0 mb-[30px] flex items-start gap-2.5 border border-l-0 border-gold-border bg-white px-4 py-3.5 text-sm leading-[1.55] text-body">
          <span className="flex-none rounded-full border border-third-line bg-note-bg px-[9px] py-[5px] text-[10.5px] leading-none font-bold tracking-[0.06em] whitespace-nowrap text-note-text uppercase">
            {t("thirdParty")}
          </span>
          <span>{t("thirdPartyNote")}</span>
        </p>

        <PressSection title={t("onlineTitle")} lede={t("onlineLede")}>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-4">
            {press.online.map((o) => (
              <a
                key={o.url}
                href={o.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col gap-2.5 border border-t-3 border-chip-line-soft border-t-kasavu bg-white p-[18px] text-ink no-underline transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:text-ink hover:no-underline hover:shadow-card-hover motion-reduce:transition-none"
              >
                <span className="flex items-baseline justify-between gap-2.5">
                  <strong
                    lang="en"
                    className="text-[13px] leading-[1.2] font-bold tracking-[0.02em] text-forest"
                  >
                    {o.outlet}
                  </strong>
                  <span className="text-xs leading-none font-medium text-gold-muted">
                    <LocalText text={o.language} />
                  </span>
                </span>
                <span className="font-display text-xl leading-[1.25] font-semibold [overflow-wrap:anywhere] text-forest">
                  <LocalText text={o.headline} />
                </span>
                <span className="mt-auto flex justify-between gap-2.5 text-[12.5px] leading-[1.3] font-medium text-muted">
                  <LocalText text={o.date} />
                  <span className="font-semibold text-action">
                    {t("readOn", { site: o.domain })}
                    <span className="sr-only"> {t("newTab")}</span>
                  </span>
                </span>
              </a>
            ))}
          </div>
        </PressSection>

        <PressSection title={t("socialTitle")} lede={t("socialLede")}>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] items-start gap-4">
            {press.social.map((s, i) => (
              <SocialEmbed
                key={s.url}
                post={{
                  platform: s.platform,
                  label: s.label,
                  url: s.url,
                  cover: covers[i % 2] ?? null,
                }}
              />
            ))}
          </div>
          <p className="m-0 mt-2.5 text-xs leading-normal font-medium text-desc">
            {t("socialNote")}
          </p>
        </PressSection>

        <PressSection title={t("printTitle")} lede={t("printLede")} last>
          <PrintClippings clippings={clippings} topics={press.topics} />
        </PressSection>
      </NewsFrame>
    </ClientMessages>
  );
}
