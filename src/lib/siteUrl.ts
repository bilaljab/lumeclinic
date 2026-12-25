/** Absolute origin for canonical, hreflang, Open Graph and the sitemap. Set NEXT_PUBLIC_SITE_URL per client; hosts' own variables cover the rest. */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercel ? `https://${vercel}` : (process.env.URL ?? "http://localhost:3000"));
