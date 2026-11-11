import { getPopularPages, getSystemPage } from "@/lib/data";
import { SystemView } from "./SystemView";

/** Page not found (reference #lg-404). */
export async function NotFoundView() {
  const [page, popular] = await Promise.all([getSystemPage("404"), getPopularPages()]);
  return <SystemView page={page} popular={popular} />;
}
