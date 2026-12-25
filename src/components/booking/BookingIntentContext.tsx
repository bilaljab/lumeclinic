"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { BookingIntent } from "./schema";

const BookingIntentCtx = createContext<{
  intent: BookingIntent | null;
  setIntent: (intent: BookingIntent) => void;
} | null>(null);

/**
 * Carries the latest booking button press to the form. It holds only what that
 * one button named; the form owns every other answer (see applyIntent). Plain
 * state, because it only has to survive an in-page scroll to #booking-form.
 */
export function BookingIntentProvider({ children }: { children: ReactNode }) {
  const [intent, setIntent] = useState<BookingIntent | null>(null);
  // a copy, so pressing the same button twice still registers as a new press
  const press = (next: BookingIntent) => setIntent({ ...next });

  return <BookingIntentCtx.Provider value={{ intent, setIntent: press }}>{children}</BookingIntentCtx.Provider>;
}

export function useBookingIntent() {
  const ctx = useContext(BookingIntentCtx);
  if (!ctx) throw new Error("useBookingIntent must be used within a BookingIntentProvider");
  return ctx;
}
