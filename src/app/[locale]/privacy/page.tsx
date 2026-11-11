import { setRequestLocale } from "next-intl/server";
import { LegalDocPage } from "@/components/sections/legal/LegalDocPage";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/privacy">) {
  return messageMetadata(params, "/privacy", "privacy");
}

export default async function Page({ params }: PageProps<"/[locale]/privacy">) {
  setRequestLocale(await pageLocale(params));
  return <LegalDocPage docKey="privacy" />;
}
