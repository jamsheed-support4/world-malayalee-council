import { getTranslations } from "next-intl/server";
import { InvolveForm } from "@/components/forms/InvolveForm";
import { SectionFrame } from "@/components/sections/shared/SectionFrame";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { getFormOptions } from "@/lib/data";
import { INVOLVE_ROUTES, type InvolveKey } from "@/lib/forms/get-involved";
import { ClientMessages } from "@/i18n/client-messages";

/**
 * A Get Involved page (reference/WMC Get Involved.dc.html): the six routes in a numbered
 * side nav, membership first, and the chosen route's form. Each route is its own page.
 */
export async function InvolvePage({ current }: { current: InvolveKey }) {
  const [t, options] = await Promise.all([getTranslations(), getFormOptions()]);

  return (
    <SectionFrame
      section={{ label: t("InvolvePage.eyebrow"), href: "/get-involved/membership" }}
      title={t("GetInvolved.hero")}
      lede={<p className="m-0">{t("GetInvolved.heroSub")}</p>}
      watermark="പങ്കാളികളാകൂ"
    >
      <div className="grid grid-cols-[320px_minmax(0,1fr)] items-start gap-7 max-nav:grid-cols-[minmax(0,1fr)]">
        <nav
          aria-label={t("InvolvePage.navLabel")}
          className="sticky top-[calc(var(--head-now,0px)+12px)] grid gap-2 max-nav:static max-nav:flex max-nav:gap-2 max-nav:overflow-x-auto max-nav:pb-1"
        >
          {INVOLVE_ROUTES.map((r, i) => {
            const on = r.key === current;
            return (
              <Link
                key={r.key}
                href={r.path}
                aria-current={on ? "page" : undefined}
                className={cx(
                  "grid grid-cols-[34px_minmax(0,1fr)] items-start gap-3 border border-l-4 p-3.5 no-underline hover:border-kasavu hover:no-underline max-nav:flex-[0_0_220px]",
                  on
                    ? "border-forest border-l-kasavu bg-forest text-white hover:text-white"
                    : cx(
                        "border-gold-border bg-white text-ink hover:text-ink",
                        i === 0 ? "border-l-kasavu" : "border-l-gold-border",
                      ),
                )}
              >
                <span
                  className={cx(
                    "grid size-[34px] place-items-center rounded-full text-sm leading-none font-bold text-forest",
                    on ? "bg-kasavu" : "bg-toggle-bg",
                  )}
                >
                  {i + 1}
                </span>
                <span>
                  <strong
                    className={cx(
                      "block font-display leading-[1.2] font-semibold",
                      i === 0 ? "text-[21px]" : "text-lg",
                    )}
                  >
                    {t(`InvolvePage.routes.${r.key}.label`)}
                  </strong>
                  <span className="mt-[3px] block text-[13px] leading-[1.45] opacity-85">
                    {t(`InvolvePage.routes.${r.key}.sub`)}
                  </span>
                </span>
              </Link>
            );
          })}
          <p className="m-0 mt-1.5 text-[12.5px] leading-normal font-medium text-muted max-nav:hidden">
            {t("GetInvolved.noPay")}
          </p>
        </nav>

        <section className="border border-t-[5px] border-gold-border border-t-kasavu bg-white px-7 py-[26px] max-tablet:px-[18px]">
          <ClientMessages islands={["involveForm"]}>
            <InvolveForm routeKey={current} options={options} />
          </ClientMessages>
        </section>
      </div>
    </SectionFrame>
  );
}
