"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { MobileMenuTrigger } from "./MobileMenuTrigger";

const anchors = [
  { href: "#treatments", key: "treatments" as const },
  { href: "#results", key: "results" as const },
  { href: "#doctors", key: "doctors" as const },
  { href: "#packages", key: "packages" as const },
];

const navLink = "py-2 text-label uppercase tracking-caps transition-colors duration-200 hover:text-accent";

export function Navbar() {
  const t = useTranslations("nav");
  const cta = useTranslations("cta");
  const pathname = usePathname();
  const locale = useLocale() as AppLocale;
  const otherLocale = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;
  const [scrolled, setScrolled] = useState(false);

  // Over the hero the bar is part of the photograph; it becomes a solid
  // surface as soon as content starts passing beneath it.
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 h-[var(--nav-h)] border-b transition-colors duration-300 ease-editorial",
        scrolled ? "border-border bg-canvas" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-full max-w-contained items-center justify-between px-page-x-sm md:px-page-x">
        <Link href="/" className="wordmark text-[2rem]">
          {siteConfig.logo.wordmark}
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {anchors.map((a) => (
            <a key={a.key} href={a.href} className={navLink}>
              {t(a.key)}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {/* pale backing: on short, wide screens this link lands on the model's hair */}
          <Link
            href={pathname}
            locale={otherLocale}
            lang={otherLocale}
            hrefLang={otherLocale}
            className={cn(navLink, "rounded-sm bg-canvas/75 px-3")}
          >
            {t("switchLanguage")}
          </Link>
          <Button href="#booking-form" variant="primary">
            {t("bookConsultation")}
          </Button>
        </div>

        <MobileMenuTrigger label={t("menu")} closeLabel={t("closeMenu")}>
          <div className="flex flex-col gap-6">
            {anchors.map((a) => (
              <a key={a.key} href={a.href} className="font-display text-display-m">
                {t(a.key)}
              </a>
            ))}
            <Link href={pathname} locale={otherLocale} lang={otherLocale} hrefLang={otherLocale} className={navLink}>
              {t("switchLanguage")}
            </Link>
            <Button href="#booking-form" variant="primary">
              {t("bookConsultation")}
            </Button>
            <Button href={buildWhatsAppLink(locale)} external variant="whatsapp">
              {cta("whatsapp")}
            </Button>
          </div>
        </MobileMenuTrigger>
      </div>
    </header>
  );
}
