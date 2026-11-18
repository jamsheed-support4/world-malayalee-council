"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

/**
 * A YouTube video that loads nothing from YouTube until play is pressed: a thumbnail
 * button first, then the privacy-enhanced (youtube-nocookie.com) player.
 */
export function YouTubeCard({
  id,
  label,
  labelLang,
}: {
  id: string;
  label: string;
  labelLang?: "en";
}) {
  const t = useTranslations("ResourcesPage");
  const [playing, setPlaying] = useState(false);
  return (
    <article className="flex flex-col border border-gold-border bg-white">
      {playing ? (
        <div className="aspect-video bg-black">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={label}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="block size-full border-0"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={t("play", { label })}
          className="relative block aspect-video w-full cursor-pointer overflow-hidden border-0 bg-forest p-0 hover:brightness-106"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- remote YouTube thumbnail */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            width={480}
            height={360}
            loading="lazy"
            className="block size-full object-cover"
          />
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 grid h-[46px] w-[66px] -translate-1/2 place-items-center rounded-xl bg-youtube/92"
          >
            <span className="ml-1 size-0 border-y-[11px] border-l-[18px] border-y-transparent border-l-white" />
          </span>
        </button>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
        <strong
          lang={labelLang}
          className="font-display text-lg leading-[1.25] font-semibold text-forest"
        >
          {label}
        </strong>
        <a
          href={`https://youtu.be/${id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="tap text-[13px] leading-none font-semibold text-action no-underline hover:text-gold-text hover:underline"
        >
          {t("watchOnYoutube")}
        </a>
      </div>
    </article>
  );
}
