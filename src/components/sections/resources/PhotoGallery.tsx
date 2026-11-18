"use client";

import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Img } from "@/components/ui";
import { cx } from "@/lib/cx";
import type { ImageInfo } from "@/lib/schemas/index.ts";

const Viewer = dynamic(() => import("../shared/Viewer"), { ssr: false });

/** Text in the page language; `lang` is "en" when a Malayalam page shows English. */
export type Label = { text: string; lang?: "en" };

export type GalleryPhoto = {
  image: ImageInfo;
  /** Full caption (viewer). */
  caption: Label;
  /** Caption without the album's own name (cards). */
  short: Label;
  credit: string;
  rights: string | null;
};

export type GalleryAlbum = {
  id: string;
  title: Label;
  /** Heading over the album's photos. */
  group: Label;
  /** Name in the album dropdown, before the count. */
  option: Label;
  /** "Global Council" or "<Region> Region" on the cards. */
  region: Label;
  /** Province or short album name on the cards. */
  province: Label;
  photos: GalleryPhoto[];
};

/** Photos added per step of the infinite scroll, as in the reference. */
const STEP = 24;

type Flat = GalleryPhoto & { album: GalleryAlbum; index: number };
type Group = { album: GalleryAlbum; total: number; columns: Flat[][]; basis: string; top: string };

/**
 * Width of a group of k columns in a row of n (the reference's calc), as literal classes so
 * Tailwind generates them.
 */
const BASIS: Record<string, string> = {
  "1/2": "basis-[calc((100%+16px)*1/2-16px)]",
  "1/3": "basis-[calc((100%+16px)*1/3-16px)]",
  "2/3": "basis-[calc((100%+16px)*2/3-16px)]",
  "1/4": "basis-[calc((100%+16px)*1/4-16px)]",
  "2/4": "basis-[calc((100%+16px)*2/4-16px)]",
  "3/4": "basis-[calc((100%+16px)*3/4-16px)]",
};

/** Which layout shows at which width: 1 column on phones up to 4 from 1101px. */
const LAYOUTS = [
  { columns: 1, className: "tag:hidden" },
  { columns: 2, className: "hidden tag:flex gallery3:hidden" },
  { columns: 3, className: "hidden gallery3:flex mail:hidden" },
  { columns: 4, className: "hidden mail:flex" },
] as const;

/**
 * Albums in a row, each split into up to n columns; a photo goes into the shortest column
 * (heights from the image sizes). Groups smaller than a row share it, as in the reference.
 */
function layout(shown: Flat[], totals: Map<string, number>, n: number): Group[] {
  const groups: { album: GalleryAlbum; items: Flat[] }[] = [];
  for (const p of shown) {
    const last = groups[groups.length - 1];
    if (last && last.album.id === p.album.id) last.items.push(p);
    else groups.push({ album: p.album, items: [p] });
  }
  let used = 0;
  let rowTop = "pt-0";
  return groups.map((g, i) => {
    const k = Math.max(1, Math.min(n, g.items.length));
    const columns: Flat[][] = Array.from({ length: k }, () => []);
    const heights = Array.from({ length: k }, () => 0);
    for (const p of g.items) {
      let m = 0;
      for (let c = 1; c < k; c++) if (heights[c]! < heights[m]! - 0.001) m = c;
      columns[m]!.push(p);
      heights[m]! += Math.max(p.image.height / p.image.width, 0.4) + 0.06;
    }
    const newRow = used === 0 || used + k > n;
    if (newRow) {
      used = 0;
      rowTop = i === 0 ? "pt-0" : "pt-[34px]";
    }
    used = k >= n ? 0 : used + k;
    return {
      album: g.album,
      total: totals.get(g.album.id) ?? g.items.length,
      columns,
      basis: k >= n ? "basis-full" : (BASIS[`${k}/${n}`] ?? "basis-full"),
      top: rowTop,
    };
  });
}

