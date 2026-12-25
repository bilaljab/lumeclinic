"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import type { LocalizedText } from "@/data/types";

/**
 * Persistent booking bar for every width without the navbar CTA (below lg).
 * It steps aside while the booking form is on screen, where it would only
 * cover the fields it leads to.
 */
export function StickyMobileCta() {
  const lang = useLocale() as keyof LocalizedText;
  const t = useTranslations("cta");
  const [atForm, setAtForm] = useState(false);

  useEffect(() => {
    const form = document.getElementById("booking-form");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setAtForm(entry.isIntersecting), {
      rootMargin: "0px 0px -35% 0px",
    });
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      inert={atForm}
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-border bg-canvas px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 ease-editorial lg:hidden",
        atForm && "translate-y-full",
      )}
    >
      <Button href={buildWhatsAppLink(lang)} external variant="whatsapp" className="flex-1 px-2! whitespace-nowrap">
        {t("whatsappShort")}
      </Button>
      <Button href="#booking-form" variant="primary" className="flex-[2] px-2! whitespace-nowrap">
        {t("bookConsultation")}
      </Button>
    </div>
  );
}
