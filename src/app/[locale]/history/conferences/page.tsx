import { getTranslations, setRequestLocale } from "next-intl/server";
import { HistoryFrame } from "@/components/sections/history/HistoryFrame";
import { ConferenceGrid } from "@/components/sections/history/HistoryParts";
import { getConferences, getImage } from "@/lib/data";
import { messageMetadata, pageLocale } from "@/lib/seo/page";

export function generateMetadata({ params }: PageProps<"/[locale]/history/conferences">) {
  return messageMetadata(params, "/history/conferences", "conferences");
}

export default async function Page({ params }: PageProps<"/[locale]/history/conferences">) {
  setRequestLocale(await pageLocale(params));
  const [conferences, tc, th] = await Promise.all([
    getConferences(),
    getTranslations("Common"),
    getTranslations("History"),
  ]);
  const items = await Promise.all(
    conferences.map(async (conference) => ({
      conference,
      image: await getImage(conference.image?.src),
    })),
  );

  return (
    <HistoryFrame
      tab="conferences"
      title={tc("globalConferences")}
      lede={th("everyBiennialGlobalConferenceSince")}
    >
      <ConferenceGrid items={items} />
    </HistoryFrame>
  );
}
