"use client";

import type { ReactNode } from "react";
import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import type { ImageInfo } from "@/lib/schemas/index.ts";

export type ViewerSlide = {
  image: ImageInfo;
  alt: string;
  /** Caption and meta lines under the image. */
  caption: ReactNode;
};

export type ViewerProps = {
  slides: ViewerSlide[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
  labels: { previous: string; next: string; close: string; dialog: string };
};

const webp = (image: ImageInfo, w: number) => `${image.base}-${w}.webp`;

/**
 * Full-screen image viewer (yet-another-react-lightbox): arrows, swipe, Escape, focus kept
 * inside while open. Load it with next/dynamic so its code downloads only when opened.
 */
export default function Viewer({ slides, index, onIndex, onClose, labels }: ViewerProps) {
  return (
    <Lightbox
      open
      className="wmc-viewer"
      index={index}
      close={onClose}
      on={{ view: ({ index: i }) => onIndex(i) }}
      plugins={[Captions]}
      captions={{ descriptionTextAlign: "center", descriptionMaxLines: 6 }}
      carousel={{ finite: slides.length < 2, preload: 1 }}
      controller={{ closeOnBackdropClick: true }}
      render={slides.length < 2 ? { buttonPrev: () => null, buttonNext: () => null } : undefined}
      labels={{
        Previous: labels.previous,
        Next: labels.next,
        Close: labels.close,
        Lightbox: labels.dialog,
        Carousel: labels.dialog,
      }}
      slides={slides.map((s) => {
        const last = s.image.widths[s.image.widths.length - 1]!;
        return {
          src: webp(s.image, last),
          alt: s.alt,
          width: s.image.width,
          height: s.image.height,
          srcSet: s.image.widths.map((w) => ({
            src: webp(s.image, w),
            width: w,
            height: Math.round((s.image.height * w) / s.image.width),
          })),
          description: s.caption,
        };
      })}
    />
  );
}
