import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Central GSAP registration only, loaded on demand by useScrollScene. Feature timelines live with the section that
 * owns them (sections/NarrativeStage, sections/JourneyLine, results/PeakLight).
 * Pinning is plain CSS `position: sticky`; ScrollTrigger only reads progress.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);

  // ScrollTrigger re-measures on window resize but not when content above a
  // trigger grows (the treatment index opening a row, a booking step change).
  let timer = 0;
  let height = 0;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.height === height) return;
    height = entry.contentRect.height;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
  }).observe(document.body);
}

export { gsap, ScrollTrigger };
