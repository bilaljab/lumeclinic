import { getTranslations } from "next-intl/server";
import { Plus } from "lucide-react";
import { EditorialLink } from "@/components/ui/Link";
import { Section } from "@/components/ui/Section";
import { faq } from "@/data/faq";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import type { LocalizedText } from "@/data/types";

/** The questions that stop someone booking, answered right before the form. Native disclosure, no script. */
export async function Faq({ lang }: { lang: keyof LocalizedText }) {
  const t = await getTranslations({ locale: lang, namespace: "faq" });
  const cta = await getTranslations({ locale: lang, namespace: "cta" });

  return (
    <Section id="faq">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[5fr_7fr]">
        <div>
          <h2 className="font-display text-display-l">{t("heading")}</h2>
          <EditorialLink href={buildWhatsAppLink(lang)} external className="mt-6 inline-block">
            {cta("viewDetails")}
          </EditorialLink>
        </div>
        <div className="border-b border-ink/20">
          {faq.map((item, i) => (
            <details key={item.question.en} open={i === 0} className="group border-t border-ink/20">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-body-l font-medium transition-colors duration-200 hover:text-accent [&::-webkit-details-marker]:hidden">
                {item.question[lang]}
                <Plus aria-hidden size={22} strokeWidth={1.25} className="mt-1.5 shrink-0 transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="max-w-prose pb-7 text-body text-ink/85">{item.answer[lang]}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
