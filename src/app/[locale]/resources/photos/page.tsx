import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { galleryAlbums } from "@/components/sections/resources/gallery-data";
import { PhotoGallery } from "@/components/sections/resources/PhotoGallery";
import { ResourcesFrame } from "@/components/sections/resources/ResourcesFrame";
import { getAlbums, getPhotoCount } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageLocale } from "@/lib/seo/page";
import { ClientMessages } from "@/i18n/client-messages";

type Props = PageProps<"/[locale]/resources/photos">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const [t, albums, photos] = await Promise.all([
    getTranslations({ locale, namespace: "Metadata" }),
    getAlbums(),
    getPhotoCount(),
  ]);
  return pageMetadata({
    locale,
    path: "/resources/photos",
    title: t("photosTitle"),
    description: t("photosDescription", { photos, albums: albums.length }),
    siteName: t("siteName"),
  });
}

export default async function Page({ params }: Props) {
  const locale = await pageLocale(params);
  setRequestLocale(locale);
  const [albums, nav, tr] = await Promise.all([
    galleryAlbums(locale),
    getTranslations("Nav"),
    getTranslations("Resources"),
  ]);
  return (
    <ResourcesFrame tab="photos" title={nav("photoGallery")} lede={tr("albumsByEventRegionAnd")}>
      <ClientMessages islands={["photoGallery"]}>
        <PhotoGallery albums={albums} />
      </ClientMessages>
    </ResourcesFrame>
  );
}
