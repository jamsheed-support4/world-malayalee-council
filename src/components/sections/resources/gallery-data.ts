import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getAlbums, getImage, getRegions } from "@/lib/data";
import { isFallback, pickText } from "@/lib/localized";
import type { LocalizedText } from "@/lib/schemas/index.ts";
import type { GalleryAlbum, Label } from "./PhotoGallery";

const label = (text: LocalizedText, locale: Locale): Label => ({
  text: pickText(text, locale),
  lang: isFallback(text, locale) ? "en" : undefined,
});

/** "Houston Province · Christmas celebration" → "Christmas celebration" (follow-up 9). */
const LEAD = /^[^·]*(?:Conference|Province|Region|Forum)[^·]*·\s*/;

function shortCaption(caption: LocalizedText, fallback: LocalizedText): LocalizedText {
  if (!LEAD.test(caption.en)) return caption;
  const en = caption.en.replace(LEAD, "");
  // The Malayalam caption has the same " · " parts, so the first part goes too.
  const ml = caption.ml?.replace(/^[^·]*·\s*/, "");
  return en ? { en, ml: ml || undefined } : fallback;
}

/** Short names the reference gives some albums on the photo cards. */
const SHORT: Record<string, string> = {
  wishes2026: "shortWishes2026",
  dallas2026: "shortDallas2026",
  tvm2024: "shortTvm2024",
  journey: "shortJourney",
};

/** The gallery's albums with every label in the page language, ready for the client. */
export async function galleryAlbums(locale: Locale): Promise<GalleryAlbum[]> {
  const [albums, regions, t] = await Promise.all([
    getAlbums(),
    getRegions(),
    getTranslations({ locale, namespace: "ResourcesPage" }),
  ]);
  const tr = await getTranslations({ locale, namespace: "Resources" });
  const rights = {
    Cleared: tr("cleared"),
    "Credit only": tr("creditOnly"),
    Restricted: tr("restricted"),
  };
  const english = (text: string): Label => ({ text, lang: locale === "ml" ? "en" : undefined });

  return Promise.all(
    albums.map(async (a) => {
      const province = a.id.startsWith("p-");
      const region = regions.find((r) => r.name.en === a.region);
      const regionLabel: Label =
        a.region === "Global"
          ? { text: t("globalCouncil") }
          : region
            ? {
                text: t("regionLabel", { region: pickText(region.name, locale) }),
                lang: isFallback(region.name, locale) ? "en" : undefined,
              }
            : english(`${a.region} Region`);
      const shortKey = SHORT[a.id];
      const group = province && a.sub ? a.sub : a.title;
      const photos = await Promise.all(
        a.photos.map(async (p) => {
          const image = await getImage(p.src);
          if (!image) throw new Error(`No image variants for ${p.src}`);
          return {
            image,
            caption: label(p.caption, locale),
            short: label(shortCaption(p.caption, a.title), locale),
            credit: p.credit,
            rights: p.rights ? rights[p.rights] : null,
          };
        }),
      );
      return {
        id: a.id,
        title: label(a.title, locale),
        group: label(group, locale),
        option: {
          text: `${province && a.sub ? `${pickText(a.sub, locale)} · ` : ""}${pickText(a.title, locale)}`,
          lang: isFallback(a.title, locale) ? "en" : undefined,
        },
        region: regionLabel,
        province: province
          ? label(a.sub ?? a.title, locale)
          : shortKey
            ? english(t(shortKey))
            : label(a.title, locale),
        photos,
      };
    }),
  );
}
