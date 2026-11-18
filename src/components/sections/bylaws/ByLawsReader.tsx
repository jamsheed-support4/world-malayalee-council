import { useTranslations } from "next-intl";
import { Container, LocalText } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { ByLawsSummary } from "@/lib/data";
import type { ByLaws, GovernanceContent } from "@/lib/schemas/index.ts";
import { Decor } from "../home/Decor";
import { KasavuRule } from "../shared/PageHero";
import { Kicker } from "../shared/Text";
import { ReaderTools } from "./ReaderTools";
import { ClientMessages } from "@/i18n/client-messages";

type Article = ByLaws["articles"][number];
type Block = Article["sections"][number]["blocks"][number];

/** Anchors stop below the site header (slim while reading) with a little room. */
const ANCHOR = "scroll-mt-[calc(var(--head-now,30px)+20px)]";

const READING = "font-serif text-ink-body text-pretty";

function TextBlock({ block }: { block: Block }) {
  switch (block.kind) {
    case "clause":
      return (
        <p className="m-0 mt-[26px] mb-3 flex flex-wrap items-baseline gap-2.5 border-b border-dashed border-band-rule pb-2">
          {block.mark ? (
            <span className="font-display text-[17px] leading-none font-semibold text-gold-text italic">
              {block.mark}
            </span>
          ) : null}
          <span className="font-display text-[21px] leading-[1.25] font-semibold text-forest italic">
            {block.text}
          </span>
        </p>
      );
    case "bullet":
      return (
        <div className="mb-2.5 grid grid-cols-[26px_minmax(0,1fr)] gap-1 pl-1.5">
          <span aria-hidden="true" className="mt-3 size-[7px] rotate-45 bg-kasavu" />
          <p className={`m-0 text-lg leading-[1.7] ${READING}`}>{block.text}</p>
        </div>
      );
    case "mark":
      return (
        <div className="mb-3 grid grid-cols-[44px_minmax(0,1fr)] gap-1 pl-1.5">
          <span className="font-display text-[19px] leading-[1.6] font-semibold text-gold-text tabular-nums">
            {block.mark}
          </span>
          <p className={`m-0 text-lg leading-[1.7] ${READING}`}>{block.text}</p>
        </div>
      );
    default:
      return (
        <p className={`m-0 mb-4 text-[18.5px] leading-[1.78] hyphens-auto ${READING}`}>
          {block.text}
        </p>
      );
  }
}

function ArticleText({ article }: { article: Article }) {
  const t = useTranslations("ByLawsPage");
  return (
    <article
      id={article.id}
      data-art={article.num}
      className={`mb-16 border-b border-rule-faint pb-16 ${ANCHOR}`}
    >
      <header className="mb-[30px] grid grid-cols-[auto_minmax(0,1fr)] items-end gap-[22px]">
        <span
          aria-hidden="true"
          className="font-display text-[clamp(64px,7vw,92px)] leading-[0.8] max-sm:text-[44px] font-semibold text-kasavu"
        >
          {article.num}
        </span>
        <div className="min-w-0 pb-1.5">
          <Kicker className="mb-2 text-[11.5px] font-semibold tracking-[0.2em] text-gold-muted">
            {t("article", { n: article.n })}
          </Kicker>
          <h2 className="m-0 font-display text-[clamp(28px,3.2vw,38px)] leading-[1.1] font-semibold text-balance text-forest">
            <LocalText text={article.title} />
          </h2>
        </div>
      </header>
      {article.sections.map((s) => (
        <section key={s.id} id={s.id} className={`mb-[30px] ${ANCHOR}`}>
          {s.title && s.num ? (
            <h3 className="m-0 mb-3.5 flex flex-wrap items-baseline gap-3">
              <span className="rounded-full border border-band-rule px-2.5 py-[5px] text-xs leading-none font-semibold tracking-[0.14em] text-gold-text uppercase">
                {t("section", { num: s.num })}
              </span>
              <span className="font-display text-2xl leading-[1.2] font-semibold text-forest">
                <LocalText text={s.title} />
              </span>
            </h3>
          ) : null}
          {s.empty ? (
            <p className="m-0 font-display text-lg leading-[1.6] font-medium text-blank-text italic">
              {t("leftBlank")}
            </p>
          ) : null}
          <div lang="en">
            {s.blocks.map((b, i) => (
              <TextBlock key={i} block={b} />
            ))}
          </div>
        </section>
      ))}
      <a
        href="#bylaws-top"
        className="tap inline-flex items-center gap-2 text-[13px] leading-none font-semibold text-gold-muted print:hidden"
      >
        <span aria-hidden="true">↑</span> {t("backToTop")}
      </a>
    </article>
  );
}

