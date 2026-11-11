// The one way forms leave the site. Phase 1 posts JSON to a form service set by
// NEXT_PUBLIC_FORM_ENDPOINT; Phase 2 points this at our own API with the same signature.

/** Which form a submission came from; sent as `form` in every payload. */
export type FormKind =
  | "membership"
  | "province"
  | "ambassador"
  | "volunteer"
  | "partner"
  | "support"
  | "contact"
  | "enquiry"
  | "newsletter"
  | "unsubscribe";

export type SubmitResult = { ok: true } | { ok: false; reason: "unavailable" | "failed" };

/** A field value as it is sent: text, a checkbox, or left out. */
export type FieldValue = string | boolean | undefined;

/** True when the form service is configured; otherwise forms show the "email the helpdesk" fallback. */
export function formServiceReady(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_FORM_ENDPOINT);
}

/**
 * Sends one submission. Every payload carries the form type, the reference shown to the
 * visitor, the page language and path, and the time it was sent.
 */
export async function submitForm(
  kind: FormKind,
  reference: string,
  data: Record<string, FieldValue>,
): Promise<SubmitResult> {
  const endpoint = process.env.NEXT_PUBLIC_FORM_ENDPOINT;
  if (!endpoint) return { ok: false, reason: "unavailable" };
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        form: kind,
        reference,
        locale: document.documentElement.lang || "en",
        page: window.location.pathname,
        submittedAt: new Date().toISOString(),
        ...data,
      }),
    });
    return res.ok ? { ok: true } : { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
