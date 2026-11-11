// How pages open the enquiry dialog without a page load: a link click sends this event,
// and an old #enquiry, #enquiry-general or #enquiry-event hash opens it too.

export const OPEN_ENQUIRY = "wmc:open-enquiry";

/** Topics the dialog can open on; the reference's ENQ_TOPICS keys. */
export type EnquiryTopic =
  "membership" | "volunteer" | "support" | "partner" | "province" | "event" | "general";

/** The topic an old hash opens the dialog on, or null when the hash is not a dialog hash. */
export function topicFromHash(hash: string): EnquiryTopic | null {
  const id = hash.replace(/^#/, "").split("?")[0];
  if (id === "enquiry" || id === "enquiry-general") return "general";
  if (id === "enquiry-event") return "event";
  return null;
}

export function openEnquiry(topic: EnquiryTopic) {
  window.dispatchEvent(new CustomEvent<EnquiryTopic>(OPEN_ENQUIRY, { detail: topic }));
}
