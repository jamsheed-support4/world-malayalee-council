import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm } from "@/components/forms/ContactForm";
import { ContactColumns, ContactFrame } from "@/components/sections/contact/ContactFrame";
import { Link } from "@/i18n/navigation";
import { getFormOptions, getSiteContact } from "@/lib/data";
import { isFallback, pickText } from "@/lib/localized";
import type { LocalizedText } from "@/lib/schemas/index.ts";
import { messageMetadata, pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

export function generateMetadata({ params }: PageProps<"/[locale]/contact">) {
  return messageMetadata(params, "/contact", "contact");
}

export default async function Page({ params }: PageProps<"/[locale]/contact">) {
  setRequestLocale(await pageLocale(params));
  const [options, site, t, th, locale] = await Promise.all([
    getFormOptions(),
    getSiteContact(),
    getTranslations("ContactPage"),
    getTranslations("Home"),
    getLocale(),
  ]);
  const text = (v: LocalizedText) => (
    <span lang={isFallback(v, locale) ? "en" : undefined}>{pickText(v, locale)}</span>
  );

  return (
    <ContactFrame page="contact">
      <ContactColumns>
        <div>
          <ClientMessages islands={["contactForm"]}>
            <ContactForm options={options} />
          </ClientMessages>
        </div>
        <aside className="grid gap-3.5">
          <section className="border border-gold-border bg-white p-5">
            <h2 className="m-0 mb-1 font-display text-2xl leading-[1.1] font-semibold text-forest">
              {t("officesTitle")}
            </h2>
            <p className="m-0 mb-3 text-[13px] leading-normal text-desc">{t("officesIntro")}</p>
            <ul className="m-0 grid list-none gap-2.5 p-0">
              {options.offices.map((o) => (
                <li key={o.email} className="border-t border-rule-soft pt-2.5">
                  <strong className="block text-[14.5px] leading-[1.3] font-semibold text-ink">
                    {text(o.office)}
                  </strong>
                  <span className="block text-[12.5px] leading-[1.4] text-desc">{text(o.for)}</span>
                  <a
                    href={`mailto:${o.email}`}
                    className="tap mt-[3px] block text-[13.5px] leading-[1.4] font-semibold break-all text-action no-underline hover:text-gold-text hover:underline"
                  >
                    {o.email}
                  </a>
                </li>
              ))}
            </ul>
            <p className="m-0 mt-3 text-[11.5px] leading-normal font-semibold text-body">
              {th("ft11")} · {th("ft12")} · {t("phone")}{" "}
              <a href={`tel:${site.phone.tel}`}>{site.phone.display}</a>
            </p>
          </section>
          <section className="border border-gold-border bg-cream-soft px-5 py-[18px]">
            <h2 className="m-0 mb-2 font-display text-[21px] leading-[1.15] font-semibold text-forest">
              {t("beforeTitle")}
            </h2>
            <ul className="m-0 list-disc pl-[18px] text-sm leading-[1.7] text-body max-nav:[&_a]:inline-block max-nav:[&_a]:py-[10.5px]">
              <li>
                <Link href="/faq">{t("beforeFaq")}</Link>
              </li>
              <li>
                <Link href="/get-involved/membership">{t("beforeJoin")}</Link>
              </li>
            </ul>
          </section>
        </aside>
      </ContactColumns>
    </ContactFrame>
  );
}
