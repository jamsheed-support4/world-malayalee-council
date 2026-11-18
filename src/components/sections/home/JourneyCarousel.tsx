"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";

const BUTTON =
  "absolute top-[calc(36px+(var(--jw)-24px)/2)] z-[3] grid size-10 -translate-y-1/2 max-nav:size-11 cursor-pointer place-items-center rounded-full border border-rule bg-white/95 text-forest shadow-[0_4px_14px_rgb(4_61_50/0.12)] hover:border-kasavu hover:bg-white disabled:cursor-default disabled:opacity-40 max-tablet:hidden";

/**
 * Conference stops in a horizontal carousel (5, 4 or 3 per view by width). At 640px and
 * below Embla is switched off and the same slides stack as a vertical timeline.
 */
export function JourneyCarousel({
  slides,
  prevLabel,
  nextLabel,
}: {
  slides: ReactNode[];
  prevLabel: string;
  nextLabel: string;
}) {
  const [viewportRef, embla] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    slidesToScroll: "auto",
    duration: 24,
    breakpoints: { "(max-width: 640px)": { active: false } },
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    if (!embla) return;
    setCanPrev(embla.canScrollPrev());
    setCanNext(embla.canScrollNext());
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    // Embla is already initialised here; read its state on the next frame.
    const frame = requestAnimationFrame(update);
    embla.on("select", update).on("reInit", update);
    return () => {
      cancelAnimationFrame(frame);
      embla.off("select", update).off("reInit", update);
    };
  }, [embla, update]);

  const go = (dir: -1 | 1) => {
    if (!embla) return;
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (dir < 0) embla.scrollPrev(instant);
    else embla.scrollNext(instant);
  };

  return (
    <div className="@container relative mx-auto max-w-[1400px]">
      <div className="relative [--jg:60px] [--jw:calc((100cqw-120px)/5)] @max-[1180px]:[--jw:calc((100cqw-120px)/4)] @max-[860px]:[--jw:calc((100cqw-120px)/3)] max-tablet:[--jg:18px]">
        <button
          type="button"
          aria-label={prevLabel}
          onClick={() => go(-1)}
          disabled={!canPrev}
          className={`${BUTTON} left-[calc((var(--jg)-40px)/2)]`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            className="size-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M8 1.5L3.5 6 8 10.5" />
          </svg>
        </button>
        <button
          type="button"
          aria-label={nextLabel}
          onClick={() => go(1)}
          disabled={!canNext}
          className={`${BUTTON} right-[calc((var(--jg)-40px)/2)]`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            className="size-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M4 1.5L8.5 6 4 10.5" />
          </svg>
        </button>
        <div
          ref={viewportRef}
          className="mx-(--jg) overflow-hidden pb-1 max-tablet:mx-0 max-tablet:px-[18px]"
        >
          {/* Embla's container: each stop carries its piece of the kasavu rail along the top. */}
          <ol className="m-0 flex list-none items-start p-0 max-tablet:flex-col max-tablet:bg-kasavu-rail-y max-tablet:pl-[26px]">
            {slides.map((slide, i) => (
              <li
                key={i}
                className="relative w-(--jw) min-w-0 flex-none bg-kasavu-rail bg-size-[100%_14px] bg-no-repeat px-3 pt-3.5 max-tablet:grid max-tablet:w-full max-tablet:grid-cols-[92px_minmax(0,1fr)] max-tablet:content-start max-tablet:gap-x-3.5 max-tablet:bg-none max-tablet:px-0 max-tablet:pt-0 max-tablet:pb-[22px] max-tablet:last:pb-1"
              >
                {slide}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
