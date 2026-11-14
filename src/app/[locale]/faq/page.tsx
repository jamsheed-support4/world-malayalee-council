import { setRequestLocale } from "next-intl/server";
import { ContactFrame } from "@/components/sections/contact/ContactFrame";
import { FaqSearch } from "@/components/sections/contact/FaqSearch";
import { getFaq } from "@/lib/data";
import { pickText } from "@/lib/localized";
import { faqJsonLd, JsonLd } from "@/lib/seo/jsonld";
import { messageMetadata, pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

export function generateMetadata({ params }: PageProps<"/[locale]/faq">) {
  return messageMetadata(params, "/faq", "faq");
}

export default async function Page({ params }: PageProps<"/[locale]/faq">) {
  const locale = await pageLocale(params);
  setRequestLocale(locale);
  const groups = await getFaq();
  const json = faqJsonLd(
    groups.flatMap((g) =>
      g.items.map((i) => ({
        question: pickText(i.question, locale),
        answer: pickText(i.answer, locale),
      })),
    ),
  );

  return (
    <ContactFrame page="faq">
      <JsonLd json={json} />
      <ClientMessages islands={["faqSearch"]}>
        <FaqSearch groups={groups} />
      </ClientMessages>
    </ContactFrame>
  );
}
