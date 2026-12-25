"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { EditorialLink, editorialLinkClasses } from "@/components/ui/Link";
import { cn } from "@/lib/cn";
import { siteConfig } from "@/config/site";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import type { LocalizedText } from "@/data/types";

/**
 * PRD §6.12 — real footer: brand, contact, location, WhatsApp, socials,
 * language, disclaimer. Two things deliberately NOT here, both found during
 * an Impeccable critique pass: a repeated nav-links column (this is a
 * one-page site — those same four anchors already live in the navbar, so a
 * second copy is pure sitemap-template filler, not a new affordance) and a
 * second "Ready to Reimagine Your Skin?" CTA banner (BookingSection.tsx already
 * owns that beat per PRD §6.11 — repeating its exact headline in a flatter
 * register undercuts it instead of closing the page strongly). The booking
 * nudge that conversion.md still requires here lives inline in the brand
 * column instead of as a duplicate hero-style banner.
 */
export function Footer() {
  const nav = useTranslations("nav");
  const footer = useTranslations("footer");
  const cta = useTranslations("cta");
  const locale = useLocale() as keyof LocalizedText;
  const pathname = usePathname();
  const otherLocale = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;

  return (
    <footer className="border-t border-border bg-canvas">
      <Container
        className="grid gap-12 py-16 md:py-20 md:grid-cols-[1.4fr_1fr_1fr]"
      >
        <div className="flex flex-col gap-4">
          <p className="wordmark text-display-l">{siteConfig.brandName}</p>
          <p className="max-w-xs text-body text-ink/80">{siteConfig.tagline[locale]}</p>
          <EditorialLink href="#booking-form" className="mt-2 w-fit">
            {cta("bookConsultation")}
          </EditorialLink>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="text-label text-neutral">{footer("contactHeading")}</h2>
          <p className="text-body text-ink/80">{siteConfig.location.addressLine[locale]}</p>
          <div className="text-body text-ink/80">
            <h3 className="sr-only">{footer("hoursHeading")}</h3>
            {siteConfig.location.hours[locale].map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <EditorialLink href={siteConfig.contact.phoneHref}>
            {/* Arabic bidi: an unisolated Latin/numeral run inside RTL text
                gets its space-separated groups reordered by the bidi
                algorithm ("+966 50 123 4567" → "4567 123 50 966+"). */}
            <span dir="ltr" className="inline-block">
              {siteConfig.contact.phoneDisplay}
            </span>
          </EditorialLink>
          <EditorialLink href={buildWhatsAppLink(locale)} external>
            {cta("whatsapp")}
          </EditorialLink>
          <EditorialLink href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</EditorialLink>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="text-label text-neutral">{footer("followHeading")}</h2>
          <EditorialLink href={siteConfig.social.instagram} external>
            Instagram
          </EditorialLink>
          <EditorialLink href={siteConfig.social.tiktok} external>
            TikTok
          </EditorialLink>
        </div>
      </Container>

      <Container>
        <div className="flex flex-col gap-3 border-t border-border pt-6 pb-28 text-label text-neutral md:flex-row md:items-center md:justify-between lg:pb-6">
          <p>
            © {new Date().getFullYear()} <bdi>{siteConfig.brandName}</bdi>. {footer("rights")}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>{siteConfig.fictionalContentDisclaimer[locale]}</p>
            <Link href={pathname} locale={otherLocale} lang={otherLocale} hrefLang={otherLocale} className={cn(editorialLinkClasses, "shrink-0")}>
              {nav("switchLanguage")}
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
