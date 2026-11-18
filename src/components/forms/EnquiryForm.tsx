"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { cx } from "@/lib/cx";
import { BLANK_ENQUIRY, enquirySchema, type EnquiryValues } from "@/lib/forms/contact";
import { phoneDigits } from "@/lib/forms/fields";
import { FORM_OPTIONS_URL, type FormOptions } from "@/lib/forms/options";
import { formatDay, newReference, replyBy } from "@/lib/forms/reference";
import { officeFor } from "@/lib/forms/routing";
import { submitForm } from "@/lib/forms/submit";
import { pickText } from "@/lib/localized";
import type { EnquiryTopic } from "./enquiry-events";
import { fieldClass, Honeypot, PrivacyLink, ServiceFallback, useStateList } from "./parts";

let optionsCache: Promise<FormOptions> | null = null;

function useFormOptions(): FormOptions | null | "error" {
  const [options, setOptions] = useState<FormOptions | null | "error">(null);
  useEffect(() => {
    optionsCache ??= fetch(FORM_OPTIONS_URL).then((r) => {
      if (!r.ok) throw new Error(`${FORM_OPTIONS_URL}: ${r.status}`);
      return r.json() as Promise<FormOptions>;
    });
    let live = true;
    optionsCache
      .then((o) => live && setOptions(o))
      .catch(() => {
        optionsCache = null;
        if (live) setOptions("error");
      });
    return () => {
      live = false;
    };
  }, []);
  return options;
}

type Sent = {
  reference: string;
  office: string;
  due: string;
  name: string;
  email: string;
  country: string;
};

const LABEL = "mb-[7px] block text-[13px] leading-none font-semibold text-forest";
const KICKER = "m-0 mb-1.5 text-xs leading-none font-semibold tracking-[0.16em] uppercase";
const TITLE = "m-0 mb-3 font-display text-[32px] leading-[1.08] font-semibold text-forest";
const BUTTON =
  "cursor-pointer rounded-[5px] border-0 bg-action px-[22px] py-3.5 text-[15px] max-nav:py-[14.5px] leading-none font-semibold text-white hover:bg-forest disabled:cursor-wait disabled:opacity-80";

