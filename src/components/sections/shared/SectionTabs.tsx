import { Container, LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import type { SectionPage } from "@/lib/schemas/index.ts";

type SectionTabsProps = {
  pages: SectionPage[];
  current: string;
  /** Accessible name of the tab bar ("About pages"). */
  label: string;
  /** Show 01, 02, … before each label (About). */
  numbered?: boolean;
};

/** Sticky row of links between the pages of a section, under the site header. */
export function SectionTabs({ pages, current, label, numbered = false }: SectionTabsProps) {
  return (
    <nav
      aria-label={label}
      className="sticky top-(--head-now,0px) z-20 border-b border-gold-border bg-cream/96 backdrop-blur-[6px] print:hidden"
    >
      <Container>
        <div className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {pages.map((p, i) => {
            const active = p.key === current;
            return (
              <Link
                key={p.key}
                href={p.path}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex flex-none items-center gap-2 border-b-3 pt-4 pb-[13px] leading-none font-semibold whitespace-nowrap no-underline hover:text-action",
                  numbered ? "px-3.5 text-[14.5px]" : "px-3 text-sm",
                  active ? "border-kasavu text-forest" : "border-transparent text-muted",
                )}
              >
                {numbered ? (
                  <span aria-hidden="true" className="text-xs font-bold text-kasavu">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                ) : null}
                <LocalText text={p.label} />
              </Link>
            );
          })}
        </div>
      </Container>
    </nav>
  );
}
