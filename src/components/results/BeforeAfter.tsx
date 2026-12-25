import { getTranslations } from "next-intl/server";
import { Section } from "@/components/ui/Section";
import { BookingIntentCta } from "@/components/booking/BookingIntentCta";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { results } from "@/data/results";
import { treatments } from "@/data/treatments";
import { doctors } from "@/data/doctors";
import type { LocalizedText } from "@/data/types";

/** PRD §6.6: the quiet proof after the peak. One close-up the visitor compares by hand, labelled as what it is. */
export async function BeforeAfter({ lang }: { lang: keyof LocalizedText }) {
  const t = await getTranslations({ locale: lang, namespace: "results" });
  const cta = await getTranslations({ locale: lang, namespace: "cta" });

  return (
    <Section id="results-gallery" className="on-dark bg-ink text-canvas">
      <h2 className="font-display text-display-l">{t("heading")}</h2>
      <p className="mt-5 max-w-lg text-body-l text-canvas/80">{t("subheading")}</p>

      <div className="mt-12 grid gap-20">
        {results.map((result) => {
          const treatment = treatments.find((tr) => tr.slug === result.treatmentSlug);
          const doctor = doctors.find((d) => d.slug === result.doctorSlug);
          if (!treatment || !doctor) return null;

          return (
            <article key={result.slug} className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[8fr_4fr]">
              <BeforeAfterSlider
                beforeSrc={result.beforeImage}
                afterSrc={result.afterImage}
                alt={treatment.name[lang]}
                sizes="(min-width: 1024px) 62vw, 100vw"
                className="aspect-[4/3]"
              />
              <div>
                <h3 className="font-display text-display-m">{treatment.name[lang]}</h3>
                <p className="mt-2 text-body text-canvas/80">
                  {t("caption", { sessions: result.sessions, time: result.timeframe[lang], doctor: doctor.name[lang] })}
                </p>
                <BookingIntentCta
                  intent={{ treatmentSlug: treatment.slug, doctorSlug: doctor.slug }}
                  variant="outline-light"
                  className="mt-5"
                  aria-label={`${cta("bookTreatment")}: ${treatment.name[lang]}`}
                >
                  {cta("bookTreatment")}
                </BookingIntentCta>
                <p className="mt-6 text-label text-canvas/70">{t("simulated")}</p>
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
