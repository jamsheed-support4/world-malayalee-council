import type { ReactNode } from "react";

/** Gold line icons from WMC Landing Page.dc.html (28px grid). */
function Icon({ size = 28, children }: { size?: number; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 28 28"
      aria-hidden="true"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      className="flex-none text-kasavu"
    >
      {children}
    </svg>
  );
}

export const FOCUS_ICONS: ReactNode[] = [
  <Icon key="welfare">
    <circle cx="14" cy="10" r="5" strokeWidth="1.8" />
    <path d="M4 24c0-5.5 4.5-9 10-9s10 3.5 10 9" strokeWidth="1.8" />
  </Icon>,
  <Icon key="education">
    <path d="M4 9l10-4 10 4-10 4z" strokeWidth="1.8" />
    <path d="M8 11v7c0 2 12 2 12 0v-7" strokeWidth="1.8" />
  </Icon>,
  <Icon key="culture">
    <path d="M14 2c2 2.6 2.6 4.6 0 7-2.6-2.4-2-4.4 0-7z" strokeWidth="1.6" />
    <path d="M7 11h14l-2 3H9z" strokeWidth="1.6" />
    <path d="M14 14v8" strokeWidth="1.6" />
    <path d="M7 26c0-2.8 3.1-4.6 7-4.6s7 1.8 7 4.6z" strokeWidth="1.6" />
  </Icon>,
  <Icon key="economy">
    <circle cx="14" cy="14" r="9" strokeWidth="1.8" />
    <path d="M10 14h8M14 10v8" strokeWidth="1.8" />
  </Icon>,
  <Icon key="women-youth">
    <circle cx="9" cy="9" r="4" strokeWidth="1.8" />
    <circle cx="19" cy="9" r="4" strokeWidth="1.8" />
    <path d="M3 24c0-4.4 3-7 6-7s6 2.6 6 7M13 24c0-4.4 3-7 6-7s6 2.6 6 7" strokeWidth="1.8" />
  </Icon>,
  <Icon key="social">
    <path d="M14 25s-9-6-9-12a9 9 0 0 1 18 0c0 6-9 12-9 12z" strokeWidth="1.8" />
    <path d="M14 8v10" strokeWidth="1.6" />
  </Icon>,
];

export const IMPACT_ICONS: ReactNode[] = [
  <Icon key="network" size={30}>
    <circle cx="14" cy="14" r="9.5" strokeWidth="1.8" />
    <path d="M4.5 14h19M14 4.5c4 5 4 14 0 19M14 4.5c-4 5-4 14 0 19" strokeWidth="1.4" />
  </Icon>,
  <Icon key="initiatives" size={30}>
    <path d="M3 15l5-4 6 4 6-4 5 4" strokeWidth="1.8" />
    <path d="M6 15v8h16v-8" strokeWidth="1.8" />
  </Icon>,
  <Icon key="support" size={30}>
    <path d="M14 6v16M6 14h16" strokeWidth="2" />
    <circle cx="14" cy="14" r="11" strokeWidth="1.5" />
  </Icon>,
  <Icon key="culture" size={30}>
    <path d="M14 3c2.4 3.2 3.1 5.6 0 8.6-3.1-3-2.4-5.4 0-8.6z" strokeWidth="1.6" />
    <path d="M6 14h16l-2.4 3.4H8.4z" strokeWidth="1.6" />
    <path d="M14 17.4V24" strokeWidth="1.6" />
  </Icon>,
  <Icon key="empowerment" size={30}>
    <path d="M4 22l6-7 5 4 9-11" strokeWidth="1.8" />
    <path d="M18 8h6v6" strokeWidth="1.8" />
  </Icon>,
];

/** Gold check in a circle (core values list). */
export function CheckIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="mt-1 size-3.5 flex-none text-kasavu"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <circle cx="8" cy="8" r="6" />
      <path d="M5 8.4l2 2 4-4.4" />
    </svg>
  );
}

/**
 * Kasavu map pin (copied to public/images/map by `pnpm images`). Lazy, so pages that prefetch
 * the home page are not told to preload it.
 */
export function KasavuPin({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/map/kasavu-pin.svg"
      alt=""
      width={26}
      height={26}
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}
