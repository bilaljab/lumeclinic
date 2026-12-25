import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { EditorialLink } from "@/components/ui/Link";
import { Section } from "@/components/ui/Section";
import { BookingIntentCta } from "@/components/booking/BookingIntentCta";
import { buildWhatsAppLink, packageWhatsAppMessage } from "@/lib/whatsapp";
import { packages, programsIntro } from "@/data/packages";
import { formatSar } from "@/lib/formatSar";
import { treatments } from "@/data/treatments";
import type { LocalizedText } from "@/data/types";

/** PRD §6.9: programs, not discount cards. Three rows built the same way so they can actually be compared. */
export async function Packages({ lang }: { lang: keyof LocalizedText }) {
  const t = await getTranslations({ locale: lang, namespace: "packages" });
  const cta = await getTranslations({ locale: lang, namespace: "cta" });
  const price = await getTranslations({ locale: lang, namespace: "price" });

  return (
    <Section id="packages">
      <h2 className="max-w-3xl font-display text-display-l">{t("heading")}</h2>
      <p className="mt-5 max-w-xl text-body-l text-ink/80">{programsIntro[lang]}</p>

      <div className="mt-12 lg:mt-16">
        {packages.map((pkg) => (
          <article
            key={pkg.slug}
            className="grid gap-x-10 gap-y-8 border-t border-ink/20 py-10 md:grid-cols-2 lg:grid-cols-[4fr_4fr_3fr] lg:py-12"
          >
            <div className="relative aspect-[2/1] bg-plate md:row-span-2 md:aspect-auto md:min-h-80 lg:row-span-1">
              <Image src={pkg.image} alt="" fill sizes="(min-width: 1024px) 36vw, (min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div>
              <h3 className="font-display text-display-l">{pkg.name[lang]}</h3>
              <p className="mt-4 max-w-md text-body-l text-ink/85">{pkg.description[lang]}</p>
            </div>
            <div className="flex flex-col items-start">
              <p className="font-display text-display-m">{price("from", { amount: formatSar(pkg.priceFrom) })}</p>
              <ul className="mt-3 mb-6 w-full divide-y divide-border text-body">
                <li className="py-2">{t("sessionsLabel", { count: pkg.sessions })}</li>
                {treatments
                  .filter((tr) => pkg.treatmentSlugs.includes(tr.slug))
                  .map((tr) => (
                    <li key={tr.slug} className="py-2">
                      {tr.name[lang]}
                    </li>
                  ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3">
                <BookingIntentCta
                  intent={{ packageSlug: pkg.slug, treatmentSlug: pkg.treatmentSlugs[0] ?? "" }}
                  aria-label={`${cta("discoverPackage")}: ${pkg.name[lang]}`}
                >
                  {cta("discoverPackage")}
                </BookingIntentCta>
                <EditorialLink
                  href={buildWhatsAppLink(lang, packageWhatsAppMessage(pkg.name))}
                  external
                  aria-label={`${cta("whatsapp")}: ${pkg.name[lang]}`}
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
