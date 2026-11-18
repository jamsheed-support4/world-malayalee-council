"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { NewsletterInput } from "@/lib/forms/newsletter";
import { newReference } from "@/lib/forms/reference";
import { submitForm } from "@/lib/forms/submit";

/** Newsletter sign-up: email, consent and a hidden spam trap, sent through the form adapter. */
export function NewsletterForm({ helpdesk }: { helpdesk: string }) {
  const t = useTranslations("HomePage");
  const th = useTranslations("Home");
  const id = useId();
  const [state, setState] = useState<"idle" | "done" | "unavailable">("idle");
  const [sentTo, setSentTo] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({
    resolver: zodResolver(NewsletterInput),
    defaultValues: { email: "", company: "" },
  });

  const onSubmit = handleSubmit(async (data) => {
    const result = await submitForm("newsletter", newReference(), data);
    if (result.ok) {
      setSentTo(data.email);
      setState("done");
    } else setState("unavailable");
  });

  if (state === "done")
    return (
      <div role="status">
        <p className="m-0 mb-1.5 font-display text-xl leading-[1.25] font-semibold text-moss">
          {t("nlDoneTitle")}
        </p>
        <p className="m-0 font-serif text-[15px] leading-[1.6] text-body">
          {t("nlDoneText", { email: sentTo })}
        </p>
      </div>
    );

  // One message at a time, in the reference's order: spam trap, email, consent.
  const error = errors.company ?? errors.email ?? errors.consent;
  const message =
    state === "unavailable"
      ? t("nlErrService", { email: helpdesk })
      : error?.message
        ? t(error.message)
        : null;

  return (
    <form onSubmit={onSubmit} noValidate>
      <label
        htmlFor={`${id}-email`}
        className="mb-3 block text-sm leading-none font-semibold text-utility"
      >
        {th("newsletterFromTheGlobalSecretariat")}
      </label>
      <div className="mb-3.5 flex gap-2 max-xs:flex-col">
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          placeholder={th("phEmail")}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={message ? `${id}-error` : undefined}
          {...register("email")}
          className="min-w-0 flex-1 rounded-md border border-sage-line bg-white p-[13px] text-[15px] leading-none text-ink-deep max-tablet:text-base"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="cursor-pointer rounded-md border-0 bg-pink px-5 py-[13px] text-[15px] max-nav:py-[14.5px] leading-none font-semibold text-white hover:bg-pink-hover disabled:cursor-wait disabled:opacity-80"
        >
          {isSubmitting ? t("nlSending") : th("subscribe")}
        </button>
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <input tabIndex={-1} autoComplete="off" {...register("company")} />
      </div>
      <label className="flex items-start gap-2.5 max-nav:min-h-11 text-[13.5px] leading-normal text-body">
        <input
          type="checkbox"
          aria-invalid={errors.consent ? true : undefined}
          {...register("consent")}
          className="mt-[3px] accent-action"
        />
        <span>{th("iConsentToReceivingThe")}</span>
      </label>
      {message ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-3 mb-0 text-[13.5px] leading-[1.4] font-semibold text-error"
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
