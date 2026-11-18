"use client";

import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Img } from "@/components/ui";
import { cx } from "@/lib/cx";
import { isFallback, pickText } from "@/lib/localized";
import type { ImageInfo, LocalizedText } from "@/lib/schemas/index.ts";

const Viewer = dynamic(() => import("../shared/Viewer"), { ssr: false });

export type Clipping = {
  id: string;
  publication: LocalizedText;
  dateline: LocalizedText;
  topic: string;
  headline: LocalizedText;
  image: ImageInfo;
};

export type ClippingTopic = { slug: string; name: LocalizedText };

/** "In print": topic buttons, clipping cards and the full-size viewer. */
export function PrintClippings({
  clippings,
  topics,
}: {
  clippings: Clipping[];
  topics: ClippingTopic[];
}) {
  const t = useTranslations("NewsPage");
  const locale = useLocale();
  const [topic, setTopic] = useState("");
  const [open, setOpen] = useState(-1);
  const shown = clippings.filter((c) => !topic || c.topic === topic);
  const text = (value: LocalizedText) => pickText(value, locale);
  const lang = (value: LocalizedText) => (isFallback(value, locale) ? "en" : undefined);
  const topicName = (slug: string) => topics.find((x) => x.slug === slug)?.name;
  const alt = (c: Clipping) =>
    t("clippingAlt", { outlet: text(c.publication), title: text(c.headline) });

  const choices = [{ slug: "", name: null as LocalizedText | null }, ...topics];

  return (
    <>
      <div role="group" aria-label={t("printTopics")} className="mb-[18px] flex flex-wrap gap-1.5">
        {choices.map((c) => {
          const on = c.slug === topic;
          return (
            <button
              key={c.slug || "all"}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setTopic(c.slug);
                setOpen(-1);
              }}
              lang={c.name ? lang(c.name) : undefined}
              className={cx(
                "cursor-pointer rounded-full border px-[13px] py-2 text-[13px] max-nav:py-[14.5px] leading-none font-semibold",
                on
                  ? "border-forest bg-forest text-white"
                  : "border-chip-line-soft bg-white text-forest hover:border-forest",
              )}
            >
              {c.name ? text(c.name) : t("allClippings")}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(220px,100%),1fr))] gap-[18px]">
        {shown.map((c, i) => {
          const name = topicName(c.topic);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setOpen(i)}
              className="flex w-full min-w-0 cursor-zoom-in flex-col overflow-hidden border border-chip-line-soft bg-white p-0 text-left whitespace-normal transition-[transform,box-shadow] duration-200 hover:-translate-y-[3px] hover:shadow-panel motion-reduce:transition-none"
            >
              {/* The visible text names the button (WCAG 2.5.3); this only adds the action. */}
              <span className="sr-only">{t("openClipping", { title: "" }).trim()} </span>
              <span className="block aspect-[4/5] w-full overflow-hidden border-b border-rule-faint bg-clip-bg">
                <Img
                  image={c.image}
                  alt={alt(c)}
                  sizes="(min-width: 1041px) 280px, (min-width: 641px) 33vw, 100vw"
                  className="block size-full object-cover object-top"
                  pictureClassName="block size-full"
                />
              </span>
              <span className="flex flex-col gap-1.5 px-3.5 pt-3.5 pb-4">
                <span className="flex min-w-0 items-baseline justify-between gap-2">
                  <strong
                    lang={lang(c.publication)}
                    className="min-w-0 text-[12.5px] leading-[1.2] font-bold [overflow-wrap:anywhere] text-forest"
                  >
                    {text(c.publication)}
                  </strong>
                  {name ? (
                    <span
                      lang={lang(name)}
                      className="rounded-full bg-note-bg px-2 py-1 text-[10.5px] leading-none font-semibold whitespace-nowrap text-note-text"
                    >
                      {text(name)}
                    </span>
                  ) : null}
                </span>
                <span
                  lang={lang(c.headline)}
                  className="line-clamp-3 font-display text-[17px] leading-[1.25] font-semibold [overflow-wrap:anywhere] text-ink"
                >
                  {text(c.headline)}
                </span>
                <span
                  lang={lang(c.dateline)}
                  className="text-xs leading-[1.35] font-medium [overflow-wrap:anywhere] text-muted"
                >
                  {text(c.dateline)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {open >= 0 && shown[open] ? (
        <Viewer
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(-1)}
          labels={{
            previous: t("previousClipping"),
            next: t("nextClipping"),
            close: t("close"),
            dialog: text(shown[open].headline),
          }}
          slides={shown.map((c) => ({
            image: c.image,
            alt: alt(c),
            caption: (
              <>
                <strong
                  lang={lang(c.headline)}
                  className="block font-display text-xl leading-[1.2] font-semibold text-white"
                >
                  {text(c.headline)}
                </strong>
                <span
                  lang={lang(c.dateline)}
                  className="text-[12.5px] leading-[1.4] font-medium text-lightbox-meta"
                >
                  {text(c.publication)} · {text(c.dateline)}
                </span>
              </>
            ),
          }))}
        />
      ) : null}
    </>
  );
}
