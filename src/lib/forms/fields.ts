// Checks shared by the forms, as the reference pages run them.

/** The reference's email check (Get Involved, the enquiry dialog, the home newsletter). */
export const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
/** The Contact page's stricter email check (a top-level domain of 2+ letters). */
export const EMAIL_CONTACT = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** A phone number without the country code: 6–14 digits once spaces, dots, dashes and brackets go. */
export const phoneDigits = (phone: string) => phone.replace(/[\s().-]/g, "");
export const PHONE = /^\d{6,14}$/;
