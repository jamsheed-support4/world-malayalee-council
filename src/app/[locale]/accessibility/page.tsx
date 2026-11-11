import { setRequestLocale } from "next-intl/server";
import { LegalDocPage } from "@/components/sections/legal/LegalDocPage";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/accessibility">) {
  return messageMetadata(params, "/accessibility", "accessibility");
}

export default async function Page({ params }: PageProps<"/[locale]/accessibility">) {
  setRequestLocale(await pageLocale(params));
  return <LegalDocPage docKey="accessibility" />;
}
