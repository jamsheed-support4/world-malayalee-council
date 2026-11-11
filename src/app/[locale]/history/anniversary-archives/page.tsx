import { getTranslations, setRequestLocale } from "next-intl/server";
import { HistoryFrame } from "@/components/sections/history/HistoryFrame";
import { AnniversaryList } from "@/components/sections/history/HistoryParts";
import { getAnniversaryArchives } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

type Props = PageProps<"/[locale]/history/anniversary-archives">;

export function generateMetadata({ params }: Props) {
  return messageMetadata(params, "/history/anniversary-archives", "anniversary");
}

export default async function Page({ params }: Props) {
  setRequestLocale(await pageLocale(params));
  const [years, th] = await Promise.all([getAnniversaryArchives(), getTranslations("History")]);

  return (
    <HistoryFrame
      tab="anniversary"
      title={th("anniversaryArchives")}
      lede={th("souvenirsAndCommemorativePublicationsBy")}
    >
      <AnniversaryList years={years} />
    </HistoryFrame>
  );
}
