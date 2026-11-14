/** Space between the visible header and the heading, as the CSS scroll-margin uses. */
const GAP = 14;
/** Keep correcting until the heading has stayed put this long after the page has loaded. */
const QUIET_MS = 600;
/** Give up after this long, whatever happens. */
const MAX_MS = 8000;
/** Set on <html> while settling; HeaderBehaviour then treats the scrolls as programmatic. */
export const SETTLE_ATTR = "data-anchor-settle";

/**
 * Opening the home page at a section (/#journey): put the section's heading just below the
 * visible header, and keep it there while the page settles. After the browser's own jump the
 * page still moves: the header measures itself (hero height, scroll margin), fonts swap,
 * images load and the lazy sections render. Each animation frame the heading is put back,
 * until it has stayed put for QUIET_MS after load. Any wheel, touch, key or pointer input
 * from the visitor stops it at once. Returns a function that stops it.
 */
export function settleOnSection(id: string): () => void {
  const section = document.getElementById(id);
  if (!section) return () => {};
  const labelledBy = section.getAttribute("aria-labelledby");
  const target = (labelledBy && document.getElementById(labelledBy)) || section;
  const root = document.documentElement;

  /** Height of the header as it shows now: the slim bar when scrolled, else the full header. */
  const headerNow = () => parseFloat(getComputedStyle(root).getPropertyValue("--head-now")) || 0;

  let frame = 0;
  let stopped = false;
  let quietSince = 0;
  const started = performance.now();
  const loaded = () => document.readyState === "complete";

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    root.removeAttribute(SETTLE_ATTR);
    for (const type of INPUTS) window.removeEventListener(type, stop, true);
  };

  const step = (now: number) => {
    const delta = target.getBoundingClientRect().top - (headerNow() + GAP);
    if (Math.abs(delta) >= 1) {
      window.scrollTo({ top: window.scrollY + delta, behavior: "instant" });
      quietSince = 0;
    } else if (!quietSince && loaded()) {
      quietSince = now;
    }
    if ((quietSince && now - quietSince > QUIET_MS) || now - started > MAX_MS) return stop();
    frame = requestAnimationFrame(step);
  };

  root.setAttribute(SETTLE_ATTR, "");
  for (const type of INPUTS) window.addEventListener(type, stop, { capture: true, passive: true });
  frame = requestAnimationFrame(step);
  return stop;
}

const INPUTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
