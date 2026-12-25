"use client";

import { useRef, type ReactNode } from "react";
import { MOTION_OK } from "@/components/motion/afterLoad";
import { useScrollScene } from "@/components/motion/useScrollScene";

/** Draws the staircase as one continuous line: along a tread, up a riser, along the next. */
export function JourneyLine({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);

  useScrollScene(({ gsap }) => {
    gsap.matchMedia().add(`(min-width: 1024px) and ${MOTION_OK}`, () => {
      const rtl = document.documentElement.dir === "rtl";
      const line = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ref.current, start: "top 75%", end: "bottom 85%", scrub: 0.4 },
      });
      gsap.utils.toArray<HTMLElement>("[data-tread], [data-riser]", ref.current).forEach((segment) => {
        if (segment.hasAttribute("data-riser")) {
          line.from(segment, { scaleY: 0, transformOrigin: "bottom", duration: 0.35 });
        } else {
          line.from(segment, { scaleX: 0, transformOrigin: rtl ? "right" : "left" });
        }
      });
    });
  });

  return (
    <ol ref={ref} className="mt-12 grid gap-10 [--rise:4.75rem] lg:mt-0 lg:grid-cols-5 lg:items-start lg:gap-0">
      {children}
    </ol>
  );
}
