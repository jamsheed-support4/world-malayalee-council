import { setRequestLocale } from "next-intl/server";
import { UnsubscribeForm } from "@/components/forms/NewsletterPageForm";
import { ContactFrame } from "@/components/sections/contact/ContactFrame";
import { getSiteContact } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

export function generateMetadata({ params }: PageProps<"/[locale]/newsletter/unsubscribe">) {
  return messageMetadata(params, "/newsletter/unsubscribe", "unsubscribe");
}

export default async function Page({ params }: PageProps<"/[locale]/newsletter/unsubscribe">) {
  setRequestLocale(await pageLocale(params));
  const site = await getSiteContact();

  return (
    <ContactFrame page="unsubscribe">
      <div className="max-w-[620px]">
        <ClientMessages islands={["newsletterPageForm"]}>
          <UnsubscribeForm helpdesk={site.emails.helpdesk} />
        </ClientMessages>
      </div>
    </ContactFrame>
  );
}
