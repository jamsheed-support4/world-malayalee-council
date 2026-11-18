"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link } from "@/i18n/navigation";
import { cx } from "@/lib/cx";
import { NewsletterPageValues, UnsubscribeValues } from "@/lib/forms/newsletter";
import { newReference } from "@/lib/forms/reference";
import { submitForm } from "@/lib/forms/submit";
import type { LocalizedText } from "@/lib/schemas/index.ts";
import { pickText } from "@/lib/localized";
import { fieldClass, Honeypot, PrivacyLink, ServiceFallback } from "./parts";
import { CARD_TITLE, DONE_KICKER, DONE_TITLE, FIELD_LABEL, FORM_CARD, SUBMIT } from "./styles";

const ALERT = "m-0 text-[13.5px] leading-[1.4] font-semibold text-error";

/** Focuses the confirmation heading when it appears. */
function useFocusWhen(on: boolean) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (on) ref.current?.focus();
  }, [on]);
  return ref;
}

/**
 * Newsletter sign-up page (reference/WMC Contact.dc.html `#ct-newsletter`). After sending,
 * the reference's "Check your inbox" step; its prototype "Open the confirmation link" box is left out.
 */
export function NewsletterPageForm({
  regions,
  helpdesk,
}: {
  regions: LocalizedText[];
  helpdesk: string;
}) {
  const t = useTranslations("ContactPage");
  const tm = useTranslations();
  const locale = useLocale();
  const id = useId();
  const [pending, setPending] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const doneRef = useFocusWhen(pending !== null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterPageValues>({
    defaultValues: { email: "", name: "", language: "en", region: "", consent: false, website: "" },
    resolver: zodResolver(NewsletterPageValues),
    // The reference shows one message under the form, after Subscribe is pressed.
    reValidateMode: "onSubmit",
  });

  const regionValue = useWatch({ control, name: "region" });
  const region = regions.find((r) => r.en === regionValue);
  const regionLabel = region ? pickText(region, locale) : t("nlGlobalOnly");

  const onSubmit = handleSubmit(async (v) => {
    setFailed(false);
    if (v.website) return;
    const email = v.email.trim();
    const result = await submitForm("newsletter", newReference(), {
      email: email.toLowerCase(),
      name: v.name.trim(),
      language: v.language,
      region: v.region,
      consent: v.consent,
    });
    if (!result.ok) return setFailed(true);
    setPending(email);
  });

  if (pending !== null)
    return (
      <section
        role="status"
        className="border border-t-4 border-gold-border border-t-kasavu bg-white p-[26px]"
      >
        <p className={cx(DONE_KICKER, "text-note-text")}>{t("pendingKicker")}</p>
        <h2 ref={doneRef} tabIndex={-1} className={cx(DONE_TITLE, "mb-2.5")}>
          {t("pendingTitle")}
        </h2>
        <p className="m-0 mb-4 text-[15.5px] leading-[1.6] text-body">
          {t.rich("pendingText", { email: pending, b: (c) => <strong>{c}</strong> })}
        </p>
        <button
          type="button"
          onClick={() => setPending(null)}
          className="tap cursor-pointer border-0 bg-transparent p-0 text-sm leading-none font-semibold text-action underline hover:text-gold-text"
        >
          {t("differentEmail")}
        </button>
      </section>
    );

  const error = errors.email ?? errors.consent;
  return (
    <form onSubmit={onSubmit} noValidate className={cx(FORM_CARD, "relative grid gap-3.5")}>
      <h2 className={CARD_TITLE}>{t("nlTitle")}</h2>
      <p className="-mt-1 mb-0 text-[14.5px] leading-[1.6] text-body">{t("nlIntro")}</p>
      <div className="grid grid-cols-2 gap-3.5 max-tag:grid-cols-[minmax(0,1fr)]">
        <label className={FIELD_LABEL}>
          <span>{t("email")} *</span>
          <input
            type="email"
            autoComplete="email"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className={fieldClass(Boolean(errors.email), "contact")}
            {...register("email")}
          />
        </label>
        <label className={FIELD_LABEL}>
          <span>
            {t("nlName")} <span className="font-normal text-desc">{t("optional")}</span>
          </span>
          <input
            autoComplete="given-name"
            className={fieldClass(false, "contact")}
            {...register("name")}
          />
        </label>
        <label className={FIELD_LABEL}>
          <span>{t("nlLanguage")}</span>
          <select className={fieldClass(false, "contact")} {...register("language")}>
            <option value="en">{t("nlLangEn")}</option>
            <option value="ml">{t("nlLangMl")}</option>
            <option value="both">{t("nlLangBoth")}</option>
          </select>
        </label>
        <label className={FIELD_LABEL}>
          <span>{t("nlRegion")}</span>
          {/* The longest choices ("India, including Kerala Council" and its Malayalam) don't
              fit one line of a native select at 320px. The box shows the choice and may wrap;
              the real select lies on top of it (transparent text), so tapping still opens the
              native list, and the label, keyboard and focus ring stay on the select. */}
          <span className="relative block">
            <span
              aria-hidden="true"
              className={cx(fieldClass(false, "contact"), "block pr-[34px]")}
            >
              {regionLabel}
              <svg
                viewBox="0 0 12 8"
                className="absolute top-1/2 right-[13px] h-2 w-3 -translate-y-1/2"
              >
                <path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </span>
            <select
              className="absolute inset-0 size-full cursor-pointer appearance-none rounded-md bg-transparent text-transparent [&>option]:text-ink-deep"
              {...register("region")}
            >
              <option value="">{t("nlGlobalOnly")}</option>
              {regions.map((r) => (
                <option key={r.en} value={r.en}>
                  {pickText(r, locale)}
                </option>
              ))}
            </select>
          </span>
        </label>
      </div>
      <Honeypot field={register("website")} label={t("website")} />
      <label className="flex items-start gap-2.5 max-nav:min-h-11 text-sm leading-normal text-body">
        <input
          type="checkbox"
          aria-invalid={errors.consent ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-[3px] accent-action"
          {...register("consent")}
        />
        <span>{t.rich("nlConsent", { link: (c) => <PrivacyLink>{c}</PrivacyLink> })}</span>
      </label>
      {error?.message ? (
        <p id={`${id}-error`} role="alert" className={ALERT}>
          {tm(error.message)}
        </p>
      ) : null}
      {failed ? <ServiceFallback email={helpdesk} /> : null}
      <div>
        <button type="submit" disabled={isSubmitting} className={SUBMIT}>
          {t("nlSubmit")}
        </button>
      </div>
    </form>
  );
}

/** Unsubscribe page (reference `#ct-unsubscribe`), sent through the same form adapter. */
export function UnsubscribeForm({ helpdesk }: { helpdesk: string }) {
  const t = useTranslations("ContactPage");
  const tm = useTranslations();
  const id = useId();
  const [done, setDone] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const doneRef = useFocusWhen(done !== null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UnsubscribeValues>({
    defaultValues: { email: "" },
    resolver: zodResolver(UnsubscribeValues),
    reValidateMode: "onSubmit",
  });

  const onSubmit = handleSubmit(async (v) => {
    setFailed(false);
    const result = await submitForm("unsubscribe", newReference(), {
      email: v.email.toLowerCase(),
    });
    if (!result.ok) return setFailed(true);
    setDone(v.email);
  });

  if (done !== null)
    return (
      <section
        role="status"
        className="border border-t-4 border-gold-border border-t-action bg-white p-[26px]"
      >
        <h2 ref={doneRef} tabIndex={-1} className={cx(DONE_TITLE, "mb-2.5")}>
          {t("unsubDoneTitle")}
        </h2>
        <p className="m-0 mb-4 text-[15.5px] leading-[1.6] text-body">
          {t.rich("unsubDoneText", { email: done, b: (c) => <strong>{c}</strong> })}
        </p>
        <div className="flex flex-wrap gap-3.5 text-[14.5px] leading-none font-semibold">
          <Link href="/newsletter">{t("resubscribe")}</Link>
          <Link href="/" className="text-desc no-underline hover:text-gold-text hover:underline">
            {t("backHome")}
          </Link>
        </div>
      </section>
    );

  return (
    <form onSubmit={onSubmit} noValidate className={cx(FORM_CARD, "grid gap-3.5")}>
      <h2 className={CARD_TITLE}>{t("unsubFormTitle")}</h2>
      <p className="-mt-1 mb-0 text-[14.5px] leading-[1.6] text-body">{t("unsubIntro")}</p>
      <label className={FIELD_LABEL}>
        <span>{t("email")} *</span>
        <input
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? `${id}-error` : undefined}
          className={fieldClass(Boolean(errors.email), "contact")}
          {...register("email")}
        />
      </label>
      {errors.email?.message ? (
        <p id={`${id}-error`} role="alert" className={ALERT}>
          {tm(errors.email.message)}
        </p>
      ) : null}
      {failed ? <ServiceFallback email={helpdesk} /> : null}
      <div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="cursor-pointer rounded-[5px] border-0 bg-forest px-[22px] py-3.5 text-[15px] max-nav:py-[14.5px] leading-none font-semibold text-white hover:bg-action disabled:cursor-wait disabled:opacity-80"
        >
          {t("unsubSubmit")}
        </button>
      </div>
    </form>
  );
}
