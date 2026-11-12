import { getTranslations, setRequestLocale } from "next-intl/server";
import { NewsFrame } from "@/components/sections/news/NewsFrame";
import { NewsList, type NewsRow } from "@/components/sections/news/NewsList";
import { AnnouncementBadge } from "@/components/sections/news/parts";
import { Link } from "@/i18n/navigation";
import { getNews } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

export function generateMetadata({ params }: PageProps<"/[locale]/news">) {
  return messageMetadata(params, "/news", "news");
}

export default async function Page({ params }: PageProps<"/[locale]/news">) {
  setRequestLocale(await pageLocale(params));
  const [news, t, tn, nav] = await Promise.all([
    getNews(),
    getTranslations("NewsPage"),
    getTranslations("News"),
    getTranslations("Nav"),
  ]);
  const rows: NewsRow[] = news.map((n) => ({
    path: `/news/${n.year}/${n.slug}`,
    dateLabel: n.dateLabel,
    region: n.region,
    type: n.type,
    forum: n.forum,
    title: n.title,
    summary: n.summary,
    source: n.source,
  }));

  return (
    <NewsFrame tab="news" title={nav("wmcNews")} lede={t("newsLede")}>
      <p className="m-0 mb-4 flex flex-wrap items-center gap-2.5 text-[13.5px] leading-[1.45] font-medium text-body">
        <AnnouncementBadge />
        <span>
          {tn("officialNewsPublishedByThe")}{" "}
          <Link href="/news/press-coverage">{nav("pressCoverage")}</Link>.
        </span>
      </p>
      <ClientMessages islands={["newsList"]}>
        <NewsList items={rows} />
      </ClientMessages>
    </NewsFrame>
  );
}
