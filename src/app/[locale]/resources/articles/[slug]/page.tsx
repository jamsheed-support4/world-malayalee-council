import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  articleSummary,
  kindKey,
  LanguageName,
  readingMinutes,
} from "@/components/sections/resources/article-parts";
import { ResourcesFrame } from "@/components/sections/resources/ResourcesFrame";
import { Link } from "@/i18n/navigation";
import { getArticle, getArticles } from "@/lib/data";
import { describe } from "@/lib/seo/describe";
import { articleJsonLd, JsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageLocale } from "@/lib/seo/page";

type Props = PageProps<"/[locale]/resources/articles/[slug]">;

/** The Souvenir these pieces were published in came out in August 2026. */
const PUBLISHED = "2026-08";

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

async function load(params: Props["params"]) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  return article;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const article = await load(params);
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return pageMetadata({
    locale,
    path: `/resources/articles/${article.slug}`,
    title: t("articleTitle", { title: article.title }),
    description: describe(articleSummary(article).replace(/…$/, "")),
    siteName: t("siteName"),
  });
}

const BACK = "cursor-pointer text-sm leading-none font-semibold no-underline hover:no-underline";

export default async function Page({ params }: Props) {
  const locale = await pageLocale(params);
  setRequestLocale(locale);
  const article = await load(params);
  const [t, tr, tc, tm, nav] = await Promise.all([
    getTranslations("ResourcesPage"),
    getTranslations("Resources"),
    getTranslations("Common"),
    getTranslations("Metadata"),
    getTranslations("Nav"),
  ]);
  const path = `/resources/articles/${article.slug}`;

  return (
    <ResourcesFrame
      tab="articles"
      title={nav("articlesAndPerspectives")}
      titleAs="p"
      lede={tr("contributedWritingFromMembersAnd")}
    >
      <JsonLd
        json={articleJsonLd({
          kind: "Article",
          locale,
          path,
          headline: article.title,
          description: describe(articleSummary(article).replace(/…$/, "")),
          datePublished: PUBLISHED,
          inLanguage: article.lang,
          author: article.author,
          siteName: tm("siteName"),
        })}
      />
      <article className="mx-auto max-w-[760px] border border-t-4 border-gold-border border-t-kasavu bg-white p-[clamp(22px,4vw,44px)]">
        <Link
          href="/resources/articles"
          className={`${BACK} tap mb-[18px] inline-block text-action hover:text-gold-text`}
        >
          {t("allArticles")}
        </Link>
        <p className="m-0 mb-2.5 flex flex-wrap items-center gap-2">
          <span className="bg-forum-bg px-2 py-[5px] text-[10.5px] leading-none font-bold tracking-[0.12em] text-forum uppercase">
            {t(kindKey(article.kind))}
          </span>
          <span className="text-xs leading-normal font-semibold text-gold-muted">
            <LanguageName lang={article.lang} /> ·{" "}
            {t("minRead", { count: readingMinutes(article) })} · {tc("n2026Souvenir")}
          </span>
        </p>
        <div lang={article.lang}>
          <h1 className="m-0 mb-2.5 font-display text-[clamp(30px,4vw,42px)] leading-[1.12] font-semibold text-forest">
            {article.title}
          </h1>
          <p className="m-0 mb-[22px] border-b border-rule-faint pb-[18px] text-[15px] leading-normal font-semibold text-body">
            {article.author}
          </p>
          {article.blocks.map((b, i) =>
            b.type === "h" ? (
              <h2
                key={i}
                className="mx-0 mt-[26px] mb-2.5 font-display text-2xl leading-[1.2] font-semibold text-forest"
              >
                {b.text}
              </h2>
            ) : b.type === "quote" ? (
              <blockquote
                key={i}
                className="mx-0 mt-1.5 mb-5 border-l-3 border-kasavu bg-cream-soft px-[18px] py-3 font-serif text-lg leading-[1.6] text-forest italic"
              >
                {b.text}
              </blockquote>
            ) : (
              <p key={i} className="m-0 mb-4 font-serif text-[17.5px] leading-[1.75] text-ink">
                {b.text}
              </p>
            ),
          )}
        </div>
        <p className="mx-0 mt-[26px] mb-0 border-t border-rule-faint pt-4 text-[13px] leading-[1.55] font-medium text-desc">
          {t("readerFooter")}
        </p>
        <Link
          href="/resources/articles"
          className={`${BACK} mt-4 inline-block rounded-[5px] bg-action px-[18px] py-3 text-white max-nav:py-[15px] hover:bg-forest hover:text-white`}
        >
          {t("backToAll")}
        </Link>
      </article>
    </ResourcesFrame>
  );
}
