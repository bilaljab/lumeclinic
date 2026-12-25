# LUMÉ

A premium aesthetic-clinic website concept — fictional brand, imagined for the Riyadh market, in both English and Arabic.

## What this is

LUMÉ isn't a real clinic. It's a portfolio piece: a complete, polished website design for a high-end aesthetic clinic, built to show what that kind of site can look and feel like when it's done at a premium, editorial level instead of a generic template. It includes a treatment browser, doctor profiles, a before/after results gallery, patient testimonials, and a full booking flow that ends in a confirmation screen (no real appointments are ever booked — there's no backend behind it).

The whole site is bilingual, with Arabic built as its own proper layout — right-to-left, its own typography and spacing — rather than a mirror-flipped translation of the English version.

It also doubles as a reusable template: the design, content, and code are kept separate on purpose, so a real clinic (or agency) could reskin this into their own brand by swapping the text, colors, and images, without touching the underlying components.

Full product spec: [LUME_PRD.md](LUME_PRD.md). Full tech spec: [LUME_TECH_STACK.md](LUME_TECH_STACK.md). Build history and decisions: [.claude/project-state.md](.claude/project-state.md).

---

## For developers

## Stack

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4. Motion is **GSAP + ScrollTrigger**, fetched after page load by `src/components/motion/useScrollScene.ts` and used by three scenes: the Skin/Science/Results photograph (`sections/NarrativeStage.tsx`), the before/after light sweep (`results/PeakLight.tsx`, a small raw-WebGL shader over a CSS cross-fade that works without it) and the journey staircase (`sections/JourneyLine.tsx`). Pinning is CSS `position: sticky`. Under `prefers-reduced-motion` each scene has a static equivalent. i18n via `next-intl` (`/en`, `/ar`). Forms via React Hook Form + Zod. No backend, database, or auth — content lives in local TypeScript data files, and the booking flow ends in a mock confirmation state. Deployed on Vercel.

## Running the project

```
npm install
npm run dev      # dev server, http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run lint     # eslint
npm run check:booking   # booking validation rules (dates, phone digits)
```

Generating the demo photography requires an NVIDIA API key (`black-forest-labs/flux.2-klein-4b`):

```
NVIDIA_API_KEY=... npm run generate:images
```

This is only needed if you're replacing the imagery — see [Adapting the template](#adapting-the-template-for-another-clinic) below. The existing generated images already live under `public/images/`.

The hero film and the before/after pairs are derived from one source clip, so every pair is pixel-aligned (Python with numpy, scipy, scikit-image and pillow, plus ffmpeg):

```
ffmpeg -i media-src/hero-loop.mp4 -frames:v 1 frame.png
python scripts/generate-results.py frame.png
python scripts/generate-hero-film.py media-src/hero-loop.mp4
```

`python scripts/grade-stills.py <file> [<file> ...]` white-balances newly generated stills to the site's ivory. Name only the new files: grading an image twice shifts its color again.

When you replace an image under the same file name, delete `.next/cache/images`, or the old version keeps being served.

Set `NEXT_PUBLIC_SITE_URL` at build time for canonical, hreflang, Open Graph and sitemap URLs. Vercel's and Netlify's own variables are used when it is missing.

## Architecture

```
src/
├── app/[locale]/         # routes — layout.tsx (fonts, providers, navbar/footer), page.tsx (section assembly)
├── components/           # by domain, not file type: hero, treatments, doctors, results, booking, packages, sections, layout, motion, ui
├── data/                 # treatments.ts, doctors.ts, packages.ts, results.ts, testimonials.ts, journey.ts, brandStatement.ts, concerns.ts, faq.ts, types.ts
├── config/                # site.ts (brand identity)
├── i18n/                  # next-intl routing/navigation/request config
├── lib/                   # cn, whatsapp link builders, formResolver (RHF↔Zod), formatSar, siteUrl
├── fonts/                 # self-hosted General Sans (Fontshare)
└── proxy.ts               # next-intl middleware (Next.js 16 naming)
messages/{en,ar}.json      # section headings and intros, nav, buttons, form labels, a11y
media-src/                 # source clip for the hero film and before/after pairs (not served)
public/images/             # generated demo photography (hero, doctors, treatments, packages, before/after)
scripts/                    # image, film and before/after generation, booking check
```

Server Components by default; a component only becomes a client component where interaction, form state, or motion state genuinely requires it (booking flow, treatment index, scroll scenes, mobile menu).

## Data locations

Every piece of clinic content lives in a typed `LocalizedText` (`{ en, ar }`) shape in `src/data/*.ts`:

