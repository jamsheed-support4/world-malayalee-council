import { z } from "./zod";
import { EMAIL, EMAIL_CONTACT } from "./fields";

/** Home page newsletter sign-up. Error messages are keys in the `HomePage` messages. */
export const NewsletterInput = z.object({
  email: z.string().trim().regex(EMAIL, "nlErrEmail"),
  consent: z.literal(true, { error: "nlErrConsent" }),
  /** Honeypot: people never see it, so it must stay empty. */
  company: z.string().max(0, "nlErrSpam"),
});
export type NewsletterInput = z.infer<typeof NewsletterInput>;

/**
 * Newsletter page (reference/WMC Contact.dc.html `subscribe`): one message at a time,
 * email first, then consent. Messages are message keys. A filled spam trap is ignored
 * silently when the form is sent (as the reference).
 */
export const NewsletterPageValues = z
  .object({
    email: z.string(),
    name: z.string(),
    language: z.enum(["en", "ml", "both"]),
    region: z.string(),
    consent: z.boolean(),
    website: z.string(),
  })
  .superRefine((v, ctx) => {
    if (!EMAIL_CONTACT.test(v.email.trim()))
      return ctx.addIssue({ code: "custom", path: ["email"], message: "ContactPage.nlErrEmail" });
    if (!v.consent)
      ctx.addIssue({ code: "custom", path: ["consent"], message: "ContactPage.nlErrConsent" });
  });
export type NewsletterPageValues = z.infer<typeof NewsletterPageValues>;

/** Unsubscribe page: a valid email. */
export const UnsubscribeValues = z.object({
  email: z.string().trim().regex(EMAIL_CONTACT, "ContactPage.nlErrEmail"),
});
export type UnsubscribeValues = z.infer<typeof UnsubscribeValues>;
