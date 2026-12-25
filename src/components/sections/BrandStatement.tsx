import Image from "next/image";
import { brandStatementBeats } from "@/data/brandStatement";
import { cn } from "@/lib/cn";
import type { LocalizedText } from "@/data/types";
import { NarrativeStage } from "./NarrativeStage";

/**
 * Skin, Science, Results (PRD §6.3). The three words are the headings, at hero
 * scale. On desktop the words scroll while one full-height photograph beside
 * them is wiped from beat to beat (NarrativeStage). On smaller screens each
 * beat simply carries its own photograph. Copy is never hidden or faded, so
 * there is no scroll position at which this section is empty.
 */
export function BrandStatement({ lang }: { lang: keyof LocalizedText }) {
  return (
    <section id="brand-statement" className="relative lg:grid lg:grid-cols-2">
      <div className="lg:ps-[max(var(--spacing-page-x),calc((100vw-var(--container-contained))/2+var(--spacing-page-x)))]">
        {brandStatementBeats.map((beat) => (
          <article key={beat.slug} data-beat className="flex flex-col justify-center lg:min-h-[70svh]">
            <div className="relative aspect-square sm:aspect-[3/2] lg:hidden">
              <Image src={beat.image} alt="" fill sizes="100vw" className="object-cover" style={{ objectPosition: beat.focus }} />
            </div>
            <div className="px-page-x-sm pt-8 pb-16 md:px-page-x lg:p-0 lg:pe-16">
              <h2 className="font-display text-display-xl">{beat.label[lang]}</h2>
              <p className="mt-6 font-display text-display-m">{beat.headline[lang]}</p>
              <p className="mt-4 max-w-md text-body-l text-ink/80">{beat.body[lang]}</p>
            </div>
          </article>
        ))}
      </div>

      <NarrativeStage>
        {brandStatementBeats.map((beat, i) => (
          <div key={beat.slug} data-plate className={cn("absolute inset-0 overflow-hidden bg-canvas", i > 0 && "motion-safe:[clip-path:inset(100%_0_0_0)]")}>
            <Image src={beat.image} alt="" fill sizes="50vw" className="object-cover" style={{ objectPosition: beat.focus }} />
          </div>
        ))}
      </NarrativeStage>
    </section>
  );
}
