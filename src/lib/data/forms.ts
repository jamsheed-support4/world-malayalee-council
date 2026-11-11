import type { FormOptions, StateLists } from "@/lib/forms/options";
import { contact, organisation, resources } from "./load.ts";

/** Lists, topics and office routing for every form (without the state lists). */
export async function getFormOptions(): Promise<FormOptions> {
  const f = resources.forms;
  return {
    countries: f.countries,
    dialCodes: f.dialCodes,
    defaultStateLabel: f.defaultStateLabel,
    enquiryTopics: f.enquiryTopics,
    contactCategories: f.contactCategories,
    contactRegions: f.contactRegions,
    offices: f.offices,
    routing: f.routing,
    supportProjects: f.supportProjects,
    regions: organisation.regions.map((r) => ({ slug: r.slug, name: r.name, places: r.places })),
    provinces: organisation.provinces.map((p) => ({
      slug: p.slug,
      name: p.name,
      regionSlug: p.regionSlug,
      country: p.country.en,
      aliases: p.aliases,
    })),
    helpdesk: contact.emails.helpdesk,
  };
}

/** Country → its first-level divisions ("State", "Emirate", …) and their names. */
export async function getStateLists(): Promise<StateLists> {
  return resources.forms.states;
}
