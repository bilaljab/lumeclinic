"use client";

import { useEffect, useState } from "react";
import { MOTION_OK, afterLoad } from "@/components/motion/afterLoad";

/**
 * The film only starts downloading once the page itself has finished loading,
 * so it never competes with the poster (the LCP image), fonts or scripts. Its
 * first frame is the poster, so the hand-over is invisible. Skipped entirely
 * for reduced motion and data-saver visitors.
 */
export function HeroVideo({ src, className }: { src: string; className?: string }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || !window.matchMedia(MOTION_OK).matches) return;
    return afterLoad(() => setReady(true));
  }, []);

  if (!ready) return null;
  return (
    <video aria-hidden autoPlay muted loop playsInline className={className}>
      <source src={src} type="video/mp4" />
    </video>
  );
}
