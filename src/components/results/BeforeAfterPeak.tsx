import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { BookingIntentCta } from "@/components/booking/BookingIntentCta";
import { peakResult } from "@/data/results";
import { treatments } from "@/data/treatments";
import { doctors } from "@/data/doctors";
import type { LocalizedText } from "@/data/types";
import { PeakLight } from "./PeakLight";

/**
 * The page's one loud moment. The face from the hero returns with the
 * condition the treatment addresses. Each session is one pass of light across
 * it, and each pass leaves the pigment lighter, so the picture always agrees
 * with the rail beneath it. Runs in both scroll directions.
 *
 * Layers: two aligned photographs that cross-fade in CSS (works with no WebGL,
 * and holds a static split under reduced motion), then PeakLight's canvas
 * painting the whole picture, with refraction and light.
 */
export async function BeforeAfterPeak({ lang }: { lang: keyof LocalizedText }) {
  const t = await getTranslations({ locale: lang, namespace: "results" });
  const cta = await getTranslations({ locale: lang, namespace: "cta" });
  const a11y = await getTranslations({ locale: lang, namespace: "a11y" });

  const treatment = treatments.find((tr) => tr.slug === peakResult.treatmentSlug);
  const doctor = doctors.find((d) => d.slug === peakResult.doctorSlug);
  if (!treatment || !doctor) return null;

  const media = "object-cover object-[46%_40%] wide:object-[0%_40%]";

  return (
    <section id="results" className="peak relative h-[260svh] motion-reduce:h-auto">
      <div className="sticky top-0 isolate flex h-svh flex-col justify-end overflow-hidden motion-reduce:relative">
        <div className="peak-media absolute inset-x-0 top-0 -z-10 h-[64svh] [@media(max-height:700px)]:h-[54svh] lg:h-full! short:start-auto short:end-0 short:h-[72svh]! short:w-[72%] short:dissolve">
          <div className="mirror-rtl absolute inset-0">
            <Image src={peakResult.beforeImage} alt={`${treatment.name[lang]}: ${a11y("beforeLabel")}`} fill sizes="100vw" className={media} />
            <Image
              src={peakResult.afterImage}
              alt={`${treatment.name[lang]}: ${a11y("afterLabel")}`}
              fill
              sizes="100vw"
              className={`peak-after ${media}`}
            />
          </div>
          <div className="absolute inset-x-0 -bottom-px h-1/3 bg-gradient-to-t from-canvas to-transparent" />
          <PeakLight beforeSrc={peakResult.beforeImage} afterSrc={peakResult.afterImage} sessions={peakResult.sessions} />
        </div>

        <Container className="w-full pb-24 short:pb-20 lg:pb-10">
          <h2 className="max-w-[7ch] font-display short:max-w-none text-display-xl">{t("peakHeading")}</h2>
          <p className="mt-4 max-w-md text-body text-ink/85 short:mt-1 short:max-w-72 short:text-label lg:mt-6 lg:max-w-sm">
            {t("peakCaption", {
              treatment: treatment.name[lang],
              caption: t("caption", { sessions: peakResult.sessions, time: peakResult.timeframe[lang], doctor: doctor.name[lang] }),
            })}
          </p>
          <BookingIntentCta
            intent={{ treatmentSlug: treatment.slug, doctorSlug: doctor.slug }}
            className="mt-5 short:mt-2"
            aria-label={`${cta("bookTreatment")}: ${treatment.name[lang]}`}
          >
            {cta("bookTreatment")}
          </BookingIntentCta>

          <div className="mt-6 short:mt-3 lg:mt-10">
            <div aria-hidden className="relative h-px bg-ink/25">
              <div className="peak-rail absolute inset-x-0 -top-px h-[3px] bg-accent" />
            </div>
            <div className="mt-3 flex justify-between text-label short:mt-1">
              <span>{a11y("beforeLabel")}</span>
              {Array.from({ length: peakResult.sessions }, (_, i) => (
                <span key={i} className="hidden text-ink/85 sm:inline">
                  {t("sessionNumber", { n: i + 1 })}
                </span>
              ))}
              <span>{t("afterTime", { time: peakResult.timeframe[lang] })}</span>
            </div>
            <p className="mt-3 text-label text-neutral short:mt-0">{t("simulated")}</p>
          </div>
        </Container>
      </div>
    </section>
  );
}
