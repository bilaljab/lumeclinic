import type { LocalizedText } from "./types";

export type BrandStatementBeat = {
  slug: "skin" | "science" | "results";
  label: LocalizedText;
  headline: LocalizedText;
  body: LocalizedText;
  image: string;
  /** object-position for the portrait crop */
  focus: string;
};

/** The Skin → Science → Results narrative (PRD §6.3). Each beat owns one photograph. */
export const brandStatementBeats: BrandStatementBeat[] = [
  {
    slug: "skin",
    label: { en: "Skin", ar: "البشرة" },
    headline: { en: "We start with what's there.", ar: "نبدأ بما هو موجود فعلاً." },
    body: {
      en: "Every plan opens with a real reading of your skin: barrier health, texture, pigment behavior. Not a menu of treatments.",
      ar: "تبدأ كل خطة بفحص حقيقي لبشرتك: صحة الحاجز والملمس والتصبغات، لا بقائمة علاجات جاهزة.",
    },
    image: "/images/results/peel-before.jpg",
    focus: "50% 40%",
  },
  {
    slug: "science",
    label: { en: "Science", ar: "العلم" },
    headline: { en: "Then the mechanism, explained.", ar: "ثم نشرح لك كيف يعمل." },
    body: {
      en: "You'll know what a treatment does before it's done to you: how it works, how long it takes, and who shouldn't have it.",
      ar: "ستعرفين كل شيء عن العلاج قبل أن يبدأ: كيف يعمل، وكم يستغرق، ومن لا يناسبها.",
    },
    image: "/images/brand/science.jpg",
    focus: "50% 50%",
  },
  {
    slug: "results",
    label: { en: "Results", ar: "النتائج" },
    headline: { en: "Shown, not promised.", ar: "نتائج تُرى، لا وعود." },
    body: {
      en: "Progress is measured against your own baseline and shown plainly, including how long it actually takes.",
      ar: "نقيس التقدم مقارنةً بحالة بشرتك في البداية، ونعرضه بوضوح مع المدة التي استغرقها فعلاً.",
    },
    // the same patch of skin the story opened on
    image: "/images/results/peel-after.jpg",
    focus: "50% 40%",
  },
];
