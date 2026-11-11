import { setRequestLocale } from "next-intl/server";
import { LegalDocPage } from "@/components/sections/legal/LegalDocPage";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/terms">) {
  return messageMetadata(params, "/terms", "terms");
}

export default async function Page({ params }: PageProps<"/[locale]/terms">) {
  setRequestLocale(await pageLocale(params));
  return <LegalDocPage docKey="terms" />;
}
