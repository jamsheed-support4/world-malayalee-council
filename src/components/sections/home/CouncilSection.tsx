import { useLocale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Container, Img, LocalText, NeedData } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import type { ListedRole, RoleList } from "@/lib/data";
import { pickText } from "@/lib/localized";
import type { ImageInfo } from "@/lib/schemas/index.ts";
import { CouncilTabs } from "./CouncilTabs";
import { Decor } from "./Decor";

export type CouncilMember = ListedRole & { image: ImageInfo | null };
export type CouncilGroup = Omit<RoleList, "entries"> & { entries: CouncilMember[] };

/** Names are never translated: on Malayalam pages they are English text. */
function Name({ name, className }: { name: string | null; className: string }) {
  const locale = useLocale();
  return (
    <p lang={locale === "ml" ? "en" : undefined} className={className}>
      {name ?? <NeedData />}
    </p>
  );
}

/** Initials for a portrait placeholder; titles such as Dr. and Adv. are skipped. */
function initials(name: string): string {
  return name
    .replace(/\b(Dr|Prof|Adv|Rev|Fr|Mr|Mrs|Ms)\.\s*/gi, "")
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function Portrait({
  member,
  sizes,
  initialsClass,
}: {
  member: CouncilMember;
  sizes: string;
  initialsClass: string;
}) {
  if (member.image)
    return (
      <Img
        image={member.image}
        alt={member.name ?? ""}
        sizes={sizes}
        className="size-full object-cover object-top"
      />
    );
  return (
    <span
      aria-hidden="true"
      className={cx("font-display font-semibold text-utility", initialsClass)}
    >
      {member.name ? initials(member.name) : ""}
    </span>
  );
}

const PILL = "rounded-full border border-sage-line bg-mint text-utility font-medium leading-none";

function PhotoCard({
  member,
  size,
  term,
}: {
  member: CouncilMember;
  size: "lg" | "md";
  term: string | null;
}) {
  const lg = size === "lg";
  return (
    <article className="flex min-w-0 flex-col border border-line bg-white">
      <div
        className={cx(
          "border-b border-gold-border bg-pale-gold",
          lg ? "p-2.5 max-tablet:p-1.5" : "p-2 max-tablet:p-1.5",
        )}
      >
        <div className="grid aspect-[4/5] place-items-center overflow-hidden border-2 border-kasavu bg-mint">
          <Portrait
            member={member}
            sizes="(min-width: 1041px) 280px, 46vw"
            initialsClass={
              lg ? "text-[56px] max-tablet:text-[34px]" : "text-[34px] max-tablet:text-[28px]"
            }
          />
        </div>
      </div>
      <div
        className={cx(
          "flex flex-col",
          lg ? "gap-2 p-[18px] pb-5" : "gap-1.5 p-3.5",
          "max-tablet:gap-1.5 max-tablet:p-2.5",
        )}
      >
        <p
          className={cx(
            "m-0 leading-[1.2] font-semibold text-pink",
            lg ? "text-[13px] tracking-[0.03em]" : "text-[11.5px] leading-[1.3]",
            "max-tablet:text-xs",
          )}
        >
          <LocalText text={member.position} />
        </p>
        <Name
          name={member.name}
          className={cx(
            "m-0 font-display leading-[1.08] font-semibold text-utility",
            lg ? "text-[26px]" : "text-[19px]",
            "max-tablet:text-lg",
          )}
        />
        <div className="flex flex-wrap items-center gap-2">
          {member.place ? (
            <span
              className={cx(PILL, lg ? "px-2.5 py-1.5 text-xs" : "px-[9px] py-[5px] text-[11px]")}
            >
              <LocalText text={member.place} />
            </span>
          ) : null}
          {lg && term ? (
            <span className="text-xs leading-none font-medium text-muted">{term}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function ForumCard({ member }: { member: CouncilMember }) {
  return (
    <div className="flex items-center gap-[22px] bg-white p-[22px] max-tablet:gap-3 max-tablet:p-3">
      <div className="grid h-[190px] w-[152px] flex-none place-items-center overflow-hidden border-2 border-kasavu bg-mint outline-4 outline-pale-gold max-tablet:h-[105px] max-tablet:w-[84px] max-tablet:outline-3">
        <Portrait member={member} sizes="152px" initialsClass="text-5xl max-tablet:text-[28px]" />
      </div>
      <div className="min-w-0">
        <p className="m-0 mb-1.5 text-[14.5px] leading-[1.25] font-semibold text-utility">
          <LocalText text={member.position} />
        </p>
        <Name
          name={member.name}
          className="m-0 font-display text-[21px] leading-[1.15] font-semibold text-utility"
        />
        {member.place ? (
          <p className="mt-1 mb-0 text-[13px] leading-[1.35] font-medium text-muted">
            <LocalText text={member.place} />
          </p>
        ) : null}
      </div>
    </div>
  );
}

const GROUP_TITLE = "m-0 mb-5 text-sm leading-none font-semibold tracking-[0.08em] text-muted";

/** Global Council for the current term: principal officers, executive and forum office bearers. */
export async function CouncilSection({
  groups,
  term,
}: {
  /** In poster order: principal officers, executive, forum office bearers. */
  groups: CouncilGroup[];
  term: string;
}) {
  const [t, locale] = await Promise.all([getTranslations("Home"), getLocale()]);
  const tp = await getTranslations("HomePage");

  const tabGroups = groups.map((g, i) => {
    const forum = i === groups.length - 1 && groups.length === 3;
    return {
      id: g.id,
      label: forum ? t("forumsTitle") : pickText(g.title, locale),
      content: (
        <div className="mb-14">
          <h3 className={GROUP_TITLE}>
            <LocalText text={g.title} />
          </h3>
          {forum ? (
            <div className="grid grid-cols-1 gap-px border border-line bg-line tablet:grid-cols-2">
              {g.entries.map((m) => (
                <ForumCard key={m.roleId} member={m} />
              ))}
            </div>
          ) : (
            <div
              className={cx(
                "grid grid-cols-2 gap-3 tablet:gap-5",
                // Principal officers 4-up; the executive 5-up, spread across the row as in the reference.
                i === 0
                  ? "wide:grid-cols-4 wide:gap-6"
                  : "wide:flex wide:flex-wrap wide:justify-between wide:*:w-[calc((100%-80px)/5)]",
              )}
            >
              {g.entries.map((m) => (
                <PhotoCard key={m.roleId} member={m} size={i === 0 ? "lg" : "md"} term={term} />
              ))}
            </div>
          )}
        </div>
      ),
    };
  });

  return (
    <section
      id="council"
      aria-labelledby="council-title"
      className="relative overflow-hidden bg-white pt-24 pb-28 max-tablet:py-16"
    >
      <Decor
        words={[
          {
            text: "നേതൃത്വം",
            className: "top-[1%] -left-[2%] text-[190px] text-watermark opacity-5",
          },
        ]}
        art={[
          {
            kind: "lamp",
            className: "top-[12%] right-[2%] h-[184px] w-[110px] text-leaf opacity-[0.09]",
          },
        ]}
      />
      <Container size="section" className="relative">
        <div className="mb-8 flex flex-wrap items-end gap-10">
          <div className="min-w-0 flex-[1_1_520px]">
            <h2
              id="council-title"
              className="m-0 mb-3 font-display text-[clamp(30px,4.4vw,48px)] leading-[1.04] font-semibold text-utility"
            >
              {t("councilTitle")}
            </h2>
            <p className="m-0 max-w-[62ch] font-serif text-lg leading-[1.62] text-body">
              {t("councilBody")}
            </p>
          </div>
          <Link
            href="/governance/leadership"
            className="rounded-md border-[1.5px] border-utility px-[22px] py-[15px] text-[15px] leading-none font-semibold text-utility no-underline hover:bg-mint"
          >
            {t("viewFullGlobalCouncilAnd")}
          </Link>
        </div>
        <CouncilTabs label={tp("councilTabs")} allLabel={t("all")} groups={tabGroups} />
      </Container>
    </section>
  );
}
