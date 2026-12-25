import { siteConfig } from "@/config/site";
import type { LocalizedText } from "@/data/types";

/** Builds a wa.me deep link with a contextual, prefilled, locale-aware message. */
export function buildWhatsAppLink(
  locale: keyof LocalizedText,
  message?: LocalizedText,
): string {
  const text = message?.[locale];
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${siteConfig.contact.whatsappNumber}${query}`;
}

export function treatmentWhatsAppMessage(treatmentName: LocalizedText): LocalizedText {
  return {
    en: `Hi ${siteConfig.brandName}, I'd like to ask about ${treatmentName.en}.`,
    ar: `مرحباً ⁦${siteConfig.brandName}⁩، أود الاستفسار عن ${treatmentName.ar}.`,
  };
}

export function doctorWhatsAppMessage(doctorName: LocalizedText): LocalizedText {
  return {
    en: `Hi ${siteConfig.brandName}, I'd like to book a consultation with ${doctorName.en}.`,
    ar: `مرحباً ⁦${siteConfig.brandName}⁩، أود حجز استشارة مع ${doctorName.ar}.`,
  };
}

export function packageWhatsAppMessage(packageName: LocalizedText): LocalizedText {
  return {
    en: `Hi ${siteConfig.brandName}, I'd like to learn more about ${packageName.en}.`,
    ar: `مرحباً ⁦${siteConfig.brandName}⁩، أود معرفة المزيد عن ${packageName.ar}.`,
  };
}

/** The whole request, line by line, so the clinic can act on the message alone. Rows arrive already localized. */
export function bookingWhatsAppMessage(rows: string[][]): LocalizedText {
  const details = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  return {
    en: `Hi ${siteConfig.brandName}, I'd like to request a consultation.\n${details}`,
    ar: `مرحباً ⁦${siteConfig.brandName}⁩، أود طلب استشارة.\n${details}`,
  };
}
