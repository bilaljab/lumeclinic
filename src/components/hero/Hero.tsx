import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HeroVideo } from "./HeroVideo";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";
import type { LocalizedText } from "@/data/types";

/**
 * One full screen: a bright, slow film of light crossing a face, with the
 * headline set in ink on its empty side. The film dissolves into the page
 * instead of sitting in a box, and mirrors under RTL so the Arabic headline
 * gets the same clear space. The still is the film's first frame: LCP element,
 * poster, and the reduced-motion version all in one.
 */
export async function Hero({ lang }: { lang: keyof LocalizedText }) {
  const t = await getTranslations({ locale: lang, namespace: "cta" });
  const media = "h-full w-full object-cover object-[46%_40%] wide:object-[0%_40%]";

  return (
    <section id="hero" className="relative isolate -mt-[var(--nav-h)] flex min-h-svh flex-col justify-end overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[68svh] [@media(max-height:700px)]:h-[52svh] wide:start-auto wide:end-0 wide:h-full! wide:w-[84%]">
        <div className="mirror-rtl dissolve relative h-full w-full">
          <Image src={siteConfig.heroMedia.poster} alt="" fill preload fetchPriority="high" sizes="100vw" className={media} />
          <HeroVideo src={siteConfig.heroMedia.film} className={cn("absolute inset-0", media)} />
        </div>
      </div>

      <Container className="w-full pt-[calc(var(--nav-h)+1rem)] pb-28 short:pt-[var(--nav-h)] short:pb-20 lg:pb-16">
        <h1 className="font-display text-display-xl uppercase">
          {siteConfig.heroHeadline[lang].map((line, i) => (
            <span key={line} className="focus-in block" style={{ "--i": i } as React.CSSProperties}>
              {line}
            </span>
          ))}
        </h1>
        <p className="focus-in mt-5 max-w-md text-body text-ink/85 sm:text-body-l short:mt-1 short:max-w-xs short:text-body lg:mt-6" style={{ "--i": 2 } as React.CSSProperties}>
          {siteConfig.heroLede[lang]}
        </p>
        <div className="focus-in mt-6 flex flex-wrap gap-3 short:mt-2 lg:mt-8" style={{ "--i": 3 } as React.CSSProperties}>
          <Button href="#booking-form" variant="primary">
            {t("bookConsultation")}
          </Button>
          <Button href="#treatments" variant="secondary">
            {t("exploreTreatments")}
          </Button>
        </div>
      </Container>
    </section>
  );
}
