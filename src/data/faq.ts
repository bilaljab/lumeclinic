import { siteConfig } from "@/config/site";
import type { LocalizedText } from "./types";

const { minutes, feeSar } = siteConfig.consultation;

/** What people ask before they book. Fictional demo content, see siteConfig.fictionalContentDisclaimer. */
export const faq: { question: LocalizedText; answer: LocalizedText }[] = [
  {
    question: { en: "What happens at the consultation, and what does it cost?", ar: "ماذا يحدث في الاستشارة، وكم تكلفتها؟" },
    answer: {
      en: `You spend ${minutes} minutes with the doctor, not a coordinator. It includes a skin analysis and a written plan with prices. The fee is SAR ${feeSar}, taken off your first treatment if you go ahead.`,
      ar: `تقضين ${minutes} دقيقة مع الطبيب نفسه، وتشمل الاستشارة تحليل البشرة وخطة مكتوبة بالأسعار. الرسوم ${feeSar} ريالاً، وتُخصم من أول علاج إذا قررتِ المتابعة.`,
    },
  },
  {
    question: { en: "Can I see a woman doctor?", ar: "هل يمكنني اختيار طبيبة؟" },
    answer: {
      en: "Yes. Choose Dr. Layla or Dr. Noor when you book. Every treatment room is private, and you can ask for women-only staff in the notes.",
      ar: "نعم، اختاري د. ليلى أو د. نور عند الحجز. جميع غرف العلاج خاصة، ويمكنك طلب طاقم نسائي بالكامل في خانة الملاحظات.",
    },
  },
  {
    question: { en: "Are laser and peels safe for darker skin?", ar: "هل الليزر والتقشير آمنان للبشرة الداكنة؟" },
    answer: {
      en: "They can be, with the right settings. Deeper skin marks more easily, so the doctor tests a small patch first and works at a lower intensity over more sessions.",
      ar: "نعم، بالإعدادات المناسبة. البشرة الداكنة أكثر عرضة للتصبغ بعد العلاج، لذلك يبدأ الطبيب باختبار مساحة صغيرة، ثم يعمل بشدة أقل على عدد أكبر من الجلسات.",
    },
  },
  {
    question: { en: "What if something doesn't look right afterwards?", ar: "ماذا لو لاحظتِ شيئاً غير طبيعي بعد العلاج؟" },
    answer: {
      en: "Your doctor explains the normal reactions and the warning signs before you agree to anything. If you are unsure at home, send a photo on WhatsApp during opening hours. For anything severe, go to the nearest emergency department.",
      ar: "يشرح لك الطبيب ردود الفعل الطبيعية وعلامات التحذير قبل أن توافقي على أي علاج. إذا ساورك شك في المنزل، أرسلي صورة عبر واتساب خلال ساعات العمل. وفي الحالات الشديدة توجهي إلى أقرب قسم طوارئ.",
    },
  },
  {
    question: { en: "Can I change or cancel my appointment?", ar: "هل يمكنني تغيير موعدي أو إلغاؤه؟" },
    answer: {
      en: "Yes, free of charge up to 24 hours before. A WhatsApp message is enough.",
      ar: "نعم، مجاناً حتى 24 ساعة قبل الموعد، وتكفي رسالة عبر واتساب.",
    },
  },
];
