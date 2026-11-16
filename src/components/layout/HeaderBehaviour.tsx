"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { SETTLE_ATTR } from "@/lib/settle-anchor";

/** At or above this scroll position the header always shows in full. */
const TOP_ZONE = 120;
/** Scrolling down only shrinks the header past this point (hysteresis with TOP_ZONE). */
const SHRINK_FROM = 160;
/** The logo switches to its compact size past COMPACT_ON and back at or above COMPACT_OFF.
 *  The gap is wider than the header's height change, so the scroll anchoring that follows
 *  that change can't cross back over the line. */
const COMPACT_ON = 200;
const COMPACT_OFF = 120;
/** After the header changes size itself (shrink, expand, compact logo), the browser adjusts
 *  the scroll position. Scrolls in this window are not read as the visitor's direction. */
const SETTLE_MS = 650;
/** After this long without scrolling, an expanded header shrinks again. */
const IDLE_MS = 3000;

type Props = {
  /** Text on the slim bar ("World Malayalee Council", shown uppercase). */
  slimLabel: string;
  /** Accessible name of the slim bar ("Show menu"). */
  showMenuLabel: string;
  /** Put the main menu on its own row at every desktop width (long Malayalam labels). */
  wrapNav?: boolean;
  children: ReactNode;
};

/**
 * Sticky header that shrinks to a slim pink-text bar when scrolling down and comes back
 * when scrolling up, hovering, focusing or clicking it (WMC Landing Page.dc.html).
 * With reduced motion it still shrinks, but without animation.
 */
