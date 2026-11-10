import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Container, LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { getAboutContent } from "@/lib/data";
import { PageHero } from "../shared/PageHero";
import { SectionTabs } from "../shared/SectionTabs";

/** Hero, numbered tab bar and previous/next links shared by the four About pages. */
export async function AboutFrame({ page, children }: { page: string; children: ReactNode }) {
  const [{ pages }, t, th] = await Promise.all([
    getAboutContent(),
    getTranslations("About"),
    getTranslations("Home"),
  ]);
  const i = pages.findIndex((p) => p.key === page);
  const current = pages[i];
  if (!current) throw new Error(`No About page ${page}`);
  const prev = pages[i - 1];
  const next = pages[i + 1];

  return (
    <div className="w-full max-w-full overflow-x-clip bg-cream [&_a:not([class])]:text-action [&_a:not([class])]:no-underline [&_a:not([class]):hover]:text-gold-text [&_a:not([class]):hover]:underline">
      <PageHero
        eyebrow={th("navAbout")}
        title={current.title}
        lede={current.lede}
        watermark="നമ്മളെക്കുറിച്ച്"
      />
      <SectionTabs pages={pages} current={page} label={t("aboutPages")} numbered />
      <Container className="pt-12 pb-[72px]">{children}</Container>
      <Container className="pb-14 print:hidden">
        <nav className="flex flex-wrap justify-between gap-3.5 border-t border-gold-border pt-5 text-[15px] leading-[1.3] font-semibold">
          {prev ? (
            <Link href={prev.path}>
              <span aria-hidden="true">← </span>
              <LocalText text={prev.label} />
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={next.path}>
              <LocalText text={next.label} />
              <span aria-hidden="true"> →</span>
            </Link>
          ) : null}
        </nav>
      </Container>
    </div>
  );
}
