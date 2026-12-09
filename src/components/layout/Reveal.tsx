"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";

/*
  Scroll reveals for the inner pages (once only):
  - [data-reveal]        fades in and rises gently
  - [data-reveal="wipe"] opens with a clip-path wipe from bottom to top, settling from slightly larger
  - [data-reveal="line"] a thin divider that draws from left to right
  - [data-mask-line]     a heading line that slides up from behind its mask
*/
export default function Reveal({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        gsap.fromTo(q("[data-mask-line]"), { yPercent: 110 }, { yPercent: 0, duration: 1.3, stagger: 0.12, ease: "expo.out", delay: 0.1 });

        ScrollTrigger.batch(q("[data-reveal='']"), {
          once: true,
          start: "top 90%",
          onEnter: (b) => gsap.fromTo(b, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease: "expo.out" }),
        });
        ScrollTrigger.batch(q("[data-reveal='wipe']"), {
          once: true,
          start: "top 88%",
          onEnter: (b) =>
            gsap.fromTo(
              b,
              { clipPath: "inset(100% 0% 0% 0%)", scale: 1.08 },
              { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.3, stagger: 0.1, ease: "expo.out" },
            ),
        });
        ScrollTrigger.batch(q("[data-reveal='line']"), {
          once: true,
          start: "top 92%",
          onEnter: (b) => gsap.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "expo.out", transformOrigin: "0 50%" }),
        });
      });
    },
    { scope: root },
  );
  return <div ref={root}>{children}</div>;
}
