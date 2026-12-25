import { z } from "zod";

// zod probes for eval support by default, which the CSP (proxy.ts) blocks and reports
z.config({ jitless: true });

/** The visitor's own calendar day as yyyy-mm-dd, the format date inputs use. (toISOString would give the UTC day, wrong in Riyadh until 3am.) */
export function localDay(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Arabic keyboards type ٠-٩ or ۰-۹; store the same number either way. */
function latinDigits(value: string) {
  return value
    .trim()
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/** How far ahead a visitor can ask for. */
export const BOOKING_WINDOW_DAYS = 90;

export function daysFromToday(days: number) {
  const now = new Date();
  return localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
}

export const timesOfDay = ["", "morning", "afternoon", "evening"] as const;

/** Client-UX validation only — no backend consumes this. Re-validate server-side before any real API trusts this data. */
export const bookingSchema = z.object({
  treatmentSlug: z.string(),
  doctorSlug: z.string(),
  /** Carried from a Package CTA elsewhere on the page — display-only, no dedicated step/validation. */
  packageSlug: z.string(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((val) => val >= daysFromToday(0) && val <= daysFromToday(BOOKING_WINDOW_DAYS)),
  time: z.enum(timesOfDay),
  // two letters of any script: rejects "12" and "--", accepts سارة
  name: z.string().trim().regex(/\p{L}.*\p{L}/u),
  phone: z
    .string()
    .transform(latinDigits)
    .refine((val) => /^\+?[\d\s()-]+$/.test(val) && /^(?!(\d)\1+$)\d{8,15}$/.test(val.replace(/\D/g, ""))),
  email: z.union([z.literal(""), z.string().trim().email()]),
  notes: z.string().max(500),
});

export type BookingFormValues = z.infer<typeof bookingSchema>;

export const bookingDefaults: BookingFormValues = {
  treatmentSlug: "",
  doctorSlug: "",
  packageSlug: "",
  date: "",
  time: "",
  name: "",
  phone: "",
  email: "",
  notes: "",
};

/** Fields validated before each step advances. */
export const stepFields: (keyof BookingFormValues)[][] = [
  ["treatmentSlug"],
  ["doctorSlug"],
  ["date", "time"],
  ["name", "phone", "email"],
];

/** What one booking button names. Everything it leaves out stays as the visitor set it. */
export type BookingIntent = Partial<Pick<BookingFormValues, "treatmentSlug" | "doctorSlug" | "packageSlug">>;

/**
 * Merges a button press into the answers so far and says which question is
 * still open. When the doctor and the treatment don't go together (`performs`),
 * both are kept but the doctor question opens, whichever button came last.
 */
export function applyIntent(
  values: BookingFormValues,
  reached: number,
  intent: BookingIntent,
  performs: (doctorSlug: string, treatmentSlug: string) => boolean,
) {
  const next = { ...values, ...intent };
  // choosing a single treatment replaces a program chosen earlier
  if (intent.treatmentSlug && !intent.packageSlug) next.packageSlug = "";

  const treatmentDone = Boolean(next.treatmentSlug) || reached > 0;
  const doctorFits = !next.treatmentSlug || performs(next.doctorSlug, next.treatmentSlug);
  const doctorDone = next.doctorSlug ? doctorFits : reached > 1;
  const step = !treatmentDone ? 0 : !doctorDone ? 1 : !next.date ? 2 : 3;
  return { values: next, step };
}
