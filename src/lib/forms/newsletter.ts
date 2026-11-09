import { z } from "zod";

/** Newsletter sign-up. Error messages are keys in the `HomePage` messages. */
export const NewsletterInput = z.object({
  email: z
    .string()
    .trim()
    .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "nlErrEmail"),
  consent: z.literal(true, { error: "nlErrConsent" }),
  /** Honeypot: people never see it, so it must stay empty. */
  company: z.string().max(0, "nlErrSpam"),
});
export type NewsletterInput = z.infer<typeof NewsletterInput>;