/** Album dropdown, photo masonry grouped by album, infinite scroll and the photo viewer. */
export function PhotoGallery({ albums }: { albums: GalleryAlbum[] }) {
  const t = useTranslations("ResourcesPage");
  const tc = useTranslations("Common");
  const [albumId, setAlbumId] = useState("");
  const [count, setCount] = useState(STEP);
  const [open, setOpen] = useState<{ album: string; index: number } | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  const selected = albumId ? albums.filter((a) => a.id === albumId) : albums;
  const flat: Flat[] = selected.flatMap((album) =>
    album.photos.map((p, index) => ({ ...p, album, index })),
  );
  const shown = flat.slice(0, count);
  const hasMore = flat.length > count;
  const totals = new Map(selected.map((a) => [a.id, a.photos.length]));
  const allPhotos = albums.reduce((n, a) => n + a.photos.length, 0);

  // Load the next photos when the "Loading more" line comes within 700px of the screen.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setCount((c) => c + STEP);
      },
      { rootMargin: "0px 0px 700px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, count]);

  const viewerAlbum = open ? albums.find((a) => a.id === open.album) : undefined;

  return (
    <>
      <h2 className="mx-0 mt-1.5 mb-[18px] text-center font-display text-[clamp(30px,3.4vw,42px)] leading-[1.1] font-semibold text-forest">
        {t("galleryTitle")}
      </h2>
      <div className="mb-[22px] flex flex-wrap items-center justify-center gap-2.5">
        <label className="flex items-center gap-2 text-[13px] leading-none font-semibold text-forest">
          {t("album")}
          <select
            value={albumId}
            onChange={(e) => {
              setAlbumId(e.target.value);
              setCount(STEP);
            }}
            aria-label={t("filterByAlbum")}
            className="max-w-[min(78vw,420px)] cursor-pointer appearance-none truncate max-nav:min-h-11 rounded-full border border-rule bg-white select-chevron bg-[length:11px_8px] bg-[position:right_15px_center] bg-no-repeat py-[9px] pr-[38px] pl-4 text-base leading-[1.2] font-semibold text-forest shadow-[0_1px_4px_rgb(4_61_50/0.06)] outline-kasavu hover:border-kasavu tablet:text-sm"
          >
            <option value="">{t("allAlbums", { count: allPhotos })}</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id} lang={a.option.lang}>
                {a.option.text} ({a.photos.length})
              </option>
            ))}
          </select>
        </label>
        <span role="status" className="text-[13px] leading-none font-medium text-desc">
          {t("showing", { shown: shown.length, total: flat.length })}
        </span>
      </div>

      {LAYOUTS.map((l) => (
        <div
          key={l.columns}
          className={cx("flex-wrap items-start gap-x-4", l.columns === 1 && "flex", l.className)}
        >
          {layout(shown, totals, l.columns).map((g, gi) => (
            <section
              key={g.album.id}
              aria-label={g.album.group.text}
              className={cx("max-w-full min-w-0 flex-none", g.basis, g.top)}
            >
              <div className="mb-3.5 flex items-center gap-3">
                <span
                  lang={g.album.group.lang}
                  className="flex-none text-[11.5px] leading-[1.3] font-semibold tracking-[0.1em] text-gold-muted uppercase"
                >
                  {g.album.group.text}
                </span>
                <span aria-hidden="true" className="h-px flex-1 bg-band-rule" />
                <span className="flex-none text-[11.5px] leading-none font-medium text-count">
                  {tc("count.photos", { count: g.total })}
                </span>
              </div>
              <div className="flex items-start gap-4">
                {g.columns.map((col, ci) => (
                  <div key={ci} className="flex min-w-0 flex-1 basis-0 flex-col gap-4">
                    {col.map((p) => (
                      <PhotoCard
                        key={p.image.base}
                        photo={p}
                        label={t("enlarge", { caption: p.short.text })}
                        // The first photo is the largest paint on a phone. It is the same file in
                        // every layout, so the hidden layouts do not fetch it again.
                        priority={gi === 0 && p.index === 0}
                        onOpen={() => setOpen({ album: p.album.id, index: p.index })}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ))}

      {hasMore ? (
        <div
          ref={sentinel}
          aria-hidden="true"
          className="flex items-center justify-center gap-2.5 pt-[18px] pb-1.5 text-[13px] leading-none font-medium text-desc"
        >
          <span className="size-4 animate-spin rounded-full border-2 border-band-rule border-t-watermark motion-reduce:animate-none" />
          {t("loadingMore")}
        </div>
      ) : flat.length > 0 ? (
        <div
          role="status"
          className="mx-0 mt-[30px] mb-1.5 flex flex-col items-center gap-2.5 text-center"
        >
          <div aria-hidden="true" className="flex w-[min(320px,70%)] items-center gap-3">
            <span className="h-px flex-1 bg-rule" />
            <span className="size-2 rotate-45 bg-kasavu" />
            <span className="h-px flex-1 bg-rule" />
          </div>
          <p className="m-0 font-display text-xl leading-[1.2] font-semibold text-forest">
            {t("seenAll", { count: flat.length })}
          </p>
          <p className="m-0 text-[13px] leading-[1.4] text-desc">
            {albumId ? t("endOfAlbum") : t("endOfGallery")}
          </p>
        </div>
      ) : null}

      {open && viewerAlbum ? (
        <Viewer
          index={open.index}
          onIndex={(index) => setOpen({ album: viewerAlbum.id, index })}
          onClose={() => setOpen(null)}
          labels={{
            previous: t("previousPhoto"),
            next: t("nextPhoto"),
            close: t("close"),
            dialog: t("enlarged"),
          }}
          slides={viewerAlbum.photos.map((p, i) => ({
            image: p.image,
            alt: p.caption.text,
            caption: (
              <>
                <span
                  lang={p.caption.lang}
                  className="mb-1 block text-base leading-[1.45] font-semibold text-pale-gold"
                >
                  {p.caption.text}
                </span>
                <span className="block text-[12.5px] leading-[1.4] font-medium text-lightbox-meta">
                  <span lang={viewerAlbum.title.lang}>{viewerAlbum.title.text}</span> · ©{" "}
                  <span lang="en">{p.credit}</span>
                  {p.rights ? <> · {p.rights}</> : null} · {i + 1} / {viewerAlbum.photos.length}
                </span>
              </>
            ),
          }))}
        />
      ) : null}
    </>
  );
}

/** A framed photo; the region, place and caption show over it until hovered. */
function PhotoCard({
  photo,
  label,
  priority,
  onOpen,
}: {
  photo: Flat;
  label: string;
  priority: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={label}
      className="group relative m-0 block w-full cursor-zoom-in overflow-hidden border border-rule bg-white p-[7px] shadow-[0_1px_2px_rgb(4_61_50/0.08)] transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:z-[1] hover:scale-[1.02] hover:border-watermark hover:shadow-gallery motion-reduce:transition-none motion-reduce:hover:scale-100"
    >
      <span className="relative block bg-mint outline-1 -outline-offset-4 outline-kasavu">
        <Img
          image={photo.image}
          alt={photo.caption.text}
          altLang={photo.caption.lang}
          priority={priority}
          sizes="(min-width: 1101px) 290px, (min-width: 860px) 33vw, (min-width: 561px) 50vw, 100vw"
          className="block h-auto min-h-[120px] w-full object-cover"
        />
      </span>
      <span
        aria-hidden="true"
        className="absolute right-[7px] bottom-[7px] left-[7px] h-[5px] bg-[linear-gradient(to_bottom,var(--color-kasavu)_0,var(--color-kasavu)_3px,var(--color-white)_3px,var(--color-white)_4px,var(--color-kasavu)_4px)]"
      />
      <span
        aria-hidden="true"
        className="absolute top-[7px] right-[7px] left-[7px] flex flex-col items-start gap-2 bg-[linear-gradient(to_bottom,rgb(4_30_24/0.78),rgb(4_30_24/0.35)_70%,rgb(4_30_24/0))] px-3.5 pt-3 pb-[34px] text-left whitespace-normal text-white transition-opacity duration-250 group-hover:opacity-0 group-focus-visible:opacity-0 motion-reduce:transition-none"
      >
        <span className="flex max-w-full min-w-0 items-center gap-[9px]">
          <span className="grid size-7 flex-none place-items-center rounded-full border-[1.5px] border-gold-light bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative logo, fixed size */}
            <img
              src="/images/logos/wmc-logo-icon-128.webp"
              alt=""
              width={20}
              height={20}
              className="size-[72%] object-contain"
            />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span
              lang={photo.album.region.lang}
              className="truncate text-[12.5px] leading-[1.15] font-bold text-white"
            >
              {photo.album.region.text}
            </span>
            <span
              lang={photo.album.province.lang}
              className="truncate text-[11.5px] leading-[1.15] font-medium text-gold-light"
            >
              {photo.album.province.text}
            </span>
          </span>
        </span>
        <span
          lang={photo.short.lang}
          className="line-clamp-2 max-w-full self-stretch text-[13px] leading-[1.35] font-semibold [overflow-wrap:anywhere] text-white"
        >
          {photo.short.text}
        </span>
      </span>
    </button>
  );
}
