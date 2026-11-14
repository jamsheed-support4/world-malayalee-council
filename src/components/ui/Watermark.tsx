import { cx } from "@/lib/cx";
import { MlWord } from "@/components/ui/MlWord";

type WatermarkProps = {
  /** Large faint word, usually Malayalam (for example the section title). */
  text?: string;
  lang?: string;
  /** Show the nilavilakku lamp outline on the right. */
  lamp?: boolean;
  className?: string;
};

/** Decorative section background: a faint word and/or lamp. Place inside a `relative` parent. */
export function Watermark({ text, lang = "ml", lamp = false, className }: WatermarkProps) {
  return (
    <div
      aria-hidden="true"
      className={cx("pointer-events-none absolute inset-0 overflow-hidden select-none", className)}
    >
      {text ? (
        <span
          lang={lang}
          className="absolute top-[1%] left-[-2%] mlw-host font-ml text-[190px] leading-[0.82] font-bold whitespace-nowrap text-watermark opacity-5"
        >
          {lang === "ml" ? <MlWord text={text} size={190} /> : text}
        </span>
      ) : null}
      {lamp ? (
        <svg
          viewBox="0 0 120 200"
          className="absolute top-[12%] right-[2%] h-[184px] w-[110px] text-leaf opacity-[0.09]"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M60 178v-52" />
            <path d="M26 178h68" />
            <path d="M18 126h84l-16 -16H34z" />
            <path d="M60 96c-14 0-24-9-24-20 0-13 12-22 24-36 12 14 24 23 24 36 0 11-10 20-24 20z" />
          </g>
        </svg>
      ) : null}
    </div>
  );
}
