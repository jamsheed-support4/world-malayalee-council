import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LocalText } from "@/components/ui";
import { NewsFrame } from "@/components/sections/news/NewsFrame";
import { AnnouncementBadge, NewsPills } from "@/components/sections/news/parts";
import { Link } from "@/i18n/navigation";
import { getNews, getNewsItem, getSiteContact } from "@/lib/data";
import { isFallback, pickText } from "@/lib/localized";
import { describe } from "@/lib/seo/describe";
import { articleJsonLd, JsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageLocale } from "@/lib/seo/page";

type Props = PageProps<"/[locale]/news/[year]/[slug]">;

export async function generateStaticParams() {
  return (await getNews()).map((n) => ({ year: String(n.year), slug: n.slug }));
}

async function load(params: Props["params"]) {
  const { year, slug } = await params;
  const item = /^\d{4}$/.test(year) ? await getNewsItem(Number(year), slug) : null;
  if (!item) notFound();
  return item;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const item = await load(params);
  const [t, tn] = await Promise.all([
    getTranslations({ locale, namespace: "Metadata" }),
    getTranslations({ locale, namespace: "News" }),
  ]);
  // The date line shown above the summary comes first, so the description differs from the
  // event page that has the same summary.
  const dateLine = `${pickText(item.dateLabel, locale)} ${tn("publishedByTheGlobalSecretariat")}.`;
  return pageMetadata({
    locale,
    path: `/news/${item.year}/${item.slug}`,
    title: t("newsItemTitle", { title: pickText(item.title, locale) }),
    description: describe(`${dateLine} ${pickText(item.summary, locale)}`),
    siteName: t("siteName"),
  });
}

export default async function Page({ params }: Props) {
  const locale = await pageLocale(params);
  setRequestLocale(locale);
  const item = await load(params);
  const [site, t, tn, tc, tm] = await Promise.all([
    getSiteContact(),
    getTranslations("NewsPage"),
    getTranslations("News"),
    getTranslations("Common"),
    getTranslations("Metadata"),
  ]);
  const email = site.emails.globalNrk;

  return (
    <NewsFrame tab="news" crumb={t("article")} title={<LocalText text={item.title} />}>
      <JsonLd
        json={articleJsonLd({
          kind: "NewsArticle",
          locale,
          path: `/news/${item.year}/${item.slug}`,
          headline: pickText(item.title, locale),
          description: describe(pickText(item.summary, locale)),
          datePublished: item.date,
          inLanguage: isFallback(item.title, locale) ? "en" : locale,
          author: null,
          siteName: tm("siteName"),
        })}
      />
      <article className="max-w-[760px]">
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <AnnouncementBadge />
          <NewsPills region={item.region} type={item.type} forum={item.forum} />
        </div>
        <p className="m-0 mb-[18px] text-sm leading-[1.4] font-semibold text-ink">
          <LocalText text={item.dateLabel} /> {tn("publishedByTheGlobalSecretariat")}
        </p>
        <p className="m-0 mb-[22px] font-serif text-xl leading-[1.65] text-ink-body">
          <LocalText text={item.summary} />
        </p>
        <div className="grid gap-1.5 border-t border-gold-border pt-3.5 text-[13px] leading-normal font-medium text-muted">
          <span>
            {tc("source")} <LocalText text={item.source} />
          </span>
          <span>
            {tn("mediaEnquiries")} <a href={`mailto:${email}?subject=Media%20enquiry`}>{email}</a>
          </span>
        </div>
        <Link
          href="/news"
          className="tap mt-[18px] inline-block text-sm leading-none font-semibold text-action no-underline hover:text-gold-text hover:underline"
        >
          {tn("allWmcNews")}
        </Link>
      </article>
    </NewsFrame>
  );
}
