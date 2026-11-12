import { z } from "./zod";
import { EMAIL, EMAIL_CONTACT, PHONE, phoneDigits } from "./fields";

// The Contact page form (reference/WMC Contact.dc.html `errors()`) and the enquiry dialog
// (WMC Landing Page.dc.html `submitEnquiry`). Messages are message keys.

export const ContactValues = z
  .object({
    cat: z.string(),
    region: z.string(),
    place: z.string(),
    name: z.string(),
    email: z.string(),
    subject: z.string(),
    message: z.string(),
    consent: z.boolean(),
    website: z.string(),
  })
  .superRefine((v, ctx) => {
    const fail = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (!v.cat) fail("cat", "ContactPage.errCat");
    if (!v.region) fail("region", "ContactPage.errRegion");
    if (!v.name.trim()) fail("name", "ContactPage.errName");
    if (!v.email.trim()) fail("email", "ContactPage.errEmailEmpty");
    else if (!EMAIL_CONTACT.test(v.email.trim())) fail("email", "ContactPage.errEmail");
    if (!v.subject.trim()) fail("subject", "ContactPage.errSubject");
    if (v.message.trim().length < 10) fail("message", "ContactPage.errMessage");
    if (!v.consent) fail("consent", "ContactPage.errConsent");
    // A filled spam trap is ignored silently when the form is sent (as the reference).
  });
export type ContactValues = z.infer<typeof ContactValues>;

export const BLANK_CONTACT: ContactValues = {
  cat: "",
  region: "",
  place: "",
  name: "",
  email: "",
  subject: "",
  message: "",
  consent: false,
  website: "",
};

export const EnquiryValues = z.object({
  topic: z.string(),
  name: z.string(),
  email: z.string(),
  country: z.string(),
  state: z.string(),
  city: z.string(),
  dial: z.string(),
  phone: z.string(),
  message: z.string(),
  consent: z.boolean(),
  website: z.string(),
});
export type EnquiryValues = z.infer<typeof EnquiryValues>;

export const BLANK_ENQUIRY: EnquiryValues = {
  topic: "general",
  name: "",
  email: "",
  country: "",
  state: "",
  city: "",
  dial: "",
  phone: "",
  message: "",
  consent: false,
  website: "",
};

/**
 * The dialog shows one message at a time, so the checks run in the reference's order and
 * only the first failure is reported. `stateLabel`: the chosen country's division name when
 * it has a list (then a choice is required).
 */
export function enquirySchema(stateLabel: string | null) {
  return EnquiryValues.superRefine((v, ctx) => {
    const checks: Array<[keyof EnquiryValues, boolean, string]> = [
      ["name", !v.name.trim(), "EnquiryDialog.errName"],
      ["email", !EMAIL.test(v.email), "EnquiryDialog.errEmail"],
      ["dial", !v.dial, "EnquiryDialog.errDial"],
      ["phone", !PHONE.test(phoneDigits(v.phone)), "EnquiryDialog.errPhone"],
      ["country", !v.country, "EnquiryDialog.errCountry"],
      ["state", stateLabel !== null && !v.state, "EnquiryDialog.errState"],
      ["consent", !v.consent, "EnquiryDialog.errConsent"],
      ["website", Boolean(v.website), "EnquiryDialog.errSpam"],
    ];
    const first = checks.find(([, failed]) => failed);
    if (first) ctx.addIssue({ code: "custom", path: [first[0]], message: first[2] });
  });
}
