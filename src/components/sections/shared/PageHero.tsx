import type { ReactNode } from "react";
import { Container, LocalText } from "@/components/ui";
import { Kicker } from "./Text";
import type { LocalizedText } from "@/lib/schemas/index.ts";
import { MlWord } from "@/components/ui/MlWord";

type PageHeroProps = {
  eyebrow: ReactNode;
  title: LocalizedText;
  lede: LocalizedText;
  /** Large faint Malayalam word behind the heading. */
  watermark: string;
};

/** Dark green page header of the About and Governance pages, with the kasavu rule under it. */
export function PageHero({ eyebrow, title, lede, watermark }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-forest text-pale-gold">
      <span
        aria-hidden="true"
        lang="ml"
        className="pointer-events-none absolute -top-2.5 -right-[2%] mlw-host font-ml text-[clamp(110px,14vw,180px)] leading-[0.85] font-bold whitespace-nowrap text-kasavu opacity-10 select-none"
      >
        <MlWord text={watermark} size={180} />
      </span>
      <Container className="relative pt-[52px] pb-10">
        <Kicker className="mb-3 text-xs font-semibold tracking-[0.2em] text-gold-light">
          {eyebrow}
        </Kicker>
        <h1 className="m-0 mb-3 font-display text-[40px] leading-[1.02] font-semibold tracking-[-0.01em] text-white min-[861px]:text-[56px]">
          <LocalText text={title} />
        </h1>
        <p className="m-0 max-w-[62ch] font-serif text-lg leading-[1.6] text-foot-mail">
          <LocalText text={lede} />
        </p>
      </Container>
      <KasavuRule />
    </section>
  );
}

/** Three kasavu stripes: gold, the band colour, a thin gold line. */
export function KasavuRule({ middle = "bg-forest" }: { middle?: string }) {
  return (
    <div aria-hidden="true" className="flex flex-col">
      <span className="h-[7px] bg-kasavu" />
      <span className={`h-[3px] ${middle}`} />
      <span className="h-[1.5px] bg-kasavu" />
    </div>
  );
}