/** The enquiry form inside the dialog (reference `submitEnquiry`). */
export function EnquiryForm({
  initialTopic,
  helpdesk,
  onClose,
}: {
  initialTopic: EnquiryTopic;
  /** Helpdesk email for the fallback message, from the site data. */
  helpdesk: string;
  onClose: () => void;
}) {
  const t = useTranslations("EnquiryDialog");
  const tm = useTranslations();
  const locale = useLocale();
  const id = useId();
  const options = useFormOptions();
  const [sent, setSent] = useState<Sent | null>(null);
  const [failed, setFailed] = useState(false);
  const stateLabel = useRef<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryValues>({
    defaultValues: { ...BLANK_ENQUIRY, topic: initialTopic },
    resolver: (values, context, opts) =>
      zodResolver(enquirySchema(stateLabel.current))(values, context, opts),
    reValidateMode: "onSubmit",
    shouldFocusError: true,
  });

  const topic = useWatch({ control, name: "topic" });
  const country = useWatch({ control, name: "country" });
  const states = useStateList(country);
  useEffect(() => {
    stateLabel.current = states?.label ?? null;
  }, [states]);

  if (options === null)
    return (
      <>
        <Dialog.Title className="sr-only">{t("kicker")}</Dialog.Title>
        <p className="m-0 py-6 text-[15px] text-muted">{t("loading")}</p>
      </>
    );
  if (options === "error")
    return (
      <>
        <Dialog.Title className={TITLE}>{t("kicker")}</Dialog.Title>
        <ServiceFallback email={helpdesk} />
      </>
    );

  const topicLabel = (key: string) => {
    const found = options.enquiryTopics.find((x) => x.key === key);
    return found ? pickText(found.label, locale) : key;
  };
  const member = topic === "membership";

  if (sent) {
    const steps = [1, 2, 3, 4, 5, 6, 7];
    return (
      <div role="status">
        <p className={cx(KICKER, "text-moss")}>{t("received")}</p>
        <Dialog.Title className={TITLE}>{t("thanks", { name: sent.name })}</Dialog.Title>
        <div className="mb-4 flex flex-wrap items-baseline gap-x-7 gap-y-2.5 border border-gold-border bg-white px-4 py-3.5">
          {(
            [
              [
                t("ref"),
                sent.reference,
                "text-[22px] leading-none font-bold tracking-[0.04em] text-forest",
              ],
              [t("assigned"), sent.office, "text-[14.5px] leading-[1.3] font-semibold text-ink"],
              [t("replyBy"), sent.due, "text-[14.5px] leading-[1.3] font-semibold text-ink"],
            ] as const
          ).map(([k, v, cls]) => (
            <div key={k}>
              <p className="m-0 mb-1 text-[11px] leading-none font-semibold tracking-[0.14em] text-gold-muted uppercase">
                {k}
              </p>
              <p className={cx("m-0", cls)}>{v}</p>
            </div>
          ))}
        </div>
        <ol
          aria-label={t("stepsLabel")}
          className="m-0 mb-4 flex list-none flex-wrap gap-x-4 gap-y-2 p-0"
        >
          {steps.map((n) => {
            const done = n <= 5;
            return (
              <li
                key={n}
                className={cx(
                  "flex items-center gap-2 text-[12.5px] leading-[1.2] font-semibold",
                  done ? "text-forest" : "text-step-todo",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cx(
                    "grid size-[18px] flex-none place-items-center rounded-full text-[11px]",
                    done ? "bg-action text-white" : "border-[1.5px] border-closed-line",
                  )}
                >
                  {done ? "✓" : ""}
                </span>
                {t(`step${n}`)}
                {done ? <span className="sr-only"> ({t("stepDone")})</span> : null}
              </li>
            );
          })}
        </ol>
        <p className="m-0 mb-3.5 text-[13.5px] leading-normal font-medium text-moss">
          {t("emailed", { email: sent.email })}
        </p>
        <p className="m-0 mb-3.5 font-serif text-base leading-[1.65] text-body">
          {member
            ? t.rich("memberDone", { country: sent.country, b: (c) => <strong>{c}</strong> })
            : t("otherDone", { email: sent.email })}
        </p>
        <p className="m-0 mb-5 text-[13px] leading-normal font-medium text-muted">
          {t("noPayDone")}
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={onClose} className={BUTTON}>
            {t("close")}
          </button>
          <button
            type="button"
            onClick={() => {
              reset({ ...BLANK_ENQUIRY, topic });
              setSent(null);
            }}
            className="cursor-pointer rounded-[5px] border border-rule bg-white px-[22px] py-3.5 text-[15px] leading-none font-semibold text-forest hover:bg-cream"
          >
            {t("another")}
          </button>
        </div>
      </div>
    );
  }

  const onSubmit = handleSubmit(async (v) => {
    setFailed(false);
    const office = officeFor(v.topic, { country: v.country, city: v.city }, options);
    const reference = newReference();
    const result = await submitForm("enquiry", reference, {
      topic: v.topic,
      topicLabel: options.enquiryTopics.find((x) => x.key === v.topic)?.label.en ?? v.topic,
      name: v.name.trim(),
      email: v.email.trim(),
      country: v.country,
      state: v.state.trim(),
      city: v.city.trim(),
      dial: v.dial,
      phone: phoneDigits(v.phone),
      message: v.message.trim(),
      office,
      consent: v.consent,
    });
    if (!result.ok) return setFailed(true);
    setSent({
      reference,
      office,
      due: formatDay(replyBy(), locale),
      name: v.name.trim(),
      email: v.email.trim(),
      country: v.country,
    });
  });

  // One message at a time, as the reference.
  const firstError = Object.values(errors)[0]?.message;
  const message = firstError
    ? firstError === "EnquiryDialog.errState"
      ? t("errState", { label: (states?.label ?? "").toLowerCase() })
      : tm(firstError)
    : null;
  const errorId = `${id}-error`;
  const field = (name: keyof EnquiryValues) => ({
    id: `${id}-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? errorId : undefined,
    className: fieldClass(Boolean(errors[name]), "dialog"),
  });

  return (
    <>
      <p className={cx(KICKER, "text-gold-muted")}>{t("kicker")}</p>
      <Dialog.Title className={TITLE}>{topicLabel(topic)}</Dialog.Title>
      {member ? (
        <p className="m-0 mb-[18px] border-l-[3px] border-kasavu bg-note-bg px-3.5 py-3 font-serif text-[15px] leading-[1.6] text-body">
          {t.rich("memberNote", { b: (c) => <strong>{c}</strong> })}
        </p>
      ) : null}
      <form onSubmit={onSubmit} noValidate className="relative grid gap-3.5">
        <div>
          <label htmlFor={`${id}-topic`} className={LABEL}>
            {t("topic")}
          </label>
          <select {...field("topic")} {...register("topic")}>
            {options.enquiryTopics.map((x) => (
              <option key={x.key} value={x.key}>
                {pickText(x.label, locale)}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-3.5">
          <div>
            <label htmlFor={`${id}-name`} className={LABEL}>
              {t("name")}
            </label>
            <input type="text" autoComplete="name" {...field("name")} {...register("name")} />
          </div>
          <div>
            <label htmlFor={`${id}-email`} className={LABEL}>
              {t("email")}
            </label>
            <input type="email" autoComplete="email" {...field("email")} {...register("email")} />
          </div>
          <div>
            <label htmlFor={`${id}-country`} className={LABEL}>
              {t("country")}
            </label>
            <select
              autoComplete="country-name"
              {...field("country")}
              {...register("country", {
                onChange: (e: { target: { value: string } }) => {
                  const dial = options.countries.find((c) => c.name === e.target.value)?.dial;
                  setValue("state", "");
                  if (dial) setValue("dial", dial);
                },
              })}
            >
              <option value="">{t("selectCountry")}</option>
              {options.countries.map((c) => (
                <option key={c.name} value={c.name} lang="en">
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-state`} className={LABEL}>
              {states ? t("stateRequired", { label: states.label }) : t("stateOptional")}
            </label>
            {states ? (
              <select autoComplete="address-level1" {...field("state")} {...register("state")}>
                <option value="">{t("select")}</option>
                {states.list.map((s) => (
                  <option key={s} value={s} lang="en">
                    {s}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                autoComplete="address-level1"
                {...field("state")}
                {...register("state")}
              />
            )}
          </div>
          <div>
            <label htmlFor={`${id}-city`} className={LABEL}>
              {t("city")}
            </label>
            <input
              type="text"
              autoComplete="address-level2"
              {...field("city")}
              {...register("city")}
            />
          </div>
          <div>
            <span className={LABEL} id={`${id}-phone-label`}>
              {t("phone")}
            </span>
            <div className="grid grid-cols-[104px_minmax(0,1fr)] gap-2">
              <select
                aria-label={t("dialLabel")}
                autoComplete="tel-country-code"
                {...field("dial")}
                className={cx(field("dial").className, "pr-1.5 pl-[9px]")}
                {...register("dial")}
              >
                <option value="">{t("dialPlaceholder")}</option>
                {options.dialCodes.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                inputMode="tel"
                aria-label={t("phoneLabel")}
                placeholder={t("phonePlaceholder")}
                autoComplete="tel-national"
                {...field("phone")}
                {...register("phone")}
              />
            </div>
          </div>
        </div>
        <Honeypot field={register("website")} label={t("honeypot")} />
        <div>
          <label htmlFor={`${id}-message`} className={LABEL}>
            {t("message")}
          </label>
          <textarea
            rows={4}
            {...field("message")}
            className={cx(field("message").className, "resize-y")}
            {...register("message")}
          />
        </div>
        <label className="flex items-start gap-2.5 text-[13.5px] leading-normal text-body">
          <input
            type="checkbox"
            className="mt-[3px]"
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? errorId : undefined}
            {...register("consent")}
          />
          <span>{t.rich("consent", { link: (c) => <PrivacyLink>{c}</PrivacyLink> })}</span>
        </label>
        {message ? (
          <p
            id={errorId}
            role="alert"
            className="m-0 text-[13.5px] leading-[1.4] font-semibold text-error"
          >
            {message}
          </p>
        ) : null}
        {failed ? <ServiceFallback email={options.helpdesk} /> : null}
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={isSubmitting} className={BUTTON}>
            {t("send")}
          </button>
          <span className="text-[12.5px] leading-[1.4] font-medium text-muted">{t("noPay")}</span>
        </div>
      </form>
    </>
  );
}
