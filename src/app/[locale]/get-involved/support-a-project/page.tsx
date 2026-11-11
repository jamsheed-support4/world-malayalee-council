import { setRequestLocale } from "next-intl/server";
import { InvolvePage } from "@/components/sections/involve/InvolvePage";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/get-involved/support-a-project">) {
  return messageMetadata(params, "/get-involved/support-a-project", "involveSupport");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/get-involved/support-a-project">) {
  setRequestLocale(await pageLocale(params));
  return <InvolvePage current="support" />;
}