type ReaderProps = {
  bylaws: ByLaws;
  summary: ByLawsSummary;
  pdf: string;
  provisions: GovernanceContent["provisions"];
};

export function ByLawsReader({ bylaws, summary, pdf, provisions }: ReaderProps) {
  const t = useTranslations("ByLawsPage");
  const tc = useTranslations("Common");
  const counts = [
    [summary.articles, t("articles")],
    [summary.sections, t("sections")],
    [summary.minutes, t("minRead")],
  ] as const;

  return (
    <div className="w-full max-w-full overflow-x-clip bg-cream [&_a:not([class])]:text-action [&_a:not([class]):hover]:text-gold-text [&_a:not([class]):hover]:underline">
      <section className="relative overflow-hidden bg-cream">
        <Decor
          words={[
            {
              text: "നിയമാവലി",
              className:
                "top-[6%] -right-[2%] text-[230px] leading-[0.8] text-watermark opacity-[0.06]",
            },
          ]}
          art={[
            {
              kind: "mandala",
              className: "right-[24%] -bottom-[70px] size-[220px] text-leaf opacity-5",
            },
            {
              kind: "lamp",
              className: "top-[18%] left-[62%] h-[150px] w-[90px] text-watermark opacity-[0.08]",
            },
          ]}
        />
        <Container size="section" className="relative pt-[84px] pb-16">
          <Kicker className="mb-[22px] text-xs leading-[1.4] font-semibold tracking-[0.22em] text-gold-muted">
            {t("eyebrow")}
          </Kicker>
          <h1
            id="bylaws-top"
            className="m-0 mb-5 max-w-[15ch] font-display text-[clamp(44px,6.4vw,84px)] leading-[0.98] font-semibold tracking-[-0.015em] text-balance text-forest"
          >
            {t("title")}
          </h1>
          <p className="m-0 mb-[34px] max-w-[48ch] font-display text-[clamp(20px,2vw,26px)] leading-[1.45] font-medium text-gold-text italic">
            {t("adopted")}
          </p>
          <div className="flex flex-wrap items-center gap-7 text-sm leading-none font-medium text-ink-soft">
            {counts.map(([n, label]) => (
              <span key={label} className="whitespace-nowrap">
                <strong className="font-display text-2xl leading-none font-bold text-forest">
                  {n}
                </strong>{" "}
                {label}
              </span>
            ))}
            <a
              href={pdf}
              download="WMC-By-Laws.pdf"
              className="inline-flex items-center rounded-[5px] bg-action px-4 py-[11px] text-sm max-nav:py-[15px] leading-none font-semibold text-white no-underline hover:bg-forest hover:text-white print:hidden"
            >
              {tc("downloadPdf")}
            </a>
          </div>
        </Container>
        <KasavuRule middle="bg-cream" />
      </section>

      <section className="relative overflow-hidden border-b border-rule-faint bg-white print:hidden">
        <Decor
          words={[
            {
              text: "നിയമം",
              className: "-right-[1%] -bottom-[6%] text-[160px] text-watermark opacity-5",
            },
          ]}
          art={[
            {
              kind: "palm",
              className: "-bottom-5 left-[1%] h-[156px] w-[130px] text-leaf opacity-[0.07]",
            },
          ]}
        />
        <Container size="section" className="relative pt-11 pb-12">
          <h2 className="m-0 mb-5 text-xs leading-none font-semibold tracking-[0.18em] text-gold-muted uppercase">
            {t("provisions")}
          </h2>
          <div className="grid grid-cols-1 gap-px border border-rule-faint bg-rule-faint min-[561px]:grid-cols-2 min-[1001px]:grid-cols-4">
            {provisions.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="flex flex-col gap-2.5 bg-white px-[22px] py-6 no-underline hover:bg-cream"
              >
                <span className="text-[11.5px] leading-none font-semibold tracking-[0.08em] text-gold-text">
                  <LocalText text={p.label} />
                </span>
                <span className="font-display text-[23px] leading-[1.15] font-semibold text-forest">
                  <LocalText text={p.title} />
                </span>
                <span className="font-serif text-[14.5px] leading-[1.55] text-ink-soft max-nav:text-base">
                  <LocalText text={p.text} />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <nav
        aria-label={t("articleChips")}
        className="sticky top-(--head-now,0px) z-30 flex gap-1.5 overflow-x-auto border-b border-rule-faint bg-cream/96 px-5 py-2.5 [scrollbar-width:none] min-[1001px]:hidden print:hidden [&::-webkit-scrollbar]:hidden"
      >
        {bylaws.articles.map((a) => (
          <a
            key={a.id}
            href={`#${a.id}`}
            className="flex-none rounded-full border border-band-rule bg-white px-3 py-2 max-nav:min-w-11 max-nav:py-[14px] max-nav:text-center font-display text-sm leading-none font-semibold text-forest no-underline"
          >
            {a.num}
          </a>
        ))}
      </nav>

      <div className="relative">
        <Decor
          words={[
            {
              text: "ഐക്യം",
              className: "top-[1.5%] -right-[3%] text-[190px] text-watermark opacity-[0.055]",
            },
            {
              text: "നീതി",
              className: "top-[16%] -left-[2%] text-[200px] text-watermark opacity-5",
            },
            {
              text: "സമത്വം",
              className: "top-[29%] -left-[3%] text-[180px] text-leaf opacity-[0.045]",
            },
            {
              text: "കൂട്ടായ്മ",
              className: "top-[43%] -right-[4%] text-[170px] text-watermark opacity-5",
            },
            {
              text: "സേവനം",
              className: "top-[61%] -left-[2%] text-[190px] text-leaf opacity-[0.045]",
            },
            {
              text: "ഉത്തരവാദിത്തം",
              className: "top-[73%] -right-[6%] text-[150px] text-watermark opacity-5",
            },
            {
              text: "കേരളം",
              className: "top-[86%] -left-[2%] text-[190px] text-watermark opacity-5",
            },
          ]}
          art={[
            {
              kind: "lamp",
              className: "top-[5%] left-[1%] h-[184px] w-[110px] text-leaf opacity-[0.08]",
            },
            { kind: "mandala", className: "top-[11%] right-[2%] size-[260px] text-leaf opacity-5" },
            {
              kind: "palm",
              className: "top-[23%] right-[1%] h-[192px] w-[160px] text-watermark opacity-[0.08]",
            },
            {
              kind: "boat",
              className: "top-[36%] -right-[2%] h-[158px] w-[420px] text-leaf opacity-[0.07]",
            },
            {
              kind: "mandala",
              className: "top-[48%] -left-[2%] size-[240px] text-watermark opacity-[0.06]",
            },
            {
              kind: "lamp",
              className: "top-[55%] right-[3%] h-[184px] w-[110px] text-watermark opacity-[0.09]",
            },
            {
              kind: "palm",
              className: "top-[68%] left-[1%] h-[180px] w-[150px] text-leaf opacity-[0.07]",
            },
            { kind: "mandala", className: "top-[80%] right-[1%] size-[250px] text-leaf opacity-5" },
            {
              kind: "boat",
              className: "top-[93%] -left-[2%] h-[143px] w-[380px] text-watermark opacity-[0.07]",
            },
          ]}
        />
        <Container size="section" className="relative pt-14 pb-24">
          <ClientMessages islands={["readerTools"]}>
            <ReaderTools
              items={bylaws.articles.map((a) => ({
                id: a.id,
                num: a.num,
                title: <LocalText text={a.title} />,
              }))}
            >
              {bylaws.articles.map((a) => (
                <ArticleText key={a.id} article={a} />
              ))}
              <div className="grid gap-2.5 border border-rule-faint bg-white px-7 py-[26px]">
                <p className="m-0 font-display text-[22px] leading-[1.2] font-semibold text-forest">
                  {t("aboutTitle")}
                </p>
                <p className="m-0 font-serif text-[15px] leading-[1.65] text-ink-soft">
                  {t("aboutText")}
                </p>
                <a
                  href={pdf}
                  download="WMC-By-Laws.pdf"
                  className="tap text-sm leading-none font-semibold"
                >
                  {t("downloadOriginal")} <span aria-hidden="true">→</span>
                </a>
              </div>
            </ReaderTools>
          </ClientMessages>
        </Container>
      </div>
    </div>
  );
}
