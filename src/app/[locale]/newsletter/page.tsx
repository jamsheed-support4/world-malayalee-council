import { getTranslations, setRequestLocale } from "next-intl/server";
import { NewsletterPageForm } from "@/components/forms/NewsletterPageForm";
import { ContactColumns, ContactFrame } from "@/components/sections/contact/ContactFrame";
import { Link } from "@/i18n/navigation";
import { getFormOptions } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

export function generateMetadata({ params }: PageProps<"/[locale]/newsletter">) {
  return messageMetadata(params, "/newsletter", "newsletter");
}

export default async function Page({ params }: PageProps<"/[locale]/newsletter">) {
  setRequestLocale(await pageLocale(params));
  const [options, t] = await Promise.all([getFormOptions(), getTranslations("ContactPage")]);

  return (
    <ContactFrame page="newsletter">
      <ContactColumns>
        <div>
          <ClientMessages islands={["newsletterPageForm"]}>
            <NewsletterPageForm regions={options.contactRegions} helpdesk={options.helpdesk} />
          </ClientMessages>
        </div>
        <aside className="border border-gold-border bg-cream-soft p-5">
          <h2 className="m-0 mb-2.5 font-display text-[22px] leading-[1.15] font-semibold text-forest">
            {t("receiveTitle")}
          </h2>
          <ul className="m-0 mb-3.5 list-disc pl-[18px] text-[14.5px] leading-[1.7] text-body">
            {[1, 2, 3, 4].map((n) => (
              <li key={n}>{t(`receive${n}`)}</li>
            ))}
          </ul>
          <p className="m-0 text-[13px] leading-[1.55] text-desc">
            {t.rich("receiveNote", {
              link: (c) => <Link href="/newsletter/unsubscribe">{c}</Link>,
            })}
          </p>
        </aside>
      </ContactColumns>
    </ContactFrame>
  );
}
