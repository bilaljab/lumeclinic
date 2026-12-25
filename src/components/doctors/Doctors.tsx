import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { EditorialLink } from "@/components/ui/Link";
import { Section } from "@/components/ui/Section";
import { BookingIntentCta } from "@/components/booking/BookingIntentCta";
import { buildWhatsAppLink, doctorWhatsAppMessage } from "@/lib/whatsapp";
import { doctors } from "@/data/doctors";
import { languageLabels } from "@/data/concerns";
import type { LocalizedText } from "@/data/types";

/** PRD §6.7: the people, all at once. Choosing a doctor means comparing them, so none is hidden behind a carousel. */
export async function Doctors({ lang }: { lang: keyof LocalizedText }) {
  const t = await getTranslations({ locale: lang, namespace: "doctors" });
  const cta = await getTranslations({ locale: lang, namespace: "cta" });
  const list = new Intl.ListFormat(lang);

  return (
    <Section id="doctors">
      <h2 className="font-display text-display-l">{t("heading")}</h2>

      <div className="mt-12 grid gap-x-2 gap-y-14 lg:grid-cols-3">
        {doctors.map((doctor) => (
          <article key={doctor.slug} className="grid grid-cols-[7rem_1fr] gap-x-5 sm:grid-cols-[2fr_3fr] sm:gap-x-8 lg:flex lg:flex-col">
            <div className="relative aspect-[4/5] self-start bg-plate sm:row-span-2 lg:w-full">
              <Image
                src={doctor.portrait}
                alt={doctor.name[lang]}
                fill
                sizes="(min-width: 1024px) 33vw, 40vw"
                className="object-cover object-top"
              />
            </div>
            <div className="self-center sm:self-end lg:self-start lg:pt-6">
              <h3 className="font-display text-display-m">{doctor.name[lang]}</h3>
              <p className="mt-1 text-body text-accent">{doctor.specialty[lang]}</p>
              <p className="mt-1 text-body text-neutral">{doctor.credential[lang]}</p>
            </div>
            <div className="col-span-full flex flex-1 flex-col items-start pt-4 sm:col-span-1 sm:col-start-2 lg:pe-8">
              <p className="text-body text-ink/85">{doctor.bio[lang]}</p>
              <ul className="mt-4 mb-6 space-y-1 text-body text-neutral">
                <li>{t("experienceLabel", { years: doctor.experienceYears })}</li>
                {doctor.expertiseAreas.map((area) => (
                  <li key={area.en}>{area[lang]}</li>
                ))}
                <li>{t("languagesLabel", { list: list.format(doctor.languages.map((l) => languageLabels[l]?.[lang] ?? l)) })}</li>
              </ul>
              <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3">
                <BookingIntentCta intent={{ doctorSlug: doctor.slug }}>{cta("bookWith", { name: doctor.name[lang] })}</BookingIntentCta>
                <EditorialLink
                  href={buildWhatsAppLink(lang, doctorWhatsAppMessage(doctor.name))}
                  external
                  aria-label={`${cta("whatsapp")}: ${doctor.name[lang]}`}
                >
                  {cta("whatsappShort")}
                </EditorialLink>
              </div>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
