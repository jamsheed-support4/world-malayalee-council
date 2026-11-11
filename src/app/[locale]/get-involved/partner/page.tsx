import { setRequestLocale } from "next-intl/server";
import { InvolvePage } from "@/components/sections/involve/InvolvePage";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/get-involved/partner">) {
  return messageMetadata(params, "/get-involved/partner", "involvePartner");
}

export default async function Page({ params }: PageProps<"/[locale]/get-involved/partner">) {
  setRequestLocale(await pageLocale(params));
  return <InvolvePage current="partner" />;
}
