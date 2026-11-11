import { setRequestLocale } from "next-intl/server";
import { InvolvePage } from "@/components/sections/involve/InvolvePage";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

// The reference opens Get Involved on the membership route, so this page shows it too,
// with the membership page as its canonical URL.
export function generateMetadata({ params }: PageProps<"/[locale]/get-involved">) {
  return messageMetadata(params, "/get-involved/membership", "involveMembership");
}

export default async function Page({ params }: PageProps<"/[locale]/get-involved">) {
  setRequestLocale(await pageLocale(params));
  return <InvolvePage current="membership" />;
}
