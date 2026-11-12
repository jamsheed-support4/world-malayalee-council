import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteSearch } from "@/components/sections/search/SiteSearch";
import { SectionFrame } from "@/components/sections/shared/SectionFrame";
import { getPopularPages, getSystemPage } from "@/lib/data";
import { messageMetadata, NOINDEX, pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

export function generateMetadata({ params }: PageProps<"/[locale]/search">) {
  return messageMetadata(params, "/search", "search", { robots: NOINDEX });
}

/** Site search (Pagefind). The header's search icon opens this page. */
export default async function Page({ params }: PageProps<"/[locale]/search">) {
  setRequestLocale(await pageLocale(params));
  const [t, noResults, popular] = await Promise.all([
    getTranslations("SearchPage"),
    getSystemPage("noresults"),
    getPopularPages(),
  ]);

  return (
    <SectionFrame
      section={{ label: t("eyebrow"), href: "/search" }}
      title={t("title")}
      watermark="തിരയൽ"
    >
      <ClientMessages islands={["siteSearch"]}>
        <SiteSearch noResults={noResults} popular={popular} />
      </ClientMessages>
    </SectionFrame>
  );
}
