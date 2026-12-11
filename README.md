# RIOO website

The RIOO agency website, built from the Figma file for the Rioo Round 2 assignment (Q1).
Home (preloader, hero, orb + 3D card ring, clients wheel, footer) and a Work page whose projects come from a database, plus simple Services, About, Contact, Careers and Legal pages.

**Live:** (link in the submission)

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components), React 19, TypeScript |
| Styling | Tailwind CSS 4 (design tokens in `src/app/globals.css`) |
| Motion | GSAP 3 (ScrollTrigger, Flip) + Lenis smooth scroll |
| Data | Supabase (Postgres + Row Level Security), read through its REST API |
| Hosting | Vercel |

## Run it locally

```bash
npm install
npm run dev            # http://localhost:3000
```

It works without any setup: with no database keys, projects and clients come from `src/data/*.json`.

To use the database:

1. In the Supabase SQL editor, run `supabase/schema.sql`, then `supabase/seed.sql`.
2. Copy `.env.example` to `.env.local` and fill in the project URL and the **publishable** key.
3. Restart `npm run dev`.

After you edit the JSON files, run `node scripts/make-seed.mjs` to rebuild `seed.sql`.

Database changes reach the live site within a few minutes, with no redeploy (`'use cache'` + `cacheLife('minutes')`).

## Where things are

```
src/app/                 pages (/, /work, /services, /about, /contact, /careers, /legal)
src/components/home/     Preloader, Hero, HomeStage (orb), CardRing, ClientsWheel, FooterScene
src/components/work/     WorkGrid (masonry, Sort By, FLIP filtering)
src/components/layout/   Header, FixedPill (+ industries/forms panel), FooterBar, inner-page layout
src/lib/                 data layer, GSAP/Lenis setup, types, category labels
supabase/                schema.sql (tables + RLS), seed.sql (generated)
```

## Substitutions and decisions

- **Font:** the Figma file uses Gotham, which is a paid font, so the site uses Montserrat (self-hosted variable font, OFL).
- **Copy and images:** headline, address, project and client content come from RIOO's company profile and brand guideline. Thumbnails were cut from the profile PDF, and client logos from its "Who we work with" page.
- **Footer glow:** a WebGL shader, as the notes ask (half resolution, ~30 fps, paused off-screen); the CSS gradient version remains as the fallback where WebGL isn't available.
- **Card hover:** the notes ask for video previews, but there are no preview videos in the assets, so the image slowly pushes in instead.
- **Work filters:** "Web & Mobile" was added to the Sort By list because it's one of RIOO's services. Industry filters come from the pill panel (`/work?industry=…`).
- **Hero headline:** the design's text "A line that would align with RIOO" is a placeholder, so the hero reads "We create ideas that echo."
- **No invented numbers:** the Social Media case studies skip the Figma's results grid (1.2M+, 70K+ …), since those numbers aren't tied to any project in the company profile, and "The Result" row only appears where the profile states a real outcome.
- **Missing video assets:** apart from the intro, there are no videos, so the TVC "Behind the scenes" block shows more work from the category, and the Web highlights are close-ups of the site image instead of screen recordings.
- **Card ring:** built in CSS 3D (no WebGL). The ring is drawn twice so the back cards pass behind the orb.

## Performance

Mobile Lighthouse (local production build, simulated slow 4G and 4× CPU):

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Home | 90–99 | 100 | 100 | 100 |
| Work | 96 | 100 | 100 | 100 |

The production numbers from PageSpeed Insights on the live URL are in the submission.

Reduced motion is respected throughout: no intro, no smooth scroll, and no decorative motion.

## Git workflow

`main` is production (Vercel), `dev` is for integration, and each feature goes on its own `feature/*` branch → PR into `dev` → reviewed merge into `main`. Commits follow Conventional Commits.
