"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import type { Project } from "@/lib/types";
import ReelCarousel from "./ReelCarousel";

/*
  Right column of a case study. One layout per kind of work (Figma TVCS / BRANDING / WEB / SMM frames):
    film     (TVCs, Films)                     - main media, then more from the category
    branding (Branding, Strategy, Offline)     - hero, wide banner, three tall blocks, closing block
    web      (Web & Mobile)                    - browser frame with a slow scrolling preview, 2x2 highlights
    social   (Social Media, Performance & SEO) - phone-shaped reel carousel, large media block

  RIOO's company profile has one image per project, so the extra media slots show other projects from
  the same category (each one is a link to that case study) instead of invented content.

  Entry (on load and when switching projects):
    1. If you came from a Work card, the main media FLIPs from that card's position into place.
    2. Title slides up from behind its mask; service tags fade in one after another.
    3. Strategy / Our Approach / The Result rows fade in and rise one after another.
    4. Media blocks reveal with a bottom-to-top clip-path wipe as they scroll into view.
*/
import { FLIP_KEY } from "@/lib/flip";
type Kind = "film" | "branding" | "web" | "social";
const KIND: Record<string, Kind> = {
  tvcs: "film",
  films: "film",
  branding: "branding",
  strategy: "branding",
  offline: "branding",
  web: "web",
  smm: "social",
  "performance-seo": "social",
};

function Media({ p, className, sizes, hero, href }: { p: Project; className: string; sizes: string; hero?: boolean; href?: string }) {
  const img = (
    <Image
      src={p.image}
      alt={`${p.client}: ${p.title}`}
      fill
      sizes={sizes}
      className="object-cover"
      priority={hero}
    />
  );
  return (
    <figure className={`case-media ${className}`} data-case-hero={hero ? "" : undefined} data-wipe={hero ? undefined : ""}>
      {href ? (
        <Link href={href} className="case-media-link" aria-label={`${p.client}: ${p.title}`}>
          {img}
          <figcaption>
            {p.client} · {p.title}
          </figcaption>
        </Link>
      ) : (
        img
      )}
    </figure>
  );
}

