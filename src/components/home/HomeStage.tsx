"use client";

import { useRef, useState, type ReactNode } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import type { Project } from "@/lib/types";
import { RingLayer, useRingDriver } from "./CardRing";

/*
  HOME STAGE: Hero -> Cards, one pinned scene.
  The stage is taller than the screen (300svh: ~100svh for the orb to grow, ~100svh to linger on the ring) and its content is sticky, so while you scroll through it
  the screen stays put and the scroll drives the animation:

  ORB (notes): "On scroll, the small orb peeking from the bottom centre rises and grows from its bottom,
  swelling upward and outward until it reaches its final size. As its edge passes over the headline,
  the headline disappears inside the orb. The whole movement is scrubbed to scroll."
  -> One orb element. Its final size/position is the CSS layout (Figma frame 13); the scroll tween starts
     it as the small peeking orb (Figma frame 2) and scrubs it to full size. The headline sits underneath,
     so the growing orb swallows it.

  RING: "The moment the orb reaches full size, the ring animation plays on its own (not scrubbed)."
*/
export default function HomeStage({ featured, children }: { featured: Project[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [ringActive, setRingActive] = useState(false);
  useRingDriver(ringActive, root);

  useGSAP(
    () => {
      const orb = root.current!.querySelector<HTMLElement>("[data-orb]")!;

      // the orb's starting point: a small circle peeking ~half out of the bottom edge
      const startDiameter = () => gsap.utils.clamp(56, 110, window.innerWidth * 0.0411);
      const fullDiameter = () => orb.offsetWidth;
      const startScale = () => startDiameter() / fullDiameter();
      const startY = () => window.innerHeight - startDiameter() * 0.48 - orb.offsetTop;

      gsap.fromTo(
        orb,
        { scale: startScale, y: startY },
        {
          scale: 1,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${window.innerHeight}`,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        },
      );

      // the headline fades as the orb's edge passes over it (backs up the "swallowed by the orb" effect on
      // small screens, where the headline sits close to the orb's final top edge)
      gsap.fromTo(
        "[data-hero] h1",
        { autoAlpha: 1 },
        {
          autoAlpha: 0,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: root.current,
            start: () => `top+=${window.innerHeight * 0.45} top`,
            end: () => `top+=${window.innerHeight * 0.85} top`,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        },
      );

      // ring plays once the orb is (almost) full size. Figma: "plays once and doesn't reverse when
      // scrolling back up. The ring stays in its final position."
      ScrollTrigger.create({
        trigger: root.current,
        start: () => `top+=${window.innerHeight * 0.92} top`,
        once: true,
        onEnter: () => setRingActive(true),
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} data-stage className="relative h-[300svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        {children}

        {/* back half of the ring: behind the orb */}
        <RingLayer projects={featured} layer="back" />

        {/* the orb (wrapper = Hero entry rise/fade, inner = scroll-scrubbed growth) */}
        <div data-orb-entry className="pointer-events-none absolute inset-0">
          <div data-orb className="orb" />
        </div>

        {/* front half of the ring: in front of the orb */}
        <RingLayer projects={featured} layer="front" />
      </div>
    </div>
  );
}
