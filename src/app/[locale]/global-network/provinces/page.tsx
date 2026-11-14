import { getTranslations, setRequestLocale } from "next-intl/server";
import { NetworkFrame } from "@/components/sections/network/NetworkFrame";
import { pickerRegions } from "@/components/sections/network/picker";
import { ProvinceList } from "@/components/sections/network/ProvinceList";
import { ProvincePicker } from "@/components/sections/network/ProvincePicker";
import { getProvinces, getRegions } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

export function generateMetadata({ params }: PageProps<"/[locale]/global-network/provinces">) {
  return messageMetadata(params, "/global-network/provinces", "provinces");
}

/** All provinces: the reference's province view before a province is chosen. */
export default async function Page({ params }: PageProps<"/[locale]/global-network/provinces">) {
  setRequestLocale(await pageLocale(params));
  const [regions, provinces, t] = await Promise.all([
    getRegions(),
    getProvinces(),
    getTranslations("NetworkPage"),
  ]);
  const picker = pickerRegions(regions, provinces);

  return (
    <NetworkFrame
      tab="province"
      title={t("allProvincesPanel")}
      lede={
        <p className="m-0">
          {t("allProvincesLede", { provinces: provinces.length, regions: picker.length })}
        </p>
      }
      chips={
        <ClientMessages islands={["provincePicker"]}>
          <ProvincePicker regions={picker} />
        </ClientMessages>
      }
    >
      <ProvinceList regions={picker} />
    </NetworkFrame>
  );
}
