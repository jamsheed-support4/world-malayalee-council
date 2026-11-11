import { setRequestLocale } from "next-intl/server";
import { NotFoundView } from "@/components/sections/legal/NotFoundView";
import { messageMetadata, NOINDEX, pageLocale } from "@/lib/seo/page";

// Exported as out/404.html and out/ml/404.html. Cloudflare Pages serves the nearest
// 404.html for a missing path, so /ml/... gets the Malayalam page (scripts/export-default-locale.mjs).
export function generateMetadata({ params }: PageProps<"/[locale]/404">) {
  return messageMetadata(params, "/404", "notFound", { robots: NOINDEX, alternates: null });
}

export default async function Page({ params }: PageProps<"/[locale]/404">) {
  setRequestLocale(await pageLocale(params));
  return <NotFoundView />;
}
