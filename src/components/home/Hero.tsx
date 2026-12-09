"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/*
  HERO (Figma frame 2)
  Layout: dark horizon background with a warm glow, a two-line headline just above the horizon,
  and a small orb peeking up from the bottom edge (it grows into the big orb in the Cards scene later).

  Entry animation (from the designer's notes):
  1. Background brightens in from dark; the horizon comes in with a HORIZONTAL motion blur that
     clears as it sharpens, widening outward from a thin sliver at the center. Quick start, slow settle.
  2. Each headline line slides up from behind a mask while fading in; line 2 just after line 1.
  3. Shortly after, the pill fades in and rises; a soft highlight sweeps once across its chrome rim.
  4. Last, the orb rises gently into its peek position with a fade.
*/
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const pill = document.querySelector("[data-pill]");
      const sheen = document.querySelector("[data-pill-sheen]");
      const blur = root.current?.querySelector("#hero-hblur feGaussianBlur");

      const mm = gsap.matchMedia();
      mm.add(
        { reduce: "(prefers-reduced-motion: reduce)", motion: "(prefers-reduced-motion: no-preference)" },
        (ctx) => {
          // Reduced motion: just show everything, no movement.
          if (ctx.conditions?.reduce) {
            gsap.set([q("[data-line]"), q("[data-orb]"), q("[data-horizon]"), pill], { autoAlpha: 1 });
            return;
          }

          const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });

          tl
            // 1. horizon: thin sliver -> full width, horizontal blur clears, brightness comes up
            .fromTo(q("[data-horizon]"), { scaleX: 0.06, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, duration: 2.2 }, 0)
            .fromTo(q("[data-hero-bg]"), { filter: "brightness(0.25)" }, { filter: "brightness(1)", duration: 2.4, ease: "power2.out" }, 0)
            .set(q("[data-horizon]"), { filter: "none" }) // drop the SVG filter afterwards (saves GPU work)
            // 2. headline lines rise from behind their masks
            .fromTo(q("[data-line]"), { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.4, stagger: 0.14 }, 0.55)
            // 3. pill rises in, then the chrome highlight sweeps left -> right once
            .fromTo(pill, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.3 }, 0.8)
            .fromTo(sheen, { backgroundPosition: "120% 0" }, { backgroundPosition: "-30% 0", duration: 1.5, ease: "power2.inOut" }, 1.25)
            // 4. orb rises into its peek position
            .fromTo(q("[data-orb]"), { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.5 }, 1.35);

          // horizontal motion blur clears as the horizon sharpens
          if (blur) tl.fromTo(blur, { attr: { stdDeviation: "60 0" } }, { attr: { stdDeviation: "0 0" }, duration: 2 }, 0);

          // Wait for the preloader if there is one; otherwise play right away.
          const play = () => tl.play();
          if (document.documentElement.dataset.intro === "playing") {
            window.addEventListener("rioo:preloader-done", play, { once: true });
          } else {
            play();
          }
          return () => window.removeEventListener("rioo:preloader-done", play);
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} data-hero className="relative h-svh overflow-hidden bg-black" aria-label="Intro">
      {/* SVG filter used for the horizontal-only motion blur (stdDeviation "x y") */}
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <filter id="hero-hblur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="0 0" />
        </filter>
      </svg>

      {/* Background: charcoal edges lifting to warm grey, horizon line + beige glow (from Figma) */}
      <div data-horizon className="absolute inset-0 origin-center" style={{ filter: "url(#hero-hblur)" }}>
        <div data-hero-bg className="absolute inset-0">
          <Image
            src="/images/hero-horizon.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      </div>

      {/* Headline: centered, just above the horizon. Each line sits in its own mask. */}
      <h1 className="absolute inset-x-0 top-[40.6%] text-center text-hero font-light max-md:top-[38%]">
        <span className="block overflow-hidden pb-[0.08em]">
          <span data-line className="block">We create ideas</span>
        </span>
        <span className="block overflow-hidden pb-[0.08em]">
          <span data-line className="block">that echo.</span>
        </span>
      </h1>

      {/* Small dark-blue orb peeking up from the bottom edge, centered under the pill.
          Outer div positions it (57% of it sits below the screen edge); inner div is what GSAP animates. */}
      <div className="absolute inset-x-0 bottom-0 mx-auto aspect-[1557/1010] w-[clamp(96px,7.64vw,170px)] translate-y-[57%]">
        <div data-orb className="relative h-full w-full">
          <Image src="/images/orb.png" alt="" fill sizes="170px" className="object-contain" />
        </div>
      </div>
    </section>
  );
}
