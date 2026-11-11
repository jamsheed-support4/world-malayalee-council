import type { FormReference, LocalizedText } from "@/lib/schemas/index.ts";

/** A province as the forms need it: for the Region → Province lists and office routing. */
export type FormProvince = {
  slug: string;
  name: LocalizedText;
  regionSlug: string;
  /** English country name, as in the country list. */
  country: string;
  /** Lower-case cities and districts the province covers. */
  aliases: string[];
};

export type FormRegion = {
  slug: string;
  name: LocalizedText;
  /** Lower-case countries and cities in the region's territory. */
  places: string[];
};

/**
 * Everything the forms need except the state lists, which are fetched from
 * /data/states.json when a country is chosen (they are about half the size of the rest).
 */
export type FormOptions = Omit<FormReference, "states"> & {
  regions: FormRegion[];
  provinces: FormProvince[];
  helpdesk: string;
};

export type StateLists = FormReference["states"];

/** Where the state lists are served (src/app/data/states.json/route.ts). */
export const STATES_URL = "/data/states.json";
/** Where the form options are served for the enquiry dialog (src/app/data/form-options.json). */
export const FORM_OPTIONS_URL = "/data/form-options.json";
