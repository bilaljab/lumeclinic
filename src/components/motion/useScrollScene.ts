"use client";

import { useEffect } from "react";
import { afterLoad } from "./afterLoad";

type Motion = typeof import("./gsap");

/**
 * Sets up a section's scroll animation. GSAP is fetched after the page has
 * loaded; every scene must therefore look right before it arrives (initial
 * states live in CSS). Everything created inside `setup` belongs to a
 * gsap.context and is reverted on unmount.
 */
export function useScrollScene(setup: (motion: Motion) => void) {
  useEffect(() => {
    let live = true;
    let context: gsap.Context | undefined;
    const cancel = afterLoad(() => {
      import("./gsap").then((motion) => {
        if (live) context = motion.gsap.context(() => setup(motion));
      });
    });
    return () => {
      live = false;
      cancel();
      context?.revert();
    };
    // a scene is described once; it reads the DOM, not props
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
