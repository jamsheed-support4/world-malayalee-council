"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { cx } from "@/lib/cx";
import { BLANK_CONTACT, ContactValues } from "@/lib/forms/contact";
import type { FormOptions } from "@/lib/forms/options";
import { formatDay, newReference, replyBy } from "@/lib/forms/reference";
import { officeFor } from "@/lib/forms/routing";
import { submitForm } from "@/lib/forms/submit";
import { isFallback, pickText } from "@/lib/localized";
import { FieldError, fieldClass, Honeypot, PrivacyLink, ServiceFallback, useQuery } from "./parts";
import {
  CARD_TITLE,
  DONE_CARD,
  DONE_KICKER,
  DONE_TITLE,
  FIELD_LABEL,
  FORM_CARD,
  SUBMIT,
} from "./styles";

type Sent = { reference: string; first: string; category: string; office: string; due: string };

/** "India, including Kerala Council" and "Not sure" as the routing's region names. */
const regionKey = (label: string) =>
  /^India/.test(label) ? "India" : label === "Not sure" ? "" : label;

/** The Contact and helpdesk form (reference/WMC Contact.dc.html), routed to the office responsible. */
export function ContactForm({ options }: { options: FormOptions }) {
  const t = useTranslations("ContactPage");
  const tm = useTranslations();
  const locale = useLocale();
  const id = useId();
  const [sent, setSent] = useState<Sent | null>(null);
  const [failed, setFailed] = useState(false);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitted, isSubmitting },
  } = useForm<ContactValues>({
    mode: "onTouched",
    defaultValues: BLANK_CONTACT,
    resolver: zodResolver(ContactValues),
  });

  // Links from other pages preselect the category: /contact?topic=media.
  const query = useQuery();
  useEffect(() => {
    const topic = query?.get("topic");
    if (topic && options.contactCategories.some((c) => c.key === topic)) setValue("cat", topic);
  }, [query, options, setValue]);

  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  const catKey = useWatch({ control, name: "cat" });
  const message = useWatch({ control, name: "message" });
  const cat = options.contactCategories.find((c) => c.key === catKey);

  const onSubmit = handleSubmit(async (v) => {
    setFailed(false);
    if (v.website || !cat) return;
    const office = officeFor(
      v.cat,
      { region: regionKey(v.region), country: v.place, city: v.place },
      options,
    );
    const reference = newReference();
    const result = await submitForm("contact", reference, {
      category: cat.label.en,
      region: v.region,
      place: v.place.trim(),
      name: v.name.trim(),
      email: v.email.trim(),
      subject: v.subject.trim(),
      message: v.message.trim(),
      office,
      consent: v.consent,
    });
    if (!result.ok) return setFailed(true);
    setSent({
      reference,
      first: v.name.trim().split(/\s+/)[0] ?? "",
      category: pickText(cat.label, locale),
      office,
      due: formatDay(replyBy(), locale),
    });
  });

  if (sent)
    return (
      <section role="status" className={DONE_CARD}>
        <p className={cx(DONE_KICKER, "text-moss")}>{t("receivedKicker")}</p>
        <h2 ref={doneRef} tabIndex={-1} className={cx(DONE_TITLE, "mb-3")}>
          {t("thanks", { name: sent.first })}
        </h2>
        <p className="m-0 mb-1.5 text-sm leading-[1.4] font-medium text-muted">{t("yourRef")}</p>
        <p className="m-0 mb-4 text-[26px] leading-[1.2] font-bold tracking-[0.02em] text-forest">
          {sent.reference}
        </p>
        <dl className="m-0 mb-4 grid gap-2 text-[14.5px] leading-[1.45]">
          {(
            [
              [t("dlCategory"), sent.category],
              [t("dlSentTo"), sent.office],
              [t("dlReplyBy"), sent.due],
            ] as const
          ).map(([k, value]) => (
            <div key={k} className="flex flex-wrap gap-2.5">
              <dt className="min-w-[120px] font-semibold">{k}</dt>
              <dd className="m-0">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="m-0 mb-[18px] text-[14.5px] leading-[1.6] text-body">{t("keepRef")}</p>
        <button
          type="button"
          onClick={() => {
            reset(BLANK_CONTACT);
            setSent(null);
          }}
          className="cursor-pointer rounded-[5px] border border-watermark bg-white px-[18px] py-3 text-[14.5px] max-nav:py-[14px] leading-none font-semibold text-forest hover:bg-cream"
        >
          {t("again")}
        </button>
      </section>
    );

  const err = (name: FieldPath<ContactValues>) => {
    const key = errors[name]?.message;
    return key ? tm(key) : null;
  };
  const errId = (name: string) => `${id}-${name}-error`;
  const aria = (name: keyof ContactValues) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? errId(name) : undefined,
  });
  const optional = <span className="font-normal text-desc">{t("optional")}</span>;

  return (
    <form onSubmit={onSubmit} noValidate className={cx(FORM_CARD, "relative grid gap-4")}>
      <h2 className={CARD_TITLE}>{t("formTitle")}</h2>
      <p className="-mt-1.5 mb-0 text-sm leading-[1.55] text-muted">{t("formIntro")}</p>

      <fieldset
        className="m-0 border-0 p-0"
        aria-describedby={cx(errors.cat && errId("cat"), `${id}-cat-hint`)}
      >
        <legend className="mb-2 text-sm leading-[1.3] font-semibold text-ink">
          {t("category")} *
        </legend>
        <div className="flex flex-wrap gap-2">
          {options.contactCategories.map((c) => {
            const on = catKey === c.key;
            return (
              <label
                key={c.key}
                lang={isFallback(c.label, locale) ? "en" : undefined}
                className={cx(
                  "flex cursor-pointer items-center gap-2 rounded-md border-[1.5px] px-[13px] py-2.5 max-nav:py-[14px] text-sm leading-none font-semibold has-focus-visible:outline-2 has-focus-visible:outline-kasavu",
                  on
                    ? "border-action bg-mint text-forest"
                    : "border-closed-line bg-white text-body",
                )}
              >
                <input type="radio" value={c.key} className="accent-action" {...register("cat")} />
                {pickText(c.label, locale)}
              </label>
            );
          })}
        </div>
        {err("cat") ? (
          <p className="m-0 mt-1.5">
            <FieldError id={errId("cat")}>{err("cat")}</FieldError>
          </p>
        ) : null}
        <p id={`${id}-cat-hint`} className="m-0 mt-2 text-[13px] leading-normal text-desc">
          {cat
            ? t("catHint", {
                hint: pickText(cat.hint, locale),
                office: pickText(cat.office, locale),
              })
            : t("catHintNone")}
        </p>
      </fieldset>

      <div className="grid grid-cols-2 gap-3.5 max-tag:grid-cols-[minmax(0,1fr)]">
        <label className={FIELD_LABEL}>
          <span>{t("region")} *</span>
          <select
            className={fieldClass(Boolean(errors.region), "contact")}
            {...aria("region")}
            {...register("region")}
          >
            <option value="">{t("selectRegion")}</option>
            {options.contactRegions.map((r) => (
              <option key={r.en} value={r.en}>
                {pickText(r, locale)}
              </option>
            ))}
          </select>
          {err("region") ? <FieldError id={errId("region")}>{err("region")}</FieldError> : null}
        </label>
        <label className={FIELD_LABEL}>
          <span>
            {t("place")} {optional}
          </span>
          <input
            autoComplete="address-level2"
            className={fieldClass(false, "contact")}
            {...register("place")}
          />
        </label>
        <label className={FIELD_LABEL}>
          <span>{t("name")} *</span>
          <input
            autoComplete="name"
            className={fieldClass(Boolean(errors.name), "contact")}
            {...aria("name")}
            {...register("name")}
          />
          {err("name") ? <FieldError id={errId("name")}>{err("name")}</FieldError> : null}
        </label>
        <label className={FIELD_LABEL}>
          <span>{t("email")} *</span>
          <input
            type="email"
            autoComplete="email"
            className={fieldClass(Boolean(errors.email), "contact")}
            {...aria("email")}
            {...register("email")}
          />
          {err("email") ? <FieldError id={errId("email")}>{err("email")}</FieldError> : null}
        </label>
      </div>

      <label className={FIELD_LABEL}>
        <span>{t("subject")} *</span>
        <input
          maxLength={120}
          className={fieldClass(Boolean(errors.subject), "contact")}
          {...aria("subject")}
          {...register("subject")}
        />
        {err("subject") ? <FieldError id={errId("subject")}>{err("subject")}</FieldError> : null}
      </label>

      <label className={FIELD_LABEL}>
        <span>{t("message")} *</span>
        <textarea
          rows={6}
          maxLength={2000}
          className={cx(fieldClass(Boolean(errors.message), "contact"), "resize-y")}
          {...aria("message")}
          {...register("message")}
        />
        <span className="text-[12.5px] leading-none font-normal text-desc">
          {t("count", { count: message.length })}
        </span>
        {err("message") ? <FieldError id={errId("message")}>{err("message")}</FieldError> : null}
      </label>

      <Honeypot field={register("website")} label={t("website")} />

      <div>
        <label className="flex items-start gap-2.5 max-nav:min-h-11 text-sm leading-normal text-body">
          <input
            type="checkbox"
            className="mt-[3px] accent-action"
            {...aria("consent")}
            {...register("consent")}
          />
          <span>{t.rich("consent", { link: (c) => <PrivacyLink>{c}</PrivacyLink> })}</span>
        </label>
        {err("consent") ? (
          <p className="m-0 mt-2">
            <FieldError id={errId("consent")}>{err("consent")}</FieldError>
          </p>
        ) : null}
      </div>

      {isSubmitted && Object.keys(errors).length > 0 ? (
        <p role="alert" className="m-0 text-[13.5px] leading-[1.4] font-semibold text-error">
          {t("topError")}
        </p>
      ) : null}
      {failed ? <ServiceFallback email={options.helpdesk} /> : null}

      <div>
        <button type="submit" disabled={isSubmitting} className={SUBMIT}>
          {t("send")}
        </button>
      </div>
    </form>
  );
}
