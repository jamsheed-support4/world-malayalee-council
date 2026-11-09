import type { SiteContact } from "@/lib/schemas/index.ts";
import { contact } from "./load.ts";

/** Phone, designation emails and social links for the utility bar and footer. */
export async function getSiteContact(): Promise<SiteContact> {
  return contact;
}