export function HeaderBehaviour({ slimLabel, showMenuLabel, wrapNav = false, children }: Props) {
  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [expanding, setExpanding] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const header = headerRef.current;
    const bar = barRef.current;
    if (!header || !bar) return;

    const root = document.documentElement;
    const y = () => Math.max(window.scrollY, root.scrollTop);
    let isScrolled = false;
    let hovering = false;
    let last = y();
    let isCompact = false;
    let isExpanding = false;
    let settleUntil = 0;
    let frame = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;
    let expandEnd: ReturnType<typeof setTimeout> | undefined;

    const settle = () => {
      settleUntil = performance.now() + SETTLE_MS;
    };

    // Full header height: keeps the page from jumping when it shrinks, and offsets anchors.
    // Fractional heights, so pinning the header at browser zoom moves nothing by a subpixel.
    const measure = () => {
      if (isScrolled || isExpanding) return;
      const height = header.getBoundingClientRect().height;
      const h = `${height}px`;
      header.style.setProperty("--head-h", h);
      root.style.setProperty("--hh", h);
      // Utility bar + header: the home hero fills the rest of the first screen. The header is
      // sticky, so its own offsetTop includes the scroll distance once the page is scrolled;
      // the bar above it gives its place in the page. (Using offsetTop made the hero collapse
      // while the header expanded mid-page, which moved the scroll position, which resized
      // the hero again: the flicker.)
      const above = header.previousElementSibling;
      const top = above instanceof HTMLElement ? above.offsetTop + above.offsetHeight : 0;
      root.style.setProperty("--hero-top", `${top + height}px`);
    };

    const setCompactFor = (now: number) => {
      const next = isCompact ? now > COMPACT_OFF : now > COMPACT_ON;
      if (next === isCompact) return;
      isCompact = next;
      settle();
      setCompact(next);
    };

    const shrink = () => {
      if (isScrolled || hovering || y() <= TOP_ZONE || header.hasAttribute("data-navopen")) return;
      measure();
      isScrolled = true;
      settle();
      setScrolled(true);
    };

    const expand = () => {
      if (!isScrolled) return;
      const hadFocus = document.activeElement === bar;
      isScrolled = false;
      settle();
      // The header keeps its full height (data-expand) while the bar grows back inside it,
      // so the page under it doesn't move. The ResizeObserver measures it once released.
      isExpanding = true;
      setScrolled(false);
      setExpanding(true);
      clearTimeout(expandEnd);
      expandEnd = setTimeout(() => {
        isExpanding = false;
        setExpanding(false);
      }, 600);
      if (hadFocus)
        requestAnimationFrame(() => header.querySelector<HTMLElement>("a, button")?.focus());
    };

    const arm = () => {
      clearTimeout(idle);
      idle = setTimeout(() => {
        if (!hovering && y() > SHRINK_FROM) shrink();
      }, IDLE_MS);
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const now = y();
        setCompactFor(now);
        // Opening the home page at a section: the page is placing the heading (settle-anchor.ts).
        // Those small scrolls go both ways; they must not bring the full header back.
        if (root.hasAttribute(SETTLE_ATTR)) {
          if (now > SHRINK_FROM) shrink();
          last = now;
          return;
        }
        if (now <= TOP_ZONE) {
          expand();
          clearTimeout(idle);
        } else if (performance.now() >= settleUntil) {
          if (now - last > 4 && now > SHRINK_FROM) shrink();
          else if (last - now > 4) expand();
          arm();
        }
        last = now;
      });
    };

    const onEnter = () => {
      hovering = true;
      clearTimeout(idle);
      expand();
    };
    const onLeave = () => {
      hovering = false;
      arm();
    };
    // While slim, a click anywhere on the bar only brings the header back.
    const onClick = (e: MouseEvent) => {
      if (!isScrolled) return;
      e.preventDefault();
      e.stopPropagation();
      expand();
      arm();
    };
    const onFocus = () => {
      clearTimeout(idle);
      expand();
    };
    const onKey = (e: KeyboardEvent) => {
      if (isScrolled && e.target === bar && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        expand();
      }
    };

    const resize = new ResizeObserver(measure);
    resize.observe(header);
    measure();
    setCompactFor(y());

    window.addEventListener("scroll", onScroll, { passive: true });
    header.addEventListener("mouseenter", onEnter);
    header.addEventListener("mouseleave", onLeave);
    header.addEventListener("click", onClick, true);
    header.addEventListener("focusin", onFocus);
    header.addEventListener("keydown", onKey);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      clearTimeout(expandEnd);
      window.removeEventListener("scroll", onScroll);
      header.removeEventListener("mouseenter", onEnter);
      header.removeEventListener("mouseleave", onLeave);
      header.removeEventListener("click", onClick, true);
      header.removeEventListener("focusin", onFocus);
      header.removeEventListener("keydown", onKey);
    };
  }, []);

  // Height of the header as it shows now (full, or the 30px slim bar): sticky page tabs sit below it.
  useEffect(() => {
    document.documentElement.style.setProperty("--head-now", scrolled ? "30px" : "var(--hh)");
  }, [scrolled]);

  return (
    <header
      ref={headerRef}
      data-scrolled={scrolled ? "" : undefined}
      data-expand={expanding ? "" : undefined}
      data-compact={compact ? "" : undefined}
      data-navwrap={wrapNav ? "" : undefined}
      className="group/head sticky top-0 z-40 bg-white data-expand:h-(--head-h) data-expand:bg-transparent data-scrolled:pointer-events-none data-scrolled:h-(--head-h) data-scrolled:bg-transparent"
    >
      <div
        ref={barRef}
        role={scrolled ? "button" : undefined}
        tabIndex={scrolled ? 0 : undefined}
        aria-label={scrolled ? showMenuLabel : undefined}
        title={scrolled ? showMenuLabel : undefined}
        className="group/bar relative mx-auto flex min-h-24 w-full max-w-[1600px] flex-nowrap items-center gap-4 border-b border-rule bg-white px-[clamp(20px,3vw,56px)] py-2.5 transition-[min-height,padding,background-color,border-color] duration-[450ms] ease-head max-mail:min-h-0 max-mail:gap-3.5 max-mail:px-6 max-mail:py-3.5 max-nav:px-4 max-nav:py-2.5 max-compact:gap-2 max-compact:px-3 max-compact:py-2 motion-reduce:transition-none navwrap:min-h-0 navwrap:flex-wrap navwrap:gap-y-0 navwrap:pt-2 navwrap:pb-0 group-data-scrolled/head:pointer-events-auto group-data-scrolled/head:h-[30px] group-data-scrolled/head:min-h-[30px]! group-data-scrolled/head:max-w-full group-data-scrolled/head:cursor-pointer group-data-scrolled/head:justify-center group-data-scrolled/head:border-b-kasavu/55 group-data-scrolled/head:bg-white/90 group-data-scrolled/head:p-0! group-data-scrolled/head:backdrop-blur-[10px]"
      >
        {scrolled ? (
          <span
            aria-hidden="true"
            className="block animate-tab-in text-center text-[12.5px] leading-[30px] font-bold tracking-[0.14em] whitespace-nowrap text-slim uppercase group-hover/bar:text-slim-hover group-focus-visible/bar:text-slim-hover motion-reduce:animate-none"
          >
            {slimLabel}
          </span>
        ) : null}
        <div className="contents group-data-scrolled/head:hidden">{children}</div>
      </div>
    </header>
  );
}
