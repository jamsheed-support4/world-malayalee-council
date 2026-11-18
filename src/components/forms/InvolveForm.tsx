"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cx } from "@/lib/cx";
import { phoneDigits } from "@/lib/forms/fields";
import {
  BLANK_INVOLVE,
  involveRoute,
  involveSchema,
  type InvolveField,
  type InvolveKey,
  type InvolveValues,
} from "@/lib/forms/get-involved";
import type { FormOptions } from "@/lib/forms/options";
import { newReference } from "@/lib/forms/reference";
import { officeFor } from "@/lib/forms/routing";
import { submitForm, type FieldValue } from "@/lib/forms/submit";
import { pickText } from "@/lib/localized";
import { localePath } from "@/lib/seo/metadata";
import {
  FieldError,
  fieldClass,
  Honeypot,
  PrivacyLink,
  ServiceFallback,
  useQuery,
  useStateList,
} from "./parts";
import { MlWord } from "@/components/ui/MlWord";

type Sent = { reference: string; office: string; name: string };

const AUTOCOMPLETE: Partial<Record<InvolveField["name"], string>> = {
  name: "name",
  email: "email",
  city: "address-level2",
  org: "organization",
};

/** One Get Involved form (reference/WMC Get Involved.dc.html): the fields of its route. */
export function InvolveForm({ routeKey, options }: { routeKey: InvolveKey; options: FormOptions }) {
  const route = involveRoute(routeKey);
  const member = route.key === "membership";
  const t = useTranslations();
  const locale = useLocale();
  const id = useId();
  const [sent, setSent] = useState<Sent | null>(null);
  const [failed, setFailed] = useState(false);
  const doneRef = useRef<HTMLHeadingElement>(null);

  // The chosen country's state list decides whether a state is required (membership only).
  const stateRequired = useRef(false);
  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    reset,
    formState: { errors, isSubmitted, isSubmitting },
  } = useForm<InvolveValues>({
    mode: "onTouched",
    defaultValues: BLANK_INVOLVE,
    resolver: (values, context, opts) =>
      zodResolver(involveSchema(route, stateRequired.current))(values, context, opts),
  });

  const country = useWatch({ control, name: "country" });
  const region = useWatch({ control, name: "region" });
  const states = useStateList(member ? country : "");
  useEffect(() => {
    stateRequired.current = Boolean(states);
  }, [states]);

  // Province pages link here with ?region=<slug>&province=<slug>. The province is chosen
  // once the region's provinces are in the list (the next effect).
  const query = useQuery();
  const pendingProvince = useRef<string | null>(null);
  useEffect(() => {
    if (!member || !query) return;
    const province = options.provinces.find((p) => p.slug === query.get("province"));
    const regionSlug = province?.regionSlug ?? query.get("region");
    if (regionSlug && options.regions.some((r) => r.slug === regionSlug)) {
      pendingProvince.current = province?.slug ?? null;
      setValue("region", regionSlug);
    }
  }, [member, query, options, setValue]);

  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  // Regions that have provinces, in the order of the province list (as the reference).
  const regionOptions = useMemo(() => {
    const slugs = [...new Set(options.provinces.map((p) => p.regionSlug))];
    return slugs.flatMap((slug) => options.regions.filter((r) => r.slug === slug));
  }, [options]);
  const provinceOptions = options.provinces.filter((p) => p.regionSlug === region);
  useEffect(() => {
    const slug = pendingProvince.current;
    if (slug && options.provinces.some((p) => p.slug === slug && p.regionSlug === region)) {
      pendingProvince.current = null;
      setValue("province", slug);
    }
  }, [region, options, setValue]);

  const onSubmit = handleSubmit(async (v) => {
    setFailed(false);
    if (v.website) return;
    const regionName = options.regions.find((r) => r.slug === v.region)?.name.en ?? "";
    const province = options.provinces.find((p) => p.slug === v.province);
    const office = officeFor(
      route.topic,
      { region: regionName, country: v.country, city: v.city || v.area },
      options,
    );
    const data: Record<string, FieldValue> = { office };
    for (const field of route.fields) {
      if (field.type === "phone") {
        data.dial = v.dial;
        data.phone = phoneDigits(v.phone);
      } else data[field.name] = v[field.name].trim();
    }
    if (member) {
      Object.assign(data, {
        eligible: v.eligible,
        state: v.state,
        region: regionName,
        province: province?.name.en ?? "",
        provinceSlug: v.province,
      });
    }
    const reference = newReference();
    const result = await submitForm(route.form, reference, { ...data, consent: v.consent });
    if (!result.ok) return setFailed(true);
    setSent({ reference, office, name: (v.name || v.contact || v.org).trim() });
  });

  const again = () => {
    reset(BLANK_INVOLVE);
    setSent(null);
    setFailed(false);
  };

  const err = (name: FieldPath<InvolveValues>) => {
    const message = errors[name]?.message;
    return message ? t(message) : null;
  };
  const errId = (name: string) => `${id}-${name}-error`;
  const describedBy = (name: string, hint?: boolean) =>
    cx(hint && `${id}-${name}-hint`, errors[name as keyof InvolveValues] && errId(name)) ||
    undefined;

  if (sent)
    return (
      <div role="status">
        <p className="m-0 mb-1.5 text-xs leading-none font-bold tracking-[0.14em] text-moss uppercase">
          {t("GetInvolved.received")}
        </p>
        <h2
          ref={doneRef}
          tabIndex={-1}
          className="m-0 mb-3.5 font-display text-[32px] leading-[1.1] font-semibold text-forest outline-none"
        >
          {t("GetInvolved.thanks")}, {sent.name}.
        </h2>
        <div className="mb-3.5 flex flex-wrap gap-x-7 gap-y-2.5 border border-gold-border bg-cream-soft px-4 py-3.5">
          <div>
            <p className="m-0 mb-1 text-[11px] leading-none font-semibold tracking-[0.12em] text-gold-muted uppercase">
              {t("GetInvolved.refLabel")}
            </p>
            <p className="m-0 text-[22px] leading-none font-bold tracking-[0.03em] text-forest">
              {sent.reference}
            </p>
          </div>
          <div>
            <p className="m-0 mb-1 text-[11px] leading-none font-semibold tracking-[0.12em] text-gold-muted uppercase">
              {t("GetInvolved.office")}
            </p>
            <p
              lang={locale === "ml" ? "en" : undefined}
              className="m-0 text-[15px] leading-[1.3] font-semibold"
            >
              {sent.office}
            </p>
          </div>
        </div>
        <p className="m-0 mb-3 font-serif text-base leading-[1.6] text-body">
          {t("GetInvolved.contactWithin")}
        </p>
        {member ? (
          <p className="m-0 mb-3.5 border border-chip-forming-line bg-status-forming-bg px-3.5 py-3 text-[15px] leading-[1.55] font-bold text-status-forming">
            {t("GetInvolved.notApproval")}
          </p>
        ) : null}
        <p className="m-0 mb-[18px] text-[13px] leading-normal font-medium text-muted">
          {t("GetInvolved.keepRef")}
        </p>
        <button
          type="button"
          onClick={again}
          className="cursor-pointer rounded-[5px] border border-rule bg-white px-4 py-3 text-sm max-nav:py-[14px] leading-none font-semibold text-forest hover:bg-cream"
        >
          {t("GetInvolved.again")}
        </button>
      </div>
    );

  const required = (on: boolean) => (on ? " *" : "");
  const label = "mb-1.5 block text-[13.5px] leading-[1.2] font-semibold text-forest";
  const hint = "mt-[5px] block text-[12.5px] leading-[1.4] text-desc";
  const hasErrors = Object.keys(errors).length > 0;

  const renderField = (field: InvolveField) => {
    const name = field.name;
    const invalid = Boolean(errors[name]);
    const hintText = field.hint ? t(field.hint) : null;
    const common = {
      id: `${id}-${name}`,
      "aria-invalid": invalid || undefined,
      "aria-describedby": describedBy(name, Boolean(hintText)),
      className: fieldClass(invalid),
    };
    let control;
    if (field.type === "area") {
      control = (
        <textarea
          rows={4}
          {...common}
          className={cx(common.className, "resize-y")}
          {...register(name)}
        />
      );
    } else if (field.type === "country") {
      const reg = register("country", {
        onChange: (e: { target: { value: string } }) => {
          const dial = options.countries.find((c) => c.name === e.target.value)?.dial ?? "";
          if (!getValues("dial") && dial) setValue("dial", dial);
          setValue("state", "");
        },
      });
      control = (
        <select autoComplete="country-name" {...common} {...reg}>
          <option value="">{t("GetInvolved.selectCountry")}</option>
          {options.countries.map((c) => (
            <option key={c.name} value={c.name} lang="en">
              {c.name}
            </option>
          ))}
        </select>
      );
    } else if (field.type === "select") {
      control = (
        <select {...common} {...register(name)}>
          <option value="">{t("InvolvePage.choose")}</option>
          {options.supportProjects.map((p) => (
            <option key={p.en} value={p.en}>
              {pickText(p, locale)}
            </option>
          ))}
        </select>
      );
    } else if (field.type === "phone") {
      control = (
        <span className="grid grid-cols-[100px_minmax(0,1fr)] gap-2">
          <select
            aria-label={t("InvolvePage.dialLabel")}
            autoComplete="tel-country-code"
            className={fieldClass(false)}
            {...register("dial")}
          >
            <option value="">{t("InvolvePage.dialPlaceholder")}</option>
            {options.dialCodes.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            {...common}
            {...register("phone")}
          />
        </span>
      );
    } else {
      control = (
        <input
          type={field.type === "email" ? "email" : "text"}
          inputMode={
            field.type === "number" ? "numeric" : field.type === "email" ? "email" : "text"
          }
          autoComplete={AUTOCOMPLETE[name] ?? "off"}
          {...common}
          {...register(name)}
        />
      );
    }
    const message = err(name);
    return (
      <div key={name} className={field.type === "area" ? "col-span-full" : undefined}>
        <label htmlFor={`${id}-${name}`} className={label}>
          {t(`GetInvolved.f.${name}`)}
          {required(field.required)}
        </label>
        {control}
        {hintText ? (
          <span id={`${id}-${name}-hint`} className={hint}>
            {hintText}
          </span>
        ) : null}
        {message ? (
          <span className="mt-1 block">
            <FieldError id={errId(name)}>{message}</FieldError>
          </span>
        ) : null}
      </div>
    );
  };

  const stateField = member ? (
    <div key="state">
      <label htmlFor={`${id}-state`} className={label}>
        {states ? `${states.label}${required(true)}` : t("InvolvePage.stateLabel")}
      </label>
      {states ? (
        <select
          id={`${id}-state`}
          autoComplete="address-level1"
          aria-invalid={errors.state ? true : undefined}
          aria-describedby={describedBy("state")}
          className={fieldClass(Boolean(errors.state))}
          {...register("state")}
        >
          <option value="">{t("InvolvePage.choose")}</option>
          {states.list.map((s) => (
            <option key={s} value={s} lang="en">
              {s}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={`${id}-state`}
          type="text"
          autoComplete="address-level1"
          aria-describedby={`${id}-state-hint`}
          className={fieldClass(false)}
          {...register("state")}
        />
      )}
      {states ? null : (
        <span id={`${id}-state-hint`} className={hint}>
          {t("InvolvePage.hintOptional")}
        </span>
      )}
      {err("state") ? (
        <span className="mt-1 block">
          <FieldError id={errId("state")}>{err("state")}</FieldError>
        </span>
      ) : null}
    </div>
  ) : null;

  const selectLabel = "grid content-start gap-1.5 text-sm leading-[1.3] font-semibold text-ink";

  return (
    <>
      <div className="mb-3.5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="m-0 mb-1 font-display text-[32px] leading-[1.1] font-semibold text-forest">
            {t(`InvolvePage.routes.${route.key}.title`)}
          </h2>
          <p className="m-0 text-[15px] leading-[1.55] text-muted">
            {t(`InvolvePage.routes.${route.key}.intro`)}
          </p>
        </div>
        {member ? <FormLanguageSwitch /> : null}
      </div>

      <form onSubmit={onSubmit} noValidate className="relative grid gap-4">
        {member ? (
          <fieldset className="m-0 border border-gold-border bg-cream-soft px-[18px] py-4">
            <legend className="px-1.5 text-[15px] leading-none font-bold text-forest">
              {t("GetInvolved.whoTitle")}
            </legend>
            <ul className="mt-1.5 mb-3 list-disc pl-5 text-[14.5px] leading-[1.7] text-body">
              {[1, 2, 3, 4, 5].map((n) => (
                <li key={n}>{t(`GetInvolved.cats${n}`)}</li>
              ))}
            </ul>
            <label className="flex items-start gap-2.5 max-nav:min-h-11 text-[14.5px] leading-[1.45] font-semibold text-forest">
              <input
                type="checkbox"
                aria-invalid={errors.eligible ? true : undefined}
                aria-describedby={describedBy("eligible")}
                className="mt-[3px] size-[18px] flex-none accent-action"
                {...register("eligible")}
              />
              {t("GetInvolved.eligibleLabel")}
            </label>
            <p className="m-0 mt-2 text-xs leading-[1.4] font-medium text-desc">
              {t("GetInvolved.eligSource")}
            </p>
            {err("eligible") ? (
              <p className="m-0 mt-1.5">
                <FieldError id={errId("eligible")}>{err("eligible")}</FieldError>
              </p>
            ) : null}
          </fieldset>
        ) : null}

        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] gap-3.5">
          {route.fields.flatMap((f) =>
            f.name === "country" && stateField ? [renderField(f), stateField] : [renderField(f)],
          )}
        </div>

        {member ? (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-3.5">
            <label className={selectLabel}>
              <span>{t("GetInvolved.regionLabel")} *</span>
              <select
                aria-invalid={errors.region ? true : undefined}
                aria-describedby={describedBy("region")}
                className={fieldClass(Boolean(errors.region))}
                {...register("region", { onChange: () => setValue("province", "") })}
              >
                <option value="">{t("GetInvolved.selectRegion")}</option>
                {regionOptions.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {pickText(r.name, locale)}
                  </option>
                ))}
              </select>
              {err("region") ? <FieldError id={errId("region")}>{err("region")}</FieldError> : null}
            </label>
            <label className={selectLabel}>
              <span>{t("GetInvolved.provinceLabel")} *</span>
              <select
                disabled={!region}
                aria-invalid={errors.province ? true : undefined}
                aria-describedby={cx(`${id}-province-help`, errors.province && errId("province"))}
                className={cx(fieldClass(Boolean(errors.province)), "disabled:bg-cream-soft")}
                {...register("province")}
              >
                <option value="">
                  {region ? t("GetInvolved.selectProvince") : t("GetInvolved.pickRegionFirst")}
                </option>
                {provinceOptions.map((p) => (
                  <option key={p.slug} value={p.slug} lang="en">
                    {p.name.en}
                    {country && p.country !== country ? ` (${p.country})` : ""}
                  </option>
                ))}
              </select>
              {err("province") ? (
                <FieldError id={errId("province")}>{err("province")}</FieldError>
              ) : null}
              <span
                id={`${id}-province-help`}
                className="text-[12.5px] leading-normal font-normal text-desc max-nav:text-base"
              >
                {t("GetInvolved.provinceHelp")}
              </span>
            </label>
          </div>
        ) : null}

        {member ? (
          <p className="m-0 border border-sage-line bg-mint px-3.5 py-3 text-sm leading-[1.55] font-semibold text-forest">
            {t("GetInvolved.heldThrough")}
          </p>
        ) : null}

        <Honeypot field={register("website")} />

        <div>
          <label className="flex items-start gap-2.5 max-nav:min-h-11 text-[13.5px] leading-[1.55] text-body">
            <input
              type="checkbox"
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={describedBy("consent")}
              className="mt-[3px] size-[18px] flex-none accent-action"
              {...register("consent")}
            />
            <span>
              {t("GetInvolved.consent")} <PrivacyLink>{t("GetInvolved.privacy")}</PrivacyLink>.
            </span>
          </label>
          {err("consent") ? (
            <p className="m-0 mt-2">
              <FieldError id={errId("consent")}>{err("consent")}</FieldError>
            </p>
          ) : null}
        </div>

        {isSubmitted && hasErrors ? (
          <p role="alert" className="m-0 text-[13.5px] leading-[1.4] font-semibold text-error">
            {t("GetInvolved.err.top")}
          </p>
        ) : null}
        {failed ? <ServiceFallback email={options.helpdesk} /> : null}

        <div className="flex flex-wrap items-center gap-3.5">
          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer rounded-[5px] border-0 bg-action px-6 py-[15px] text-[15.5px] leading-none font-semibold text-white hover:bg-forest disabled:cursor-wait disabled:opacity-80"
          >
            {t(`InvolvePage.routes.${route.key}.submit`)}
          </button>
          <span className="text-[12.5px] leading-[1.4] font-medium text-desc">
            {t("GetInvolved.noPay")}
          </span>
        </div>
      </form>
    </>
  );
}

/**
 * The reference's English / മലയാളം pill on the membership form. It switched only the form's
 * language; here it opens the same page in the other language, keeping the query.
 */
function FormLanguageSwitch() {
  const t = useTranslations("Shell");
  const locale = useLocale();
  const pathname = usePathname();
  const query = useQuery();
  const search = query?.toString();
  return (
    <span
      role="group"
      aria-label={t("language")}
      className="inline-flex gap-[3px] rounded-full bg-toggle-bg p-[3px]"
    >
      {routing.locales.map((l) => {
        const on = l === locale;
        return (
          <a
            key={l}
            href={`${localePath(l, pathname)}${search ? `?${search}` : ""}`}
            lang={l}
            hrefLang={l}
            aria-current={on ? "true" : undefined}
            className={cx(
              "rounded-full px-3 py-[7px] text-[12.5px] leading-none font-semibold no-underline max-nav:py-4",
              on ? "bg-forest text-white hover:text-white" : "text-forest hover:text-forest",
              l === "ml" && "mlw-host font-ml",
            )}
          >
            {l === "en" ? (
              t("english")
            ) : (
              <MlWord text={t("malayalam")} weight={600} size={12.5} lineHeight={1} />
            )}
          </a>
        );
      })}
    </span>
  );
}
