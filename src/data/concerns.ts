import type { Concern, LocalizedText, Treatment } from "./types";

/**
 * The words a visitor would use for what bothers them (PRD §6.4). The index
 * filter and the booking form share these, so one treatment never carries two
 * different labels.
 */
export type ConcernGroup = "dullness" | "acne" | "dark-spots" | "fine-lines" | "body";

export const concernGroups: Record<ConcernGroup, Concern[]> = {
  dullness: ["glow", "hydration"],
  acne: ["acne"],
  "dark-spots": ["pigmentation"],
  "fine-lines": ["fine-lines", "rejuvenation"],
  body: ["contouring"],
};

export const concernGroupLabels: Record<ConcernGroup, LocalizedText> = {
  dullness: { en: "Dull or dry skin", ar: "بشرة باهتة أو جافة" },
  acne: { en: "Acne and marks", ar: "حب الشباب وآثاره" },
  "dark-spots": { en: "Dark spots", ar: "البقع الداكنة" },
  "fine-lines": { en: "Fine lines", ar: "الخطوط الدقيقة" },
  body: { en: "Body shape", ar: "شكل الجسم" },
};

export const concernGroupOrder: ConcernGroup[] = ["dullness", "acne", "dark-spots", "fine-lines", "body"];

/** A treatment lists its concerns strongest first; the first one names it. */
export function primaryGroup(treatment: Treatment): ConcernGroup {
  return concernGroupOrder.find((group) => concernGroups[group].includes(treatment.concerns[0])) ?? concernGroupOrder[0];
}

/** Treatments for a concern, the ones made for it before the ones that merely help. */
export function treatmentsFor(group: ConcernGroup, treatments: Treatment[]) {
  const rank = (tr: Treatment) => tr.concerns.findIndex((c) => concernGroups[group].includes(c));
  return treatments.filter((tr) => rank(tr) >= 0).sort((a, b) => rank(a) - rank(b));
}

/** Doctors' spoken languages (Doctor.languages holds plain English strings). */
export const languageLabels: Record<string, LocalizedText> = {
  Arabic: { en: "Arabic", ar: "العربية" },
  English: { en: "English", ar: "الإنجليزية" },
  French: { en: "French", ar: "الفرنسية" },
};
