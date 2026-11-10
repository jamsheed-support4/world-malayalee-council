import { getTranslations, setRequestLocale } from "next-intl/server";
import { DirectoryPage } from "@/components/sections/network/DirectoryPage";
import { NetworkFrame } from "@/components/sections/network/NetworkFrame";
import { getProvinces, getRegions, getSiteContact, getStats } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/global-network">) {
  return messageMetadata(params, "/global-network", "network");
}

export default async function Page({ params }: PageProps<"/[locale]/global-network">) {
  setRequestLocale(await pageLocale(params));
  const [regions, provinces, stats, contact, t, tg] = await Promise.all([
    getRegions(),
    getProvinces(),
    getStats(),
    getSiteContact(),
    getTranslations("NetworkPage"),
    getTranslations("GlobalNetwork"),
  ]);

  return (
    <NetworkFrame
      tab="directory"
      title={t("directoryTitle")}
      lede={<p className="m-0">{tg("sixRegionalCouncilsAndTheir")}</p>}
    >
      <DirectoryPage
        regions={regions}
        provinces={provinces}
        stats={stats}
        helpdesk={contact.emails.helpdesk}
      />
    </NetworkFrame>
  );
}
