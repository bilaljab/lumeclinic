import type { LocalizedText } from "@/data/types";

/**
 * Central brand configuration (PRD §14 / Tech Stack §19). Swapping this file
 * plus globals.css tokens and data/*.ts re-skins the template for a new
 * clinic. Never hardcode these values inside a component.
 */
export const siteConfig = {
  brandName: "LUMÉ",
  tagline: {
    en: "Your skin. Reimagined.",
    ar: "بشرتك بمنظور جديد.",
  } satisfies LocalizedText,
  /** Hero headline, one entry per line. */
  heroHeadline: {
    en: ["Your skin.", "Reimagined."],
    ar: ["بشرتك", "بمنظور جديد."],
  },
  /** Says what this is and where, and carries the Skin, Science, Results narrative (PRD §6.2). */
  heroLede: {
    en: "Aesthetic medicine in Riyadh. We read your skin, explain the science, then show you the results.",
    ar: "طب تجميلي في الرياض. نقرأ بشرتك، نشرح لك العلم، ثم نُريك النتائج.",
  } satisfies LocalizedText,
  /** Film and its first frame (scripts/generate-hero-film.py). Face on the right, empty space on the left. */
  heroMedia: { poster: "/images/hero/hero-light.jpg", film: "/videos/hero-light.mp4" },
  /** The page <meta description>, also used for link previews. */
  metaDescription: {
    en: "LUMÉ is a premium aesthetic clinic in Riyadh offering personalized skin consultations and honest, results-focused treatment plans.",
    ar: "⁦LUMÉ⁩ عيادة تجميل راقية في الرياض تقدّم استشارات جلدية شخصية وخطط علاج واضحة تركّز على النتائج الحقيقية.",
  } satisfies LocalizedText,
  logo: {
    wordmark: "LUMÉ",
  },
  contact: {
    // Fictional demo numbers — LUMÉ is not a real clinic (see CLAUDE.md).
    whatsappNumber: "966501234567",
    phoneDisplay: "+966 50 123 4567",
    phoneHref: "tel:+966501234567",
    email: "hello@lume-clinic.example",
  },
  location: {
    addressLine: {
      en: "Olaya Street, Al Olaya District, Riyadh",
      ar: "شارع العليا، حي العليا، الرياض",
    } satisfies LocalizedText,
    hours: {
      en: ["Saturday to Thursday, 10:00 to 21:00", "Friday, 16:00 to 21:00"],
      ar: ["السبت إلى الخميس، 10:00 إلى 21:00", "الجمعة، 16:00 إلى 21:00"],
    },
  },
  social: {
    instagram: "https://instagram.com/lume.clinic",
    tiktok: "https://tiktok.com/@lume.clinic",
  },
  consultation: { minutes: 30, feeSar: 250 },
  finalCta: {
    image: "/images/brand/footer-closing.jpg",
    headline: {
      en: "Ready to reimagine your skin?",
      ar: "هل أنت مستعدة لنظرة جديدة إلى بشرتك؟",
    },
    sub: {
      en: "Start with a consultation. No pressure, just a plan.",
      ar: "ابدئي باستشارة. بلا ضغط، فقط خطة واضحة.",
    },
  } satisfies { image: string; headline: LocalizedText; sub: LocalizedText },
  fictionalContentDisclaimer: {
    en: "LUMÉ is a fictional brand created for portfolio purposes. Doctors, results, testimonials, prices and medical details shown are not real.",
    ar: "⁦LUMÉ⁩ علامة تجارية افتراضية أُنشئت لأغراض العرض، والأطباء والنتائج والآراء والأسعار والمعلومات الطبية الظاهرة هنا غير حقيقية.",
  } satisfies LocalizedText,
  locales: ["en", "ar"] as const,
  defaultLocale: "en" as const,
} as const;

export type SiteConfig = typeof siteConfig;
