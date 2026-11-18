import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArticleList, type ArticleCard } from "@/components/sections/resources/ArticleList";
import {
  articleSummary,
  kindKey,
  readingMinutes,
} from "@/components/sections/resources/article-parts";
import { ResourcesFrame } from "@/components/sections/resources/ResourcesFrame";
import { EnquiryLink } from "@/components/forms/EnquiryLink";
import { getArticles } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

type Props = PageProps<"/[locale]/resources/articles">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const [t, articles] = await Promise.all([
    getTranslations({ locale, namespace: "Metadata" }),
    getArticles(),
  ]);
  return pageMetadata({
    locale,
    path: "/resources/articles",
    title: t("articlesTitle"),
    description: t("articlesDescription", { count: articles.length }),
    siteName: t("siteName"),
  });
}

export default async function Page({ params }: Props) {
  setRequestLocale(await pageLocale(params));
  const [articles, t, tr, nav] = await Promise.all([
    getArticles(),
    getTranslations("ResourcesPage"),
    getTranslations("Resources"),
    getTranslations("Nav"),
  ]);
  const cards: ArticleCard[] = articles.map((a) => ({
    slug: a.slug,
    lang: a.lang,
    kind: t(kindKey(a.kind)),
    title: a.title,
    author: a.author,
    summary: articleSummary(a),
    minutes: readingMinutes(a),
  }));

  return (
    <ResourcesFrame
      tab="articles"
      title={nav("articlesAndPerspectives")}
      lede={tr("contributedWritingFromMembersAnd")}
    >
      <div className="mb-[18px] flex items-start gap-3 border border-l-4 border-notice-line border-l-kasavu bg-note-bg px-4 py-[13px]">
        <span aria-hidden="true" className="mt-1.5 size-2 flex-none rotate-45 bg-kasavu" />
        <p className="m-0 text-sm leading-[1.55] font-semibold text-notice-text">
          {t("articlesNotice", { count: articles.length })}
        </p>
      </div>
      <ClientMessages islands={["resources"]}>
        <ArticleList articles={cards} />
      </ClientMessages>
      <EnquiryLink
        topic="general"
        className="tap mt-5 inline-block text-sm leading-none font-semibold text-action no-underline hover:text-gold-text hover:underline"
      >
        {tr("proposeAnArticle")}
      </EnquiryLink>
    </ResourcesFrame>
  );
}
