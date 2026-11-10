import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Container } from "@/components/ui";
import { getGovernanceContent } from "@/lib/data";
import { PageHero } from "../shared/PageHero";
import { SectionTabs } from "../shared/SectionTabs";

/** Hero and tab bar shared by the eight Governance pages. */
export async function GovernanceFrame({ page, children }: { page: string; children: ReactNode }) {
  const [{ pages }, t] = await Promise.all([getGovernanceContent(), getTranslations("Governance")]);
  const current = pages.find((p) => p.key === page);
  if (!current) throw new Error(`No Governance page ${page}`);

  return (
    <div className="w-full max-w-full overflow-x-clip bg-cream [&_a:not([class])]:text-action [&_a:not([class])]:no-underline [&_a:not([class]):hover]:text-gold-text [&_a:not([class]):hover]:underline">
      <PageHero
        eyebrow={t("governanceAndLeadership")}
        title={current.title}
        lede={current.lede}
        watermark="ഭരണസംവിധാനം"
      />
      <SectionTabs pages={pages} current={page} label={t("governancePages")} />
      <Container className="pt-10 pb-16">{children}</Container>
    </div>
  );
}
