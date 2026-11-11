import { useTranslations } from "next-intl";
import { LocalText, NeedData, Portrait } from "@/components/ui";
import { EnquiryLink } from "@/components/forms/EnquiryLink";
import type { ListedRole, RoleDutyText, RoleList } from "@/lib/data";
import type { ImageInfo } from "@/lib/schemas/index.ts";
import { PersonName } from "../shared/Text";
import { LeaderCard } from "./LeaderCard";

export type Leader = ListedRole & { image: ImageInfo | null; duty: RoleDutyText };
export type LeaderGroup = Omit<RoleList, "entries"> & { entries: Leader[] };

const PILL = "rounded-full px-[9px] py-[5px] text-[11px] leading-[1.2]";

function Card({ leader, term }: { leader: Leader; term: string }) {
  const t = useTranslations("Governance");
  return (
    <LeaderCard
      summary={
        <>
          <span className="grid aspect-[4/5] w-24 flex-none place-items-center overflow-hidden border-r-3 border-kasavu bg-portrait-bg min-[621px]:w-full min-[621px]:border-r-0 min-[621px]:border-b-3">
            <Portrait
              image={leader.image}
              name={leader.name}
              alt=""
              sizes="(min-width: 901px) 270px, (min-width: 621px) 45vw, 96px"
              imgClassName="object-[center_18%]"
              initialsClass="text-[28px] leading-none text-gold-pale min-[621px]:text-[46px]"
            />
          </span>
          <span className="block min-w-0 flex-auto px-3 py-2.5 [overflow-wrap:anywhere] min-[621px]:px-[18px] min-[621px]:pt-4 min-[621px]:pb-3.5">
            <span className="block text-[11px] leading-[1.35] font-bold tracking-[0.08em] text-gold-text uppercase">
              <LocalText text={leader.position} />
            </span>
            <span className="mt-1 mb-2 block font-display text-xl leading-[1.15] font-semibold text-forest min-[621px]:mt-1.5 min-[621px]:mb-2.5 min-[621px]:text-[22px]">
              {leader.name ? <PersonName>{leader.name}</PersonName> : <NeedData />}
            </span>
            <span className="flex flex-wrap items-center gap-1.5">
              {leader.place ? (
                <span className={`${PILL} bg-mint font-semibold text-forest`}>
                  <LocalText text={leader.place} />
                </span>
              ) : null}
              <span className={`${PILL} bg-action leading-none font-bold text-white`}>{term}</span>
            </span>
          </span>
        </>
      }
      duty={
        <>
          <p className="m-0 mb-1.5 font-serif text-sm leading-[1.55] text-body">
            <LocalText text={leader.duty.text} />
          </p>
          <p className="m-0 text-[11.5px] leading-[1.4] font-medium text-gold-faint">
            {t("duties")} <LocalText text={leader.duty.source} />
          </p>
        </>
      }
      footer={
        <p className="m-0 mt-auto border-t border-rule-soft px-3 py-[7px] text-[11px] leading-[1.4] font-medium text-desc min-[621px]:px-[18px] min-[621px]:py-2.5">
          {t("sourceGlobalCouncil202628")}
        </p>
      }
    />
  );
}

type LeadershipProps = {
  groups: LeaderGroup[];
  term: string;
  /** Designation email for office bearers. */
  email: string;
};

export function LeadershipPage({ groups, term, email }: LeadershipProps) {
  const t = useTranslations("Governance");
  const tg = useTranslations("GovernancePage");
  const tc = useTranslations("Common");

  return (
    <>
      <div className="mb-[22px] flex flex-wrap items-center justify-between gap-3.5">
        <p className="m-0 max-w-[70ch] flex-[1_1_360px] font-serif text-base leading-[1.6] text-body">
          {t("electedAtThe15thBiennial")}
        </p>
        <span className="flex-none rounded-full bg-action px-3 py-2 text-xs leading-none font-bold whitespace-nowrap text-white">
          {tg("currentTerm", { term })}
        </span>
      </div>
      {groups.map((g) => (
        <section key={g.id} aria-labelledby={g.id} className="mb-[52px]">
          <h2
            id={g.id}
            className="m-0 mb-[22px] flex items-baseline gap-3 font-display text-[30px] leading-[1.1] font-semibold text-forest"
          >
            <LocalText text={g.title} />
            <span className="font-sans text-[13px] leading-none font-semibold text-gold-pale">
              {tg("peopleCount", { count: g.entries.length })}
            </span>
          </h2>
          <div className="grid max-w-[1152px] grid-cols-1 gap-3 min-[621px]:auto-rows-fr min-[621px]:grid-cols-2 min-[621px]:gap-x-6 min-[621px]:gap-y-7 min-[901px]:grid-cols-4">
            {g.entries.map((leader) => (
              <Card key={leader.roleId} leader={leader} term={term} />
            ))}
          </div>
        </section>
      ))}
      <p className="m-0 text-[13.5px] leading-[1.6] text-muted">
        {t("toContactAnOfficeBearer")} <a href={`mailto:${email}`}>{email}</a> {t("orUseThe")}{" "}
        <EnquiryLink topic="general">{tc("enquiryForm")}</EnquiryLink>
        {t("personalPhoneNumbersAndEmail")}
      </p>
    </>
  );
}
