"use client";

import { useRef, type ReactNode } from "react";
import { useScrollScene } from "@/components/motion/useScrollScene";

/**
 * The sticky photograph beside the narrative. Each plate after the first is
 * wiped up over the previous one while its own words travel to the middle of
 * the screen, so picture and text always arrive together.
 */
export function NarrativeStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useScrollScene(({ gsap }) => {
    const stage = ref.current;
    const beats = gsap.utils.toArray<HTMLElement>("[data-beat]", stage?.closest("section"));
    const plates = gsap.utils.toArray<HTMLElement>("[data-plate]", stage);
    const mm = gsap.matchMedia();

    mm.add({ wide: "(min-width: 1024px)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
      const { wide, reduce } = ctx.conditions as { wide: boolean; reduce: boolean };
      if (!wide) return;

      plates.slice(1).forEach((plate, i) => {
        const trigger = beats[i + 1];
        if (reduce) {
          // same story, no travel: swap plates as each beat becomes the one being read
          gsap.fromTo(plate, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, scrollTrigger: { trigger, start: "top center", toggleActions: "play none none reverse" } });
          return;
        }
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger, start: "top 85%", end: "top 20%", scrub: true } })
          .fromTo(plate, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
          .fromTo(plate.querySelector("img"), { scale: 1.18 }, { scale: 1 }, 0)
          .to(plates[i].querySelector("img"), { yPercent: -8 }, 0);
      });
    });
  });

  return (
    <div aria-hidden className="hidden lg:block">
      <div ref={ref} className="sticky top-0 h-svh overflow-hidden">
        {children}
      </div>
    </div>
  );
}
