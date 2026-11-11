import { setRequestLocale } from "next-intl/server";
import { InvolvePage } from "@/components/sections/involve/InvolvePage";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/get-involved/start-a-province">) {
  return messageMetadata(params, "/get-involved/start-a-province", "involveProvince");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/get-involved/start-a-province">) {
  setRequestLocale(await pageLocale(params));
  return <InvolvePage current="province" />;
}
