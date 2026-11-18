"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Img } from "@/components/ui";
import { cx } from "@/lib/cx";
import { isFallback, pickText } from "@/lib/localized";
import type { ImageInfo, LocalizedText } from "@/lib/schemas/index.ts";

export type SocialPost = {
  platform: string;
  label: LocalizedText;
  url: string;
  cover: ImageInfo | null;
};

/** The platform's own embed address for a public post, video or reel (as the reference builds it). */
function embedUrl(platform: string, url: string, video: boolean): string {
  if (platform === "Instagram") return `${url.replace(/\/?(\?.*)?$/, "")}/embed/captioned/`;
  const kind = video ? "video" : "post";
  return `https://www.facebook.com/plugins/${kind}.php?href=${encodeURIComponent(url)}&show_text=true&width=500`;
}

/**
 * A social media post that loads from Facebook or Instagram only when the visitor asks:
 * until then nothing is requested from the platform.
 */
export function SocialEmbed({ post }: { post: SocialPost }) {
  const t = useTranslations("NewsPage");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const instagram = post.platform === "Instagram";
  const video = /video|reel/i.test(post.label.en);
  const kind = video ? (instagram ? "reel" : "video") : "post";
  const label = pickText(post.label, locale);
  const labelLang = isFallback(post.label, locale) ? "en" : undefined;
  const brand = instagram ? "bg-instagram" : "bg-facebook";

  return (
    <article className="flex min-w-0 flex-col overflow-hidden border border-chip-line-soft bg-white">
      <div className="flex items-center gap-2.5 border-b border-rule-soft px-3.5 py-3">
        <span
          aria-hidden="true"
          className={cx(
            "grid size-[30px] flex-none place-items-center rounded-full text-[13px] leading-none font-bold text-white",
            brand,
          )}
        >
          {instagram ? "IG" : "f"}
        </span>
        <span className="min-w-0 flex-1">
          <strong
            lang={labelLang}
            className="block text-sm leading-[1.2] font-semibold text-forest"
          >
            {label}
          </strong>
          <span className="mt-0.5 block text-[11.5px] leading-[1.2] font-medium text-muted">
            {t("socialFrom", { platform: post.platform })}
          </span>
        </span>
      </div>
      {open ? (
        <iframe
          src={embedUrl(post.platform, post.url, video)}
          title={t("embedTitle", { label, platform: post.platform })}
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
          className="block h-[520px] w-full border-0 bg-white"
        />
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="relative grid aspect-[4/5] max-h-[420px] w-full cursor-pointer place-items-center overflow-hidden border-0 bg-forest p-0"
        >
          {post.cover ? (
            <Img
              image={post.cover}
              alt=""
              sizes="(min-width: 1041px) 400px, 100vw"
              className="absolute inset-0 size-full object-cover"
              pictureClassName="absolute inset-0"
            />
          ) : null}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-b from-forest/30 to-forest/80"
          />
          <span className="relative flex flex-col items-center gap-2.5 text-sm leading-[1.3] font-semibold text-white">
            <span
              aria-hidden="true"
              className={cx(
                "grid size-14 place-items-center rounded-full text-[22px] leading-none font-bold shadow-panel",
                brand,
              )}
            >
              ▶
            </span>
            <span className="block [text-shadow:0_1px_3px_rgb(0_0_0/0.5)]">
              {t("show", { kind })}
            </span>
            <span className="block text-xs leading-[1.3] font-medium opacity-90 [text-shadow:0_1px_3px_rgb(0_0_0/0.5)]">
              {t("loadsFrom", { platform: post.platform })}
            </span>
          </span>
        </button>
      )}
      <a
        href={post.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between gap-2.5 border-t border-rule-soft px-3.5 py-[11px] max-nav:py-[14px] text-[13px] leading-[1.2] font-semibold text-action no-underline hover:text-gold-text hover:underline"
      >
        {t("openOn", { platform: post.platform })}
        <span aria-hidden="true">↗</span>
        <span className="sr-only">{t("newTab")}</span>
      </a>
    </article>
  );
}
