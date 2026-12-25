import type { Testimonial } from "./types";

/** Fictional demo content — see siteConfig.fictionalContentDisclaimer. */
export const testimonials: Testimonial[] = [
  {
    id: "t1",
    quote: {
      en: "They explained the science before touching my skin. That's what made me trust the result.",
      ar: "شرحوا لي كل شيء قبل أن يلمسوا بشرتي، ولهذا وثقت بالنتيجة.",
    },
    author: { en: "Reem", ar: "ريم" },
    age: 34,
    treatmentSlug: "radiant-peel",
  },
  {
    id: "t2",
    quote: {
      en: "Still looks like my face, just rested. Exactly what I asked for.",
      ar: "ما زال وجهي كما هو، لكنه بدا مرتاحاً. هذا بالضبط ما طلبته.",
    },
    author: { en: "Nouf", ar: "نوف" },
    age: 41,
    treatmentSlug: "line-relax",
  },
  {
    id: "t3",
    quote: {
      en: "The consultation alone felt more thorough than most full appointments elsewhere.",
      ar: "الاستشارة وحدها كانت أدق من مواعيد كاملة في أماكن أخرى.",
    },
    author: { en: "Haya", ar: "هيا" },
    age: 29,
  },
  {
    id: "t4",
    quote: {
      en: "They told me what I didn't need. Nobody tried to sell me more.",
      ar: "أخبروني بما لا أحتاجه، ولم يحاول أحد أن يبيعني المزيد.",
    },
    author: { en: "Sara", ar: "سارة" },
    age: 46,
    treatmentSlug: "renewal-rejuvenation-therapy",
  },
];