export default function CaseStudy({ project: p, categoryLabel, related }: { project: Project; categoryLabel: string; related: Project[] }) {
  const root = useRef<HTMLElement>(null);
  const kind = KIND[p.category] ?? "film";
  const link = (r: Project) => `/work/${r.category}/${r.slug}`;

  useGSAP(
    () => {
      // Back/forward can bring back this page's DOM as it was when we left it (faded out by the
      // sidebar's exit animation), so always start from fully visible.
      gsap.set(root.current, { autoAlpha: 1, y: 0 });
      const q = gsap.utils.selector(root);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let from: { slug: string; rect: { x: number; y: number; w: number; h: number } } | null = null;
      try {
        from = JSON.parse(sessionStorage.getItem(FLIP_KEY) || "null");
        sessionStorage.removeItem(FLIP_KEY);
      } catch {}
      if (reduce) return;

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      const hero = q("[data-case-hero]")[0] as HTMLElement | undefined;

      // 1. FLIP from the Work card (if that's where we came from)
      if (hero && from?.slug === p.slug) {
        const r = hero.getBoundingClientRect();
        tl.fromTo(
          hero,
          { x: from.rect.x - r.left, y: from.rect.y - r.top, scaleX: from.rect.w / r.width, scaleY: from.rect.h / r.height, transformOrigin: "0 0" },
          { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 1, ease: "power2.inOut", clearProps: "transform" },
          0,
        );
      } else if (hero) {
        tl.fromTo(hero, { clipPath: "inset(100% 0 0 0)", scale: 1.06 }, { clipPath: "inset(0% 0 0 0)", scale: 1, duration: 1.3 }, 0.35);
      }
      // 2-3. title, tags, text rows
      tl.fromTo(q("[data-case-line]"), { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.08 }, 0.05)
        .fromTo(q("[data-case-tag]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.04 }, 0.35)
        .fromTo(q("[data-case-row]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1 }, 0.5);

      // 4. media blocks wipe in as they scroll into view
      ScrollTrigger.batch(q("[data-wipe]"), {
        once: true,
        start: "top 90%",
        onEnter: (b) =>
          gsap.fromTo(b, { clipPath: "inset(100% 0 0 0)", scale: 1.06 }, { clipPath: "inset(0% 0 0 0)", scale: 1, duration: 1.2, stagger: 0.1, ease: "expo.out" }),
      });
    },
    { scope: root },
  );

  const rows = [
    { label: "Strategy", text: p.strategy },
    { label: "Our Approach", text: p.approach },
    { label: "The Result", text: p.result },
  ].filter((r) => r.text);

  return (
    <article ref={root} data-case-content className={`case-content case-${kind}`}>
      <header className="case-head">
        <p className="case-eyebrow">
          <span className="block overflow-hidden">
            <span data-case-line className="block">
              {categoryLabel} · {p.title}
            </span>
          </span>
        </p>
        <h1 className="case-title">
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-case-line className="block">
              {p.client}
            </span>
          </span>
        </h1>
        {p.services.length > 0 && (
          <ul className="case-tags" aria-label="Services">
            {p.services.map((s) => (
              <li key={s} data-case-tag>
                {s}
              </li>
            ))}
          </ul>
        )}
      </header>

      <dl className="case-rows">
        {rows.map((r) => (
          <div key={r.label} data-case-row className="case-row">
            <dt>{r.label}</dt>
            <dd>{r.text}</dd>
          </div>
        ))}
      </dl>

      {kind === "film" && (
        <>
          <Media p={p} hero className="aspect-video" sizes="(max-width: 1023px) 92vw, 68vw" />
          {related.length > 0 && (
            <section className="case-more">
              <h2 data-case-row>More {categoryLabel}</h2>
              <div className="case-grid-2">
                {related.slice(0, 2).map((r) => (
                  <Media key={r.slug} p={r} href={link(r)} className="aspect-video" sizes="(max-width: 767px) 92vw, 34vw" />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {kind === "branding" && (
        <div className="case-stack">
          <Media p={p} hero className="aspect-video" sizes="(max-width: 1023px) 92vw, 68vw" />
          {/* wide banner: a strip of the same key visual */}
          <figure data-wipe className="case-media case-banner">
            <Image src={p.image} alt="" fill sizes="(max-width: 1023px) 92vw, 68vw" className="object-cover" />
          </figure>
          {related.length > 0 && (
            <div className={related.length >= 3 ? "case-grid-3" : "case-grid-2"}>
              {related.slice(0, 3).map((r) => (
                <Media key={r.slug} p={r} href={link(r)} className="aspect-[3/4]" sizes="(max-width: 767px) 92vw, 22vw" />
              ))}
            </div>
          )}
          {related[3] && <Media p={related[3]} href={link(related[3])} className="aspect-video" sizes="(max-width: 1023px) 92vw, 68vw" />}
        </div>
      )}

      {kind === "web" && (
        <>
          <figure data-case-hero className="case-browser">
            <div className="case-browser-bar" aria-hidden="true">
              <span />
              <span />
              <span />
              <em>{p.client.toLowerCase().replace(/\s+/g, "")}.com</em>
            </div>
            <div className="case-browser-view">
              <Image src={p.image} alt={`${p.client} website`} fill priority sizes="(max-width: 1023px) 92vw, 68vw" className="case-browser-img object-cover" />
            </div>
          </figure>
          <section className="case-more">
            <h2 data-case-row>See the highlights of this website</h2>
            {/* four close-ups of different parts of the same page */}
            <div className="case-grid-2">
              {["0% 0%", "100% 0%", "0% 100%", "100% 100%"].map((pos) => (
                <figure key={pos} data-wipe className="case-media aspect-video">
                  <Image src={p.image} alt="" fill sizes="(max-width: 767px) 92vw, 34vw" className="object-cover" style={{ objectPosition: pos, transform: "scale(1.6)", transformOrigin: pos }} />
                </figure>
              ))}
            </div>
          </section>
        </>
      )}

      {kind === "social" && (
        <>
          <section className="case-more">
            <h2 data-case-row>Reels &amp; posts</h2>
            <ReelCarousel items={[p, ...related]} hrefFor={(r) => (r.slug === p.slug ? undefined : link(r))} />
          </section>
          <Media p={p} hero className="aspect-video" sizes="(max-width: 1023px) 92vw, 68vw" />
        </>
      )}

      <div data-case-end aria-hidden="true" />
    </article>
  );
}
