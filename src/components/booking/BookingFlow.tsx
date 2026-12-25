"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { zodResolver } from "@/lib/formResolver";
import { doctors } from "@/data/doctors";
import { treatments } from "@/data/treatments";
import { packages } from "@/data/packages";
import { concernGroupLabels, primaryGroup } from "@/data/concerns";
import type { LocalizedText } from "@/data/types";
import { bookingWhatsAppMessage, buildWhatsAppLink } from "@/lib/whatsapp";
import { useBookingIntent } from "./BookingIntentContext";
import {
  applyIntent,
  BOOKING_WINDOW_DAYS,
  bookingDefaults,
  bookingSchema,
  daysFromToday,
  stepFields,
  timesOfDay,
  type BookingFormValues,
  type BookingIntent,
} from "./schema";

const stepKeys = ["stepTreatment", "stepDoctor", "stepDate", "stepDetails"] as const;
const legendKeys = ["fieldTreatment", "fieldDoctor", "fieldDate", "fieldDetails"] as const;
const LAST_STEP = stepFields.length - 1;
const dateLocale = { en: "en", ar: "ar-u-nu-latn-ca-gregory" };

const performs = (doctorSlug: string, treatmentSlug: string) =>
  doctors.some((d) => d.slug === doctorSlug && d.treatmentSlugs.includes(treatmentSlug));

function formatDay(day: string, lang: keyof LocalizedText, options: Intl.DateTimeFormatOptions) {
  return new Date(`${day}T00:00`).toLocaleDateString(dateLocale[lang], options);
}

const inputClass =
  "w-full rounded-sm border border-neutral/60 bg-canvas px-4 py-3 text-body transition-colors duration-200 hover:border-ink aria-invalid:border-accent";

