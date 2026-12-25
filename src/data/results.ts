import type { Result } from "./types";

/**
 * Every pair is cut from one frame of the hero film: "after" is the frame,
 * "before" is the same pixels with the condition painted in
 * (scripts/generate-results.py). Fictional demo content, see
 * siteConfig.fictionalContentDisclaimer. A real clinic swaps in its own
 * consented photography here.
 */

/** The scroll-driven peak (BeforeAfterPeak.tsx). Landscape 16:9, face to the right of frame. */
export const peakResult: Result = {
  slug: "pigmentation-6-weeks",
  treatmentSlug: "luminous-pigmentation-correction",
  doctorSlug: "layla-al-faisal",
  beforeImage: "/images/results/pigment-before.jpg",
  afterImage: "/images/results/pigment-after.jpg",
  sessions: 4,
  timeframe: { en: "6 weeks", ar: "6 أسابيع" },
};

/** Drag-to-compare pairs (BeforeAfter.tsx), landscape 4:3. `timeframe` follows "over" / "خلال", so Arabic takes the genitive. */
export const results: Result[] = [
  {
    slug: "line-relax-2-weeks",
    treatmentSlug: "line-relax",
    doctorSlug: "noor-al-sabhan",
    beforeImage: "/images/results/lines-before.jpg",
    afterImage: "/images/results/lines-after.jpg",
    sessions: 1,
    timeframe: { en: "2 weeks", ar: "أسبوعين" },
  },
];
