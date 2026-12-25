import type { LocalizedText, Package } from "./types";

/** Said once for all of them, so each program lists only what sets it apart. */
export const programsIntro: LocalizedText = {
  en: "Each includes the consultation, a skin analysis and follow-up care. Treat it as a starting point: your doctor adjusts it to you.",
  ar: "يشمل كل برنامج الاستشارة وتحليل البشرة والمتابعة بعد العلاج، وهو نقطة بداية يعدّلها طبيبك بما يناسبك.",
};

export const packages: Package[] = [
  {
    slug: "the-lume-glow",
    name: { en: "The LUMÉ Glow", ar: "برنامج ⁦LUMÉ⁩ غلو" },
    description: {
      en: "For skin that looks tired. Hydration first, then a light peel once the barrier can take it.",
      ar: "للبشرة المتعبة: نبدأ بالترطيب، ثم تقشير خفيف حين يصبح حاجز البشرة جاهزاً له.",
    },
    sessions: 3,
    priceFrom: 2100,
    treatmentSlugs: ["hydraglow-facial", "radiant-peel"],
    image: "/images/packages/the-lume-glow.jpg",
  },
  {
    slug: "the-lume-renewal",
    name: { en: "The LUMÉ Renewal", ar: "برنامج ⁦LUMÉ⁩ رينوال" },
    description: {
      en: "For skin that has lost density or bounce, paced across sessions rather than rushed into one visit.",
      ar: "للبشرة التي فقدت كثافتها أو مرونتها، موزّع على عدة جلسات بدل ضغطه في زيارة واحدة.",
    },
    sessions: 4,
    priceFrom: 5200,
    treatmentSlugs: ["renewal-rejuvenation-therapy", "line-relax"],
    image: "/images/packages/the-lume-renewal.jpg",
  },
  {
    slug: "the-lume-contour",
    name: { en: "The LUMÉ Contour", ar: "برنامج ⁦LUMÉ⁩ كونتور" },
    description: {
      en: "For definition where exercise has stopped making a difference, refining the shape you already have.",
      ar: "لتحديد القوام حيث لم تعد التمارين تُحدث فرقاً، مع الحفاظ على شكل جسمك.",
    },
    sessions: 5,
    priceFrom: 8200,
    treatmentSlugs: ["contour-sculpt"],
    image: "/images/packages/the-lume-contour-form.jpg",
  },
];