function Field({ label, error, id, className, ...props }: ComponentProps<"input"> & { label: string; error?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-body">
        {label}
      </label>
      <input id={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={inputClass} {...props} />
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-label text-accent">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Option({ children, className, ...input }: ComponentProps<"input"> & { children: ReactNode }) {
  return (
    <label
      className={cn(
        "flex min-h-12 cursor-pointer items-center gap-4 rounded-sm border border-border px-4 py-2.5 text-body transition-colors duration-200 hover:border-ink",
        "has-checked:border-accent has-checked:bg-accent has-checked:text-canvas has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
        className,
      )}
    >
      <input type="radio" className="sr-only" {...input} />
      {children}
    </label>
  );
}

/** PRD §6, §13, §17. Mock booking flow: Treatment, Doctor, Date, Details, Confirmation. No backend. */
export function BookingFlow() {
  const lang = useLocale() as keyof LocalizedText;
  const t = useTranslations("booking");
  const cta = useTranslations("cta");
  const { intent } = useBookingIntent();

  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [submitted, setSubmitted] = useState<BookingFormValues | null>(null);
  const [appliedIntent, setAppliedIntent] = useState<BookingIntent | null>(null);
  const panelRef = useRef<HTMLFieldSetElement>(null);
  const confirmRef = useRef<HTMLHeadingElement>(null);

  const {
    register,
    handleSubmit,
    trigger,
    control,
    getValues,
    setValue,
    reset,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: bookingDefaults,
    mode: "onTouched",
  });
  const values = useWatch({ control }) as BookingFormValues;

  // Every booking button on the page records an intent. Each press reopens the
  // form at the first question still unanswered; no other answer is touched.
  if (intent && intent !== appliedIntent) {
    const { step: next } = applyIntent(values, reached, intent, performs);
    setAppliedIntent(intent);
    setStep(next);
    setReached((r) => Math.max(r, next));
    setSubmitted(null);
  }
  useEffect(() => {
    if (!intent) return;
    const { values: next } = applyIntent(getValues(), 0, intent, performs);
    setValue("treatmentSlug", next.treatmentSlug);
    setValue("doctorSlug", next.doctorSlug);
    setValue("packageSlug", next.packageSlug);
  }, [intent, getValues, setValue]);

  useEffect(() => {
    if (submitted) confirmRef.current?.focus();
  }, [submitted]);

  const shown = submitted ?? values;
  const treatment = treatments.find((tr) => tr.slug === shown.treatmentSlug);
  const doctor = doctors.find((d) => d.slug === shown.doctorSlug);
  const pkg = packages.find((p) => p.slug === shown.packageSlug);
  const wanted = pkg?.treatmentSlugs ?? (treatment ? [treatment.slug] : []);
  const recommended = doctors.filter((d) => wanted.some((slug) => d.treatmentSlugs.includes(slug)));
  // carried over from a button or an earlier step, and not the question on screen
  const chosen = [step > 0 ? (pkg ?? treatment)?.name[lang] : undefined, step !== 1 ? doctor?.name[lang] : undefined].filter(
    (name) => name !== undefined,
  );
  const answers = [
    pkg?.name[lang] ?? treatment?.name[lang] ?? t("notSure"),
    doctor?.name[lang] ?? t("noPreference"),
    values.date && !errors.date ? formatDay(values.date, lang, { day: "numeric", month: "long" }) : "",
    "",
  ];

  function goTo(next: number) {
    setStep(next);
    setReached((r) => Math.max(r, next));
    // the previous step's controls are gone, so hand focus to the new question
    requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < LAST_STEP) {
      if (await trigger(stepFields[step], { shouldFocus: true })) goTo(step + 1);
      return;
    }
    await handleSubmit((sent) => {
      setSubmitted(sent);
      // the next request starts clean, but nobody should have to retype their own details
      reset({ ...bookingDefaults, name: sent.name, phone: sent.phone, email: sent.email });
      setReached(0);
    }, (invalid: FieldErrors<BookingFormValues>) => {
      const first = stepFields.findIndex((fields) => fields.some((field) => invalid[field]));
      if (first >= 0 && first < LAST_STEP) goTo(first);
    })(event);
  }

  if (submitted) {
    const summary = [
      pkg ? [t("stepPackage"), pkg.name[lang]] : null,
      pkg ? null : [t("stepTreatment"), answers[0]],
      [t("stepDoctor"), answers[1]],
      [t("stepDate"), formatDay(submitted.date, lang, { dateStyle: "long" })],
      [t("fieldTime"), t(`time.${submitted.time || "any"}`)],
      [t("fieldName"), submitted.name],
    ].filter((row): row is string[] => row !== null);

    return (
      <div>
        <h4 ref={confirmRef} tabIndex={-1} className="font-display text-display-l outline-none">
          {t("confirmTitle")}
        </h4>
        <p className="mt-4 max-w-md text-body text-ink/85">{t("confirmBody")}</p>
        <dl className="mt-8 divide-y divide-border border-y border-border text-body">
          {[...summary, [t("fieldPhone"), submitted.phone]].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6 py-3">
              <dt className="text-neutral">{label}</dt>
              <dd className="text-end">
                <bdi>{value}</bdi>
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href={buildWhatsAppLink(lang, bookingWhatsAppMessage(summary))} external>
            {cta("whatsapp")}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setSubmitted(null);
              goTo(0);
            }}
          >
            {t("newRequest")}
          </Button>
        </div>
      </div>
    );
  }

  const nextDays = Array.from({ length: 6 }, (_, i) => daysFromToday(i + 1));

  return (
    <form onSubmit={onSubmit} noValidate>
      <p className="sr-only" role="status">
        {t("stepIndicator", { current: step + 1, total: stepKeys.length, name: t(stepKeys[step]) })}
      </p>
      <ol className="grid grid-cols-4 gap-2">
        {stepKeys.map((key, i) => (
          <li key={key}>
            <button
              type="button"
              disabled={i > reached && !(i === 1 && doctor)}
              aria-current={i === step ? "step" : undefined}
              onClick={() => goTo(i)}
              className={cn(
                "flex h-full w-full flex-col items-start border-t-2 pt-3 pb-2 text-start transition-colors duration-200",
                i <= step ? "border-accent" : "border-border",
                i === step ? "text-accent" : "text-neutral enabled:hover:text-ink",
              )}
            >
              <span className="block text-label sm:text-body">{t(key)}</span>
              {i < reached || (i === 1 && doctor) || (i === 2 && answers[2]) ? (
                <span className="mt-0.5 hidden w-full truncate text-label text-neutral sm:block">{answers[i]}</span>
              ) : null}
            </button>
          </li>
        ))}
      </ol>

      <fieldset ref={panelRef} tabIndex={-1} className="mt-8 min-w-0 outline-none">
        <legend className="mb-5 text-body-l font-medium">{t(legendKeys[step])}</legend>

        {chosen.length > 0 ? (
          <p className="-mt-3 mb-5 text-body text-neutral">{t("chosenSoFar", { list: new Intl.ListFormat(lang).format(chosen) })}</p>
        ) : null}

        {step === 0 ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {/* picking a treatment by hand replaces a program chosen earlier */}
            {treatments.map((tr) => (
              <Option key={tr.slug} value={tr.slug} {...register("treatmentSlug", { onChange: () => setValue("packageSlug", "") })}>
                <span className="flex w-full flex-col">
                  {tr.name[lang]}
                  <span className="hidden text-label opacity-75 sm:block">{concernGroupLabels[primaryGroup(tr)][lang]}</span>
                </span>
              </Option>
            ))}
            <Option value="" {...register("treatmentSlug", { onChange: () => setValue("packageSlug", "") })}>
              {t("notSure")}
            </Option>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="grid gap-2">
            {[...recommended, ...doctors.filter((d) => !recommended.includes(d))].map((d) => (
              <Option key={d.slug} value={d.slug} {...register("doctorSlug")}>
                <Image src={d.portrait} alt="" width={56} height={56} className="h-14 w-14 shrink-0 object-cover object-top" />
                <span className="flex flex-col">
                  {d.name[lang]}
                  <span className="text-label opacity-75">{d.specialty[lang]}</span>
                </span>
                {recommended.includes(d) ? <span className="ms-auto max-w-[9rem] text-end text-label">{t("doctorMatch")}</span> : null}
              </Option>
            ))}
            <Option value="" {...register("doctorSlug")}>
              {t("noPreference")}
            </Option>
          </div>
        ) : null}

        {step === 2 ? (
          <>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {nextDays.map((day) => (
                <button
                  key={day}
                  type="button"
                  aria-pressed={values.date === day}
                  onClick={() => setValue("date", day, { shouldValidate: true })}
                  className="flex flex-col items-center rounded-sm border border-border py-3 transition-colors duration-200 hover:border-ink aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-canvas"
                >
                  <span className="text-label">{formatDay(day, lang, { weekday: "short" })}</span>
                  <span className="font-display text-display-m">{formatDay(day, lang, { day: "numeric" })}</span>
                  <span className="text-label">{formatDay(day, lang, { month: "short" })}</span>
                </button>
              ))}
            </div>
            <Field
              id="date"
              type="date"
              label={t("otherDate")}
              error={errors.date ? t("errorDate", { days: BOOKING_WINDOW_DAYS }) : undefined}
              className="mt-6 max-w-xs"
              min={daysFromToday(0)}
              max={daysFromToday(BOOKING_WINDOW_DAYS)}
              {...register("date")}
            />
            <div role="radiogroup" aria-labelledby="time-label" className="mt-6">
              <p id="time-label" className="mb-2 text-body">
                {t("fieldTime")}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {timesOfDay.map((time) => (
                  <Option key={time} value={time} {...register("time")}>
                    {t(`time.${time || "any"}`)}
                  </Option>
                ))}
              </div>
            </div>
          </>
        ) : null}

        {step === 3 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="name"
              autoComplete="name"
              required
              label={t("fieldName")}
              error={errors.name ? t("errorRequired") : undefined}
              className="sm:col-span-2"
              {...register("name")}
            />
            <Field
              id="phone"
              type="tel"
              autoComplete="tel"
              required
              dir="ltr"
              label={t("fieldPhone")}
              error={errors.phone ? t("errorPhone") : undefined}
              {...register("phone")}
            />
            <Field
              id="email"
              type="email"
              autoComplete="email"
              dir="ltr"
              label={t("fieldEmail")}
              error={errors.email ? t("errorEmail") : undefined}
              {...register("email")}
            />
            <div className="sm:col-span-2">
              <label htmlFor="notes" className="mb-2 block text-body">
                {t("fieldNotes")}
              </label>
              <textarea id="notes" rows={3} maxLength={500} className={inputClass} {...register("notes")} />
            </div>
          </div>
        ) : null}
      </fieldset>

      <div className="mt-8 flex gap-3">
        <Button type="submit">{step < LAST_STEP ? t("next") : t("submit")}</Button>
        {step > 0 ? (
          <Button variant="secondary" onClick={() => goTo(step - 1)}>
            {t("back")}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
