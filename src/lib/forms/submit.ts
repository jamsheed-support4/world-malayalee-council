// The one way forms leave the site. Phase 1 posts JSON to a form service set by
// NEXT_PUBLIC_FORM_ENDPOINT; Phase 2 points this at our own API with the same signature.

export type FormKind = "newsletter";

export type SubmitResult = { ok: true } | { ok: false; reason: "unavailable" | "failed" };

export async function submitForm(
  kind: FormKind,
  data: Record<string, string | boolean>,
): Promise<SubmitResult> {
  const endpoint = process.env.NEXT_PUBLIC_FORM_ENDPOINT;
  if (!endpoint) return { ok: false, reason: "unavailable" };
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ form: kind, ...data }),
    });
    return res.ok ? { ok: true } : { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
