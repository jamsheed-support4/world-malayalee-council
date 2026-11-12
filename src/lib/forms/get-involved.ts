import { z } from "./zod";
import { EMAIL, PHONE, phoneDigits } from "./fields";
import type { FormKind } from "./submit";

// The six Get Involved routes and their fields, as `ROUTES` in reference/WMC Get Involved.dc.html.
// Labels and errors are message keys (GetInvolved for the reference's own text,
// InvolvePage for the text the reference dictionary has no key for).

export type InvolveKey =
  "membership" | "province" | "ambassador" | "volunteer" | "partner" | "support";

export type InvolveFieldName =
  | "name"
  | "email"
  | "phone"
  | "country"
  | "city"
  | "area"
  | "contact"
  | "members"
  | "note"
  | "skills"
  | "org"
  | "proposal"
  | "project"
  | "message";

export type InvolveFieldType =
  "text" | "email" | "phone" | "country" | "number" | "area" | "select";

export type InvolveField = {
  name: InvolveFieldName;
  type: InvolveFieldType;
  required: boolean;
  /** Message key of the hint under the field. */
  hint?: string;
};

export type InvolveRoute = {
  key: InvolveKey;
  /** Page path. */
  path: string;
  form: FormKind;
  /** Topic for office routing (wmc-store.js). */
  topic: string;
  fields: InvolveField[];
};

const f = (
  name: InvolveFieldName,
  type: InvolveFieldType,
  required: boolean,
  hint?: string,
): InvolveField => ({ name, type, required, ...(hint ? { hint } : {}) });

export const INVOLVE_ROUTES: InvolveRoute[] = [
  {
    key: "membership",
    path: "/get-involved/membership",
    form: "membership",
    topic: "membership",
    fields: [
      f("name", "text", true),
      f("email", "email", true),
      f("phone", "phone", true),
      f("country", "country", true),
      f("city", "text", false, "InvolvePage.hintCity"),
    ],
  },
  {
    key: "province",
    path: "/get-involved/start-a-province",
    form: "province",
    topic: "province",
    fields: [
      f("country", "country", true),
      f("area", "text", true, "InvolvePage.hintArea"),
      f("contact", "text", true),
      f("email", "email", true),
      f("phone", "phone", false),
      f("members", "number", true, "InvolvePage.hintMembers"),
    ],
  },
  {
    key: "ambassador",
    path: "/get-involved/ambassador",
    form: "ambassador",
    topic: "ambassador",
    fields: [
      f("name", "text", true),
      f("email", "email", true),
      f("country", "country", true),
      f("city", "text", true),
      f("note", "area", true, "InvolvePage.hintNote"),
    ],
  },
  {
    key: "volunteer",
    path: "/get-involved/volunteer",
    form: "volunteer",
    topic: "volunteer",
    fields: [
      f("name", "text", true),
      f("email", "email", true),
      f("country", "country", true),
      f("skills", "area", true),
    ],
  },
  {
    key: "partner",
    path: "/get-involved/partner",
    form: "partner",
    topic: "partner",
    fields: [
      f("org", "text", true),
      f("contact", "text", true),
      f("email", "email", true),
      f("country", "country", true),
      f("proposal", "area", true),
    ],
  },
  {
    key: "support",
    path: "/get-involved/support-a-project",
    form: "support",
    topic: "support",
    fields: [
      f("name", "text", true),
      f("email", "email", true),
      f("project", "select", true),
      f("message", "area", false),
    ],
  },
];

export function involveRoute(key: InvolveKey): InvolveRoute {
  const route = INVOLVE_ROUTES.find((r) => r.key === key);
  if (!route) throw new Error(`Unknown Get Involved route ${key}`);
  return route;
}

/** Every value any route can hold; each route checks only its own fields. */
export const InvolveValues = z.object({
  eligible: z.boolean(),
  name: z.string(),
  email: z.string(),
  dial: z.string(),
  phone: z.string(),
  country: z.string(),
  state: z.string(),
  city: z.string(),
  area: z.string(),
  contact: z.string(),
  members: z.string(),
  note: z.string(),
  skills: z.string(),
  org: z.string(),
  proposal: z.string(),
  project: z.string(),
  message: z.string(),
  region: z.string(),
  province: z.string(),
  consent: z.boolean(),
  /** Honeypot: people never see it, so it must stay empty. */
  website: z.string(),
});
export type InvolveValues = z.infer<typeof InvolveValues>;

export const BLANK_INVOLVE: InvolveValues = {
  eligible: false,
  name: "",
  email: "",
  dial: "",
  phone: "",
  country: "",
  state: "",
  city: "",
  area: "",
  contact: "",
  members: "",
  note: "",
  skills: "",
  org: "",
  proposal: "",
  project: "",
  message: "",
  region: "",
  province: "",
  consent: false,
  website: "",
};

/**
 * The checks for one route, in the reference's order (`errors()` in the Get Involved page).
 * `stateRequired`: the chosen country has a state list (membership only, as the enquiry dialog).
 */
export function involveSchema(route: InvolveRoute, stateRequired: boolean) {
  const member = route.key === "membership";
  return InvolveValues.superRefine((v, ctx) => {
    const fail = (path: keyof InvolveValues, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (member && !v.eligible) fail("eligible", "GetInvolved.err.eligible");
    if (member && !v.region) fail("region", "GetInvolved.err.req");
    if (member && !v.province) fail("province", "GetInvolved.err.req");
    for (const field of route.fields) {
      if (field.type === "phone") {
        const digits = phoneDigits(v.phone);
        if (field.required || digits) {
          if (!v.dial) fail("phone", "GetInvolved.err.dial");
          else if (!PHONE.test(digits)) fail("phone", "GetInvolved.err.phone");
        }
        continue;
      }
      const value = v[field.name].trim();
      if (field.required && !value) fail(field.name, "GetInvolved.err.req");
      else if (field.type === "email" && value && !EMAIL.test(value))
        fail(field.name, "GetInvolved.err.email");
      else if (field.type === "number" && value && !/^\d+$/.test(value))
        fail(field.name, "GetInvolved.err.num");
    }
    if (member && stateRequired && !v.state) fail("state", "GetInvolved.err.req");
    if (!v.consent) fail("consent", "GetInvolved.err.consent");
    // A filled spam trap is ignored silently when the form is sent (as the reference).
  });
}
