# RIOO Website – Build Plan (Assignment Q1)

## 1. Goal
Build the RIOO website from the Figma file so it matches the design, feels like a creative agency
(not a template), and still runs fast on a phone.

### Acceptance criteria (from the brief)
- [ ] Home: Preloader, Hero, Card section, Clients, Footer
- [ ] Work page, with projects loaded from a database/CMS (not hard-coded)
- [ ] Follows the notes beside each Figma frame
- [ ] Desktop (from Figma) + tablet + mobile layouts in the same style
- [ ] Agency-level motion
- [ ] Mobile Lighthouse score shared
- Extras (only if time allows): Services page, industry/format panel, case-study pages

## 2. Scope tiers
| Tier | Items |
|---|---|
| Must | Setup, header + fixed pill, Hero, Preloader, Footer, Work page (Supabase + Sort By filter), Clients wheel, Cards (orb + 3D ring), responsive, Lighthouse, deploy |
| Should | Industries/Form panel, FLIP filter animation, card hover video previews, header hide-on-scroll |
| Could | Services page, case-study pages (TVCs / Branding / Web / SMM) |

## 3. Stack
| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16.5 (App Router, Cache Components, TypeScript) | Static/pre-rendered pages, image + font optimisation, file routing |
| Styling | Tailwind CSS 4 (tokens in `@theme`) | Fast, exact styling; responsive breakpoints |
| Motion | GSAP 3 + ScrollTrigger + Draggable/Inertia + Flip, via `@gsap/react` | Timelines, scroll scrubbing, drag with momentum, FLIP layout transitions |
| Smooth scroll | Lenis (synced with ScrollTrigger) | Premium scroll feel |
| CMS / DB | Supabase (Postgres + Storage) | Work projects editable without code; reused in Q3 |
| Hosting | GitHub + Vercel | Auto deploys, preview URLs per branch |
| Font | Montserrat 300/500 via `next/font` (Gotham substitute) | Gotham is a paid font |

Note: Next 16 with `cacheComponents` replaces `export const revalidate`. Data functions use
`'use cache'` + `cacheLife('minutes')` + `cacheTag('projects')`.

## 4. Architecture
### Routes
- `/` Home (server component shell + client motion components)
- `/work` Work grid; `?category=tvcs` etc. for filtering (shareable URLs)

### Rendering
- Pages are prerendered (static shell). Projects are fetched on the server in a cached function,
  so the page stays static and refreshes from Supabase every few minutes.
- Only animated parts are Client Components (`'use client'`). Everything else ships no JS.

