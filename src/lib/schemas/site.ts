import { z } from "zod";
import { SafeText } from "./common.ts";
import { Organisation } from "./organisation.ts";
import { personIdsIn, Records } from "./records.ts";
import { Resources } from "./resources.ts";

/** Everything in src/content/, with links from the records to people checked. */
export const SiteContent = z
  .object({ organisation: Organisation, records: Records, resources: Resources })
  .strict()
  .superRefine((data, ctx) => {
    const people = new Set(data.organisation.people.map((p) => p.id));
    for (const [where, id] of personIdsIn(data.records)) {
      if (!people.has(id))
        ctx.addIssue({ code: "custom", message: `${where}: unknown person ${id}` });
    }
  });
export type SiteContent = z.infer<typeof SiteContent>;

/** Designation email: only role addresses at the WMC domain, never personal ones. */
const DesignationEmail = z
  .string()
  .regex(/^[a-z0-9.]+@worldmalayaleecouncil\.org$/, "Not a WMC designation email");

/** Contact routes shown in the utility bar and footer. Unknown social URLs are null. */
export const SiteContact = z
  .object({
    phone: z
      .object({ display: SafeText, tel: z.string().regex(/^\+\d{6,15}$/, "Invalid phone") })
      .strict(),
    emails: z.object({ helpdesk: DesignationEmail, globalNrk: DesignationEmail }).strict(),
    social: z
      .object({
        facebook: z.url().nullable(),
        instagram: z.url().nullable(),
        youtube: z.url().nullable(),
        linkedin: z.url().nullable(),
      })
      .strict(),
  })
  .strict();
export type SiteContact = z.infer<typeof SiteContact>;
export type SocialNetwork = keyof SiteContact["social"];
