"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

type Props = {
  beforeSrc: string;
  afterSrc: string;
  alt: string;
  sizes: string;
  className?: string;
};

/**
 * Drag-to-compare (PRD §6.6), backed by a native range input so keyboard,
 * touch and screen readers work for free. `value` is how much "before" is
 * showing, measured from the reading start, which is also how the browser
 * lays out a range input in each direction.
 */
export function BeforeAfterSlider({ beforeSrc, afterSrc, alt, sizes, className }: Props) {
  const t = useTranslations("a11y");
  const rtl = useLocale() === "ar";
  const [value, setValue] = useState(50);
  const chip = "pointer-events-none absolute top-3 bg-ink/75 px-2.5 py-1 text-label text-canvas";

  return (
    <div className={cn("relative overflow-hidden bg-plate has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-canvas", className)}>
      <Image src={beforeSrc} alt={`${alt}: ${t("beforeLabel")}`} fill sizes={sizes} className="object-cover" />
      <Image
        src={afterSrc}
        alt={`${alt}: ${t("afterLabel")}`}
        fill
        sizes={sizes}
        className="object-cover"
        style={{ clipPath: rtl ? `inset(0 ${value}% 0 0)` : `inset(0 0 0 ${value}%)` }}
      />
      <span className={cn(chip, "start-3")}>{t("beforeLabel")}</span>
      <span className={cn(chip, "end-3")}>{t("afterLabel")}</span>

      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-canvas" style={{ insetInlineStart: `${value}%` }}>
        <span dir="ltr" className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-canvas text-ink">
          <ChevronLeft size={18} strokeWidth={1.5} className="-me-1" />
          <ChevronRight size={18} strokeWidth={1.5} className="-ms-1" />
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        aria-label={`${t("dragHandle")}: ${alt}`}
        aria-valuetext={t("compareValue", { percent: value, rest: 100 - value })}
        className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y appearance-none bg-transparent opacity-0"
      />
    </div>
  );
}
