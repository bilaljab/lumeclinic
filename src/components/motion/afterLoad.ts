export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** Runs `start` once the page has finished loading and settled, so nothing optional competes with first paint. Returns a cancel function. */
export function afterLoad(start: () => void) {
  let timer = 0;
  const queue = () => {
    timer = window.setTimeout(start, 400);
  };
  if (document.readyState === "complete") queue();
  else window.addEventListener("load", queue, { once: true });
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("load", queue);
  };
}
