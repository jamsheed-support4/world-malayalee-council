import { setRequestLocale } from "next-intl/server";
import { SystemView } from "@/components/sections/legal/SystemView";
import { getPopularPages, getSystemPage } from "@/lib/data";
import { messageMetadata, NOINDEX, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/maintenance">) {
  return messageMetadata(params, "/maintenance", "maintenance", { robots: NOINDEX });
}

/**
 * Scheduled maintenance (reference #lg-maintenance), not linked anywhere. The reference's
 * status box held example times, so it is left out until there is a real maintenance window.
 */
export default async function Page({ params }: PageProps<"/[locale]/maintenance">) {
  setRequestLocale(await pageLocale(params));
  const [page, popular] = await Promise.all([getSystemPage("maintenance"), getPopularPages()]);
  return <SystemView page={page} popular={popular} />;
}
