import { getTranslations } from "next-intl/server";
import { EditorialLink } from "@/components/ui/Link";
import { Section } from "@/components/ui/Section";
import { journeySteps } from "@/data/journey";
import type { LocalizedText } from "@/data/types";
import { JourneyLine } from "./JourneyLine";

/**
 * PRD §6.8: a real ordered process, so it is drawn as one. On desktop the five
 * steps climb a staircase whose line is drawn by scrolling (JourneyLine); the
 * heading sits in the space the stairs leave open. Below that it is a plain
 * numbered list.
 */
export async function TreatmentJourney({ lang }: { lang: keyof LocalizedText }) {
  const t = await getTranslations({ locale: lang, namespace: "journey" });
  const cta = await getTranslations({ locale: lang, namespace: "cta" });

  return (
    <Section id="journey" className="on-dark bg-accent text-canvas">
      <div className="relative">
        <div className="lg:absolute lg:start-0 lg:top-0 lg:w-[38%]">
          <h2 className="font-display text-display-l">{t("heading")}</h2>
          <EditorialLink href="#booking-form" className="mt-6 inline-block hover:text-canvas hover:decoration-canvas">
            {cta("bookConsultation")}
          </EditorialLink>
        </div>

        <JourneyLine>
          {journeySteps.map((step, i) => (
            <li
              key={step.number}
              className="relative pt-6 lg:mt-[calc((4-var(--i))*var(--rise))] lg:pe-6 lg:pt-7"
              style={{ "--i": i } as React.CSSProperties}
            >
              {i > 0 ? <span aria-hidden data-riser className="absolute start-0 top-0 hidden h-[var(--rise)] w-px bg-canvas/50 lg:block" /> : null}
              <span aria-hidden data-tread className="absolute inset-x-0 top-0 h-px bg-canvas/50" />
              <div className={i > 0 ? "lg:ps-5" : undefined}>
                <span className="font-display text-display-m">{step.number}</span>
                <h3 className="mt-4 text-body-l font-medium">{step.title[lang]}</h3>
                <p className="mt-2 text-body text-canvas/85">{step.description[lang]}</p>
              </div>
            </li>
          ))}
        </JourneyLine>
      </div>
    </Section>
  );
}
