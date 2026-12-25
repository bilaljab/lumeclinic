"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useBookingIntent } from "./BookingIntentContext";

const loadFlow = () => import("./BookingFlow").then((mod) => mod.BookingFlow);
const BookingFlow = dynamic(loadFlow, { ssr: false });

/**
 * react-hook-form and zod are fetched when the visitor comes within two
 * screens of the form or presses a booking button that carries a choice.
 * BookingSection reserves the height, so nothing shifts when it arrives.
 */
export function BookingFlowLazy() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const { intent } = useBookingIntent();
  const wanted = near || Boolean(intent);

  useEffect(() => {
    const placeholder = ref.current;
    if (!placeholder) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "200% 0px" });
    observer.observe(placeholder);
    return () => observer.disconnect();
  }, []);

  return wanted ? <BookingFlow /> : <div ref={ref} aria-hidden className="h-14 border-b border-border" />;
}
