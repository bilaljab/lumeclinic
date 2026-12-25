import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { EditorialLink } from "@/components/ui/Link";
import { siteConfig } from "@/config/site";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { BookingFlowLazy } from "./BookingFlowLazy";
import type { LocalizedText } from "@/data/types";

/**
 * PRD §6.11 and §6.13 as one closing scene: the final invitation and the form
 * that answers it, side by side, so the last call to action needs no scroll.
 */
export async function BookingSection({ lang }: { lang: keyof LocalizedText }) {
  const t = await getTranslations({ locale: lang, namespace: "booking" });
  const cta = await getTranslations({ locale: lang, namespace: "cta" });

  return (
    <Section id="book" className="relative isolate overflow-hidden bg-ground-deep">
      <div className="grain absolute inset-0 -z-10">
        <Image src={siteConfig.finalCta.image} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-ground-deep/45" />
      </div>

      <div className="grid gap-12 lg:grid-cols-[5fr_6fr] lg:gap-20">
        {/* The blurred layer keeps this text at AA where the silk's bright folds pass behind it. */}
        <div className="on-dark relative isolate text-canvas before:absolute before:-inset-10 before:-z-10 before:bg-ground-deep/55 before:blur-2xl lg:sticky lg:top-[calc(var(--nav-h)+4rem)] lg:self-start">
          <h2 className="font-display text-display-xl">{siteConfig.finalCta.headline[lang]}</h2>
          <p className="mt-6 max-w-md text-body-l text-canvas/90">{siteConfig.finalCta.sub[lang]}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button href={buildWhatsAppLink(lang)} external variant="outline-light">
              {cta("whatsapp")}
            </Button>
            <EditorialLink href={siteConfig.contact.phoneHref} className="hover:text-canvas hover:decoration-canvas">
              <span dir="ltr">{siteConfig.contact.phoneDisplay}</span>
            </EditorialLink>
          </div>
        </div>

        <div id="booking-form" className="relative bg-canvas p-5 text-ink sm:p-10">
          <h3 className="font-display text-display-m">{t("heading")}</h3>
          <p className="mt-2 text-body text-neutral">{t("subheading")}</p>
          <p className="mt-1 text-body">
            {t("consultationNote", { minutes: siteConfig.consultation.minutes, fee: siteConfig.consultation.feeSar })}
          </p>
          <div className="mt-8 min-h-[34rem]">
            <BookingFlowLazy />
          </div>
        </div>
      </div>
    </Section>
  );
}