### Data model (Supabase)
`projects`
| column | type | notes |
|---|---|---|
| id | uuid pk | default gen_random_uuid() |
| title | text | project name |
| slug | text unique | URL-friendly |
| client | text | brand name |
| category | text | tvcs / branding / strategy / performance-seo / smm / films / offline |
| industry | text | real-estate / fnb / b2b / ... (for the panel's "View work") |
| thumbnail_url | text | image in Supabase Storage |
| preview_video_url | text null | short muted loop for hover |
| aspect | text | 'short' / 'medium' / 'tall' -> masonry card height |
| featured | bool | shown in the Home card ring |
| sort_order | int | manual ordering |
| published | bool | only published rows are public |
| created_at | timestamptz | default now() |

`clients` (Home wheel): id, name, logo_url, description, website_url, sort_order, published

Security: Row Level Security ON; policy "public can SELECT where published = true". No public writes.

## 5. Folder structure
```
src/
  app/
    layout.tsx            fonts, metadata, SmoothScroll, Header, FixedPill
    page.tsx              Home: Preloader, Hero, CardRing, Clients, Footer
    work/page.tsx         Work grid (server) -> WorkGrid (client)
    globals.css           Tailwind + design tokens (@theme)
  components/
    layout/   Header.tsx  FixedPill.tsx  SmoothScroll.tsx  FooterBar.tsx
    home/     Preloader.tsx  Hero.tsx  CardRing.tsx  Orb.tsx  ClientsWheel.tsx  FooterScene.tsx
    work/     WorkGrid.tsx  SortBy.tsx  ProjectCard.tsx
    ui/       MaskedText.tsx  Logo.tsx
  lib/
    gsap.ts               register plugins once
    supabase.ts           server client
    data.ts               getProjects(), getFeaturedProjects(), getClients()  ('use cache')
    types.ts
public/
  images/ videos/ logos/
supabase/
  schema.sql  seed.sql
docs/
  PLAN.md  AI-NOTES.md
```

## 6. Design system
- Figma is drawn at 5670px = 3.28x a 1728px desktop. All tokens are converted (see rioo-figma/fonts-colors.md).
- Fluid sizing: `clamp(min, value/1728*100vw, max)` so the desktop matches Figma and scales smoothly.
- Breakpoints: mobile < 768, tablet 768-1023, desktop >= 1024 (designed at 1728).
- Colours, radii, blur and type scale live as CSS variables in `@theme` (globals.css).

## 7. Motion system
- `lib/gsap.ts` registers ScrollTrigger, Draggable, InertiaPlugin, Flip once.
- Every animation uses `useGSAP()` so it is cleaned up on unmount (no leaks between pages).
- Lenis drives scroll; ScrollTrigger is updated from Lenis's scroll event.
- `gsap.matchMedia()`: full motion on desktop, lighter motion on mobile,
  near-static for `prefers-reduced-motion`.
- Shared easings: "expo.out" (quick then settle), "power3.inOut" (slow-fast-soft landing).

## 8. Section specs (desktop -> mobile)
| Section | Desktop | Mobile / tablet | Motion |
|---|---|---|---|
| Header | Logo left, nav centered, frosted bar | Logo left, menu button -> full-screen nav overlay | Underline draw on hover, others dim; hide on scroll down |
| Fixed pill | 620x61 bottom center | Full width minus 16px margins, smaller text | Rim highlight sweep on entry |
| Preloader | Intro video -> logo handoff -> logo flies to header -> nav drops in | Same, shorter; video at mobile resolution | Scroll locked until done; once per session |
| Hero | Horizon + glow, 2-line headline, orb peek | Smaller headline, same composition | Blur-in horizon, masked lines, orb rise |
| Cards | Orb grows (scroll-scrubbed), 3D ring of work cards | Smaller orb, ring with fewer bigger cards | Scrubbed orb; ring plays once then rotates slowly |
| Clients | Curved wheel left, logo center, paragraph right | Wheel on top (horizontal swipe), logo + paragraph stacked below | Drag/scroll with momentum + snap; crossfade |
| Footer | Big 2-line headline, links, divider, tagline, animated glow | Stacked, smaller type | Masked reveals; CSS-animated glow loop |
| Work | Sort By + 3-col masonry | 1 col (mobile), 2 col (tablet) | Staggered reveal, FLIP filter, parallax middle col, hover video (desktop only) |

## 9. Performance budget (mobile Lighthouse target: 90+ performance)
- LCP < 2.5s: hero text + background render under the preloader; preloader is an overlay, once per session.
- Images: `next/image`, AVIF/WebP, correct `sizes`, `priority` only on the hero background.
- Video: muted, playsInline, `preload="none"` until needed, mobile-sized encodes, posters.
- JS: motion code split per section; no extra animation libraries.
- Fonts: `next/font` (self-hosted, `display: swap`).
- CLS: fixed sizes/aspect ratios for every media block.
- Glow/blur effects lighter on mobile.

## 10. Accessibility
Semantic HTML (header/nav/main/section/footer), alt text, keyboard focus styles, arrow-key support
for the clients wheel and chips, `prefers-reduced-motion` respected, sufficient contrast.

## 11. Git workflow
- `main`  = production (Vercel production deploy). Only receives merges from `dev`.
- `dev`   = integration branch (Vercel preview). Feature branches merge here via PR.
- `feature/<name>` = one branch per feature, created from `dev`.
- Commits follow Conventional Commits: `feat:`, `fix:`, `style:`, `perf:`, `chore:`, `docs:`.
- Release: PR `dev` -> `main`, tag `v1.0.0`.

Branches in order:
1. `feature/foundation` – tokens, fonts, Lenis, GSAP setup, Header, FixedPill
2. `feature/hero`
3. `feature/preloader`
4. `feature/footer`
5. `feature/supabase-work` – schema, seed, data layer, Work page
6. `feature/clients-wheel`
7. `feature/card-ring`
8. `feature/responsive`
9. `perf/lighthouse`
10. `feature/industry-panel` (if time)

## 12. Timeline
| When | Work |
|---|---|
| Wed evening | Plan, git + GitHub + Vercel, foundation, Hero |
| Thu afternoon | Preloader, Footer, Supabase + Work page |
| Thu night | Clients wheel, Card ring, responsive pass |
| Fri (if available) | Lighthouse fixes, polish, extras, deploy, submission doc |

## 13. Risks and fallbacks
| Risk | Fallback |
|---|---|
| Intro video (riov-1.mp4) not provided | GSAP logo-assembly intro using the SVG logo; noted in README |
| Orb/ring reference videos missing | Follow the written notes + ova-investment.com reference |
| No client logos / project media | Text-based logos + placeholder media in Supabase |
| 3D ring too heavy on mobile | Fewer cards, no blur, static tilt |
| Time | Ship Must tier first; extras only after deploy |

## 14. Deliverables
- Live URL (Vercel) + GitHub repo (public)
- README: run steps, stack, substitutions (font, video), what I'd build next
- Mobile Lighthouse screenshot
- `docs/AI-NOTES.md`: where AI helped and what I decided/verified myself