| File | Content |
|---|---|
| `treatments.ts` | The 7 treatments (name, description, price from, session length, usual course, recovery, how long it lasts, who it does not suit, image) |
| `doctors.ts` | The 3 doctor profiles (name, specialty, credential, bio, focus areas, treatments performed, languages, portrait) |
| `packages.ts` | The 3 treatment programs (name, description, sessions, price from, included treatments, image) and the section intro |
| `results.ts` | Before/after entries (treatment, doctor, sessions, timeframe, images) — plus `peakResult`, the featured scroll-scrubbed pair |
| `testimonials.ts` | The 4 testimonials (quote, name, age, treatment) |
| `faq.ts` | The questions answered before the booking form |
| `journey.ts` | The 5-step Treatment Journey copy |
| `brandStatement.ts` | The Skin → Science → Results 3-beat narrative |
| `concerns.ts` | The 5 concern groups that filter the treatment index, and language names |

`messages/en.json` / `messages/ar.json` hold interface text (nav, buttons, form labels, errors, accessibility strings) and the section headings and short intros. Review those headings when adapting the site: they are written in LUMÉ's voice.

**Invented demo content.** Prices, credentials, opening hours, the consultation fee, course lengths, suitability notes and testimonials are all made up. Replace every one of them, and have a clinician check the medical details, before using this for a real clinic.

## Brand configuration

`src/config/site.ts` is the single source of brand identity: brand name, logo wordmark, tagline, hero headline and lede, meta description (EN/AR), WhatsApp number, phone, email, address, opening hours, consultation length and fee, social links, hero media, final-CTA copy and image, and the fictional-content disclaimer. Every component reads from `siteConfig` rather than hardcoding any of this — if a component ever needs a literal brand string, that's a bug (see `.claude/project-state.md`'s Phase 08 notes for the two such bugs fixed there).

Design tokens (colors, type scale, spacing, radii, motion durations) live in `src/app/globals.css` under Tailwind v4's `@theme` — no `tailwind.config.js`, no scattered inline hex values.

## Customization workflow

To re-skin the template for a new clinic, in order:

1. **Brand identity** — edit `src/config/site.ts`: name, logo wordmark, tagline, contact details, address, hours, consultation fee, socials, disclaimer.
2. **Color & type tokens** — edit the `@theme` block in `src/app/globals.css`: swap the color tokens (canvas/ink/neutral/border/accent/accent-hover/ground-deep) and, if needed, the font families in `src/lib/fonts.ts`.
3. **Content** — edit `src/data/*.ts`: treatments, doctors, packages, results, testimonials, FAQ, journey steps, brand-statement beats. Then review the headings in `messages/*.json`. Keep the existing `LocalizedText` shape (`{ en, ar }`) for every field.
4. **Imagery** — replace files under `public/images/**`, keeping the paths the data files reference. Three sources:
   - Treatments, doctors, the Glow and Renewal programs and `brand/`: `npm run generate:images` (edit the prompts in `scripts/generate-images.mjs`), then `scripts/grade-stills.py` on the new files. The script's hero, Contour and results prompts write older files that the site no longer uses.
   - Hero film and poster: `scripts/generate-hero-film.py`, from a source clip.
   - Before/after pairs: `scripts/generate-results.py`, from one frame of that clip. These are simulations. A real clinic should replace them with consented patient photographs.
   - `images/og.jpg` (link preview, 1200x630, carries the clinic's wordmark) and `packages/the-lume-contour-form.jpg` have no script. Replace them directly.
5. **Arabic voice** — if the new brand wants a different address register (feminine/masculine/neutral imperatives), update `messages/ar.json`'s CTA strings and any imperative copy in `src/data/*.ts` consistently; see the `arabic-design` conventions in `.claude/rules/`.

Components, layout, motion, and interaction patterns (booking flow, WhatsApp deep links, Treatment Explorer filtering, the Before/After scroll-scrub) should not need to change for a re-skin — if a customization forces a component edit, that's a sign brand-specific content leaked into the component and should move to `config`/`data` instead.

## Standing up a second clinic variation

The fastest path to a second variant is a fresh checkout plus the five steps above, in order — each step is independently testable (`npm run dev` after step 1 confirms the brand name/contact links updated everywhere; after step 2, the whole palette; after step 3, real content; after step 4, real photography). Budget for step 5 last, since voice/register is a content decision, not a mechanical swap.

What you get for free without touching components: RTL layout for Arabic, the booking flow (Treatment → Doctor → Date → Details → Confirmation), contextual WhatsApp deep links, the scroll storytelling, and the responsive/accessible baseline (keyboard focus, reduced-motion fallback, WCAG AA contrast).
