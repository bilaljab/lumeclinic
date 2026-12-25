import { getTranslations } from "next-intl/server";
import { Section } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { testimonials } from "@/data/testimonials";
import { treatments } from "@/data/treatments";
import type { LocalizedText } from "@/data/types";

/** PRD §6.10: quiet register, no counters or urgency. One voice at full size, the others beneath it, all readable at once. */
export async function Trust({ lang }: { lang: keyof LocalizedText }) {
  const t = await getTranslations({ locale: lang, namespace: "trust" });
  const [open, close] = lang === "ar" ? ["«", "»"] : ["\u201c", "\u201d"];

  return (
    <Section id="trust" className="bg-plate">
      <h2 className="text-body-l font-medium">{t("heading")}</h2>
      <div className="mt-8 grid gap-x-12 gap-y-12 lg:mt-10 lg:grid-cols-3 lg:gap-y-20">
        {testimonials.map((quote, i) => {
          const treatment = treatments.find((tr) => tr.slug === quote.treatmentSlug);
          const who = { name: quote.author[lang], age: quote.age };
          return (
            <figure key={quote.id} className={cn(i === 0 && "lg:col-span-3 lg:text-center")}>
              <blockquote className={cn("font-display", i === 0 ? "mx-auto max-w-[20ch] text-display-xl" : "text-display-m")}>
                {open}
                {quote.quote[lang]}
                {close}
              </blockquote>
              <figcaption className={cn("text-body text-neutral", i === 0 ? "mt-8" : "mt-4")}>
                {treatment ? t("attribution", { ...who, treatment: treatment.name[lang] }) : t("attributionShort", who)}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </Section>
  );
}
