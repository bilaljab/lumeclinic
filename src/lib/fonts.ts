import { Fraunces, IBM_Plex_Sans_Arabic, Markazi_Text } from "next/font/google";
import localFont from "next/font/local";

export const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

export const generalSans = localFont({
  variable: "--font-general-sans",
  display: "swap",
  src: [
    { path: "../fonts/general-sans/GeneralSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/general-sans/GeneralSans-Medium.woff2", weight: "500", style: "normal" },
  ],
});

/** The Arabic display face: an editorial Naskh whose thick and thin strokes answer Fraunces.
    Its own Latin is loaded too, so prices and the brand name match the Arabic around them. */
export const markaziText = Markazi_Text({
  subsets: ["arabic", "latin"],
  weight: ["500"],
  variable: "--font-markazi-text",
  display: "swap",
  preload: false, // see ibmPlexSansArabic
});

export const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-sans-arabic",
  display: "swap",
  // next/font preloads per layout, not per locale: preloading would make every
  // English visitor download the Arabic faces before the hero image
  preload: false,
});

export const fontVariables = `${fraunces.variable} ${generalSans.variable} ${markaziText.variable} ${ibmPlexSansArabic.variable}`;
