"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import { EditorialLink } from "@/components/ui/Link";
import { BookingIntentCta } from "@/components/booking/BookingIntentCta";
import { cn } from "@/lib/cn";
import { buildWhatsAppLink, treatmentWhatsAppMessage } from "@/lib/whatsapp";
import { concernGroupLabels, concernGroupOrder, treatmentsFor, type ConcernGroup } from "@/data/concerns";
import { treatments } from "@/data/treatments";
import { formatSar } from "@/lib/formatSar";
import type { LocalizedText } from "@/data/types";

type Filter = ConcernGroup | "all";

const inGroup = (group: Filter) =>
  group === "all" ? treatments : treatmentsFor(group, treatments);

const filters: Filter[] = ["all", ...concernGroupOrder.filter((group) => inGroup(group).length > 0)];

/**
 * PRD §6.4: browse by concern, not medical terminology. The whole range is an
 * index you can read in one glance; opening a row gives what a patient decides
 * on and both ways to act. Rows open independently, so nothing the visitor is
 * reading moves. One photograph follows the row being considered.
 */
export function TreatmentExplorer() {
  const lang = useLocale() as keyof LocalizedText;
  const t = useTranslations("explorer");
  const cta = useTranslations("cta");
  const price = useTranslations("price");
  const [filter, setFilter] = useState<Filter>("all");
  /** most recently opened last */
  const [open, setOpen] = useState<string[]>([treatments[0].slug]);
  const [hovered, setHovered] = useState<string | null>(null);

  const visible = inGroup(filter);
  const pictured = hovered ?? open.at(-1) ?? visible[0].slug;

  function chooseFilter(next: Filter) {
    setFilter(next);
    setHovered(null);
    setOpen([inGroup(next)[0].slug]);
  }

  return (
    <Section id="treatments">
      <h2 className="max-w-3xl font-display text-display-l">{t("heading")}</h2>
      <p className="mt-5 max-w-xl text-body-l text-ink/80">{t("subheading")}</p>

      <div className="mt-10 flex flex-wrap items-center gap-2" role="group" aria-label={t("filterLabel")}>
        {filters.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => chooseFilter(key)}
            aria-pressed={filter === key}
            className={cn(
              "min-h-11 rounded-sm border px-4 py-2 text-body transition-colors duration-200 ease-editorial active:duration-100",
              filter === key ? "border-accent bg-accent text-canvas" : "border-border hover:border-accent hover:text-accent",
            )}
          >
            {key === "all" ? t("allLabel") : concernGroupLabels[key][lang]}
          </button>
        ))}
        <p role="status" className="ms-2 text-label text-neutral">
          {t("countLabel", { count: visible.length })}
        </p>
      </div>

      <div className="mt-10 grid gap-x-16 lg:mt-14 lg:grid-cols-[5fr_7fr]">
        <div aria-hidden className="hidden lg:block">
          <div className="sticky top-[calc(var(--nav-h)+1.5rem)] aspect-[4/5] max-h-[calc(100svh-var(--nav-h)-3rem)] w-full overflow-hidden bg-plate">
            {treatments.map((treatment) => (
              <Image
                key={treatment.slug}
                src={treatment.image}
                alt=""
                fill
                sizes="40vw"
                className={cn(
                  "object-cover transition-[opacity,transform] duration-700 ease-editorial",
                  pictured === treatment.slug ? "scale-100 opacity-100" : "scale-105 opacity-0",
                )}
              />
            ))}
          </div>
        </div>

        <ul className="border-b border-ink/20 lg:self-start" onMouseLeave={() => setHovered(null)}>
          {visible.map((treatment) => {
            const expanded = open.includes(treatment.slug);
            const panelId = `treatment-${treatment.slug}`;
            return (
              <li key={treatment.slug} className="border-t border-ink/20" onMouseEnter={() => setHovered(treatment.slug)}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setOpen(expanded ? open.filter((slug) => slug !== treatment.slug) : [...open, treatment.slug])}
                    className="group flex w-full items-start justify-between gap-6 py-5 text-start"
                  >
                    <span>
                      <span
                        className={cn(
                          "block font-display text-display-m transition-colors duration-200 group-hover:text-accent",
                          expanded && "text-accent",
                        )}
                      >
                        {treatment.name[lang]}
                      </span>
                      <span className="mt-1.5 block font-sans text-body text-neutral">{treatment.shortDescription[lang]}</span>
                    </span>
                    <Plus
                      aria-hidden
                      size={22}
                      strokeWidth={1.25}
                      className={cn("mt-1.5 shrink-0 transition-transform duration-500 ease-editorial", expanded && "rotate-45")}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  inert={!expanded}
                  className={cn(
                    "grid transition-[grid-template-rows] duration-500 ease-editorial",
                    expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="pb-8">
                      <div className="relative mb-6 aspect-[4/3] bg-plate lg:hidden">
                        <Image src={treatment.image} alt="" fill sizes="100vw" className="object-cover" />
                      </div>
                      <p className="max-w-prose text-body text-ink/85">{treatment.description[lang]}</p>
                      <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4 text-body sm:grid-cols-3">
                        {[
                          [t("priceLabel"), price("from", { amount: formatSar(treatment.priceFrom) })],
                          [t("durationLabel"), t("minutes", { count: treatment.durationMinutes })],
                          [t("courseLabel"), treatment.course[lang]],
                          [t("recoveryLabel"), treatment.recovery[lang]],
                          [t("lastsLabel"), treatment.lasts[lang]],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <dt className="text-label text-neutral">{label}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                        <div className="col-span-full">
                          <dt className="text-label text-neutral">{t("notSuitableLabel")}</dt>
                          <dd>{treatment.notSuitable[lang]}</dd>
                        </div>
                      </dl>
                      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <BookingIntentCta intent={{ treatmentSlug: treatment.slug }}>{cta("bookTreatment")}</BookingIntentCta>
                        <EditorialLink
                          href={buildWhatsAppLink(lang, treatmentWhatsAppMessage(treatment.name))}
                          external
                          aria-label={`${cta("viewDetails")}: ${treatment.name[lang]}`}
                        >
                          {cta("viewDetails")}
                        </EditorialLink>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
