"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/*
  FOOTER (Figma frame "MacBook Pro 16 - 15")
  Layout: black background; centred two-line bold headline; "About" (underlined) + "Get in touch" (bold);
  a thin full-width divider; tagline + address; the RIOO orb glow rising from the bottom centre
  behind the fixed pill.

  Orb glow: soft, blurred RIOO colours (pink, magenta, orange, purple) rising from the bottom edge,
  always moving - it breathes, shifts and swirls in a seamless loop. Built with layered CSS gradients
  that only animate transform/opacity (GPU-friendly), instead of a video or WebGL, to stay fast on phones.

  On scroll into view: headline lines rise from behind a mask one after the other, then the links,
  divider, tagline and address fade up. The glow fades up from the bottom at the same time.
*/
export default function FooterScene() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(
        { reduce: "(prefers-reduced-motion: reduce)", motion: "(prefers-reduced-motion: no-preference)" },
        (ctx) => {
          if (ctx.conditions?.reduce) return; // everything simply stays visible

          const tl = gsap.timeline({
            defaults: { ease: "expo.out" },
            scrollTrigger: { trigger: root.current, start: "top 65%", once: true },
          });

          tl.fromTo(q("[data-glow]"), { yPercent: 35, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 2.2, ease: "power3.out" }, 0)
            .fromTo(q("[data-line]"), { yPercent: 110 }, { yPercent: 0, duration: 1.3, stagger: 0.15 }, 0.1)
            .fromTo(
              q("[data-fade]"),
              { y: 24, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.1 },
              0.55,
            );
        },
      );
    },
    { scope: root },
  );

  return (
    <footer ref={root} data-footer className="relative h-svh min-h-[560px] overflow-hidden bg-[#020202]">
      {/* film grain, like the Figma noise effect */}
      <div aria-hidden="true" className="noise pointer-events-none absolute inset-0" />

      {/* Animated orb glow rising from the bottom centre */}
      <div aria-hidden="true" data-glow className="footer-glow">
        <span className="glow-blob glow-blob--orange" />
        <span className="glow-blob glow-blob--magenta" />
        <span className="glow-blob glow-blob--purple" />
        <span className="glow-blob glow-blob--pink" />
        <span className="glow-blob glow-blob--core" />
      </div>

      {/* Headline */}
      <h2 className="absolute inset-x-0 top-[33.8%] px-4 text-center text-footer font-medium max-md:top-[24%] max-md:text-[clamp(22px,6.4vw,30px)]">
        <span className="block overflow-hidden pb-[0.1em]">
          <span data-line className="block">
            Good work gets noticed.
          </span>
        </span>
        <span className="block overflow-hidden pb-[0.1em]">
          <span data-line className="block">
            Great work gets remembered.
          </span>
        </span>
      </h2>

      {/* Links */}
      <nav
        aria-label="Footer"
        className="absolute inset-x-0 top-[44.6%] flex justify-center gap-[clamp(32px,4.2vw,80px)] text-body max-md:top-[38%]"
      >
        <Link prefetch={false} data-fade href="/about" className="font-light underline decoration-[1.5px] underline-offset-[0.35em] hover:opacity-70">
          About
        </Link>
        <Link prefetch={false} data-fade href="/contact" className="font-medium hover:opacity-70">
          Get in touch
        </Link>
      </nav>

      {/* Divider */}
      <div data-fade aria-hidden="true" className="absolute inset-x-0 top-[62.5%] h-px bg-white/45 max-md:top-[52%]" />

      {/* Tagline + address */}
      <address className="absolute inset-x-0 top-[69.6%] px-6 text-center text-body not-italic max-md:top-[57%] max-md:text-[14px]">
        <p data-fade className="font-medium">
          A global driven creative agency based in India
        </p>
        <p data-fade className="mx-auto mt-[0.35em] max-w-[34em] font-light">
          81, First Floor, 1st Main Road, T Nanjundappa Rd, Sampangi Rama Nagara, Bengaluru, Karnataka 560027
        </p>
      </address>
    </footer>
  );
}
