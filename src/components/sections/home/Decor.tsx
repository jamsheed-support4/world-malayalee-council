import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { MlWord } from "@/components/ui/MlWord";

/** Line art used faintly behind the home sections (from WMC Landing Page.dc.html). */
const ART: Record<"palm" | "mandala" | "lamp" | "boat", { viewBox: string; body: ReactNode }> = {
  palm: {
    viewBox: "0 0 200 240",
    body: (
      <g fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M100 236V96" />
        <path d="M100 96C74 74 40 70 14 84c26-30 60-34 86-12" />
        <path d="M100 96c26-22 60-18 86 12-26-14-60-10-86 6" />
        <path d="M100 92C86 58 56 36 22 34c36-14 66 10 78 46" />
        <path d="M100 92c14-34 44-56 78-58-36-14-66 10-78 46" />
      </g>
    ),
  },
  mandala: {
    viewBox: "0 0 200 200",
    body: (
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="100" cy="100" r="92" />
        <circle cx="100" cy="100" r="66" />
        <circle cx="100" cy="100" r="40" />
        <path d="M100 8v184M8 100h184M35 35l130 130M165 35L35 165" />
      </g>
    ),
  },
  lamp: {
    viewBox: "0 0 120 200",
    body: (
      <g fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M60 178v-52" />
        <path d="M26 178h68" />
        <path d="M18 126h84l-16 -16H34z" />
        <path d="M60 96c-14 0-24-9-24-20 0-13 12-22 24-36 12 14 24 23 24 36 0 11-10 20-24 20z" />
      </g>
    ),
  },
  boat: {
    viewBox: "0 0 320 120",
    body: (
      <g fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M10 84c40 18 260 18 300 0" />
        <path d="M10 84c-4-10 6-16 24-16h252c18 0 28 6 24 16" />
        <path d="M296 68c14-10 20-22 18-34" />
        <path d="M60 68V42M100 68V42M140 68V42M180 68V42M220 68V42" />
      </g>
    ),
  },
};

type DecorProps = {
  /** Large faint Malayalam words; className sets position, size, colour and opacity. */
  words?: Array<{ text: string; className: string }>;
  art?: Array<{ kind: keyof typeof ART; className: string }>;
  children?: ReactNode;
};

/** Decorative background for a home section. The parent must be `relative`. */
export function Decor({ words = [], art = [], children }: DecorProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {words.map((w) => (
        <span
          key={w.text}
          lang="ml"
          className={cx(
            "mlw-host absolute font-ml leading-[0.82] font-bold whitespace-nowrap",
            w.className,
          )}
        >
          <MlWord text={w.text} size={220} />
        </span>
      ))}
      {art.map((a, i) => (
        <svg key={i} viewBox={ART[a.kind].viewBox} className={cx("absolute", a.className)}>
          {ART[a.kind].body}
        </svg>
      ))}
      {children}
    </div>
  );
}
