import { z } from "zod";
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
