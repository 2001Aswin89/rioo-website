"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import type { Project } from "@/lib/types";

/*
  CARD RING (Figma frame 13 + notes)
  A circular, rotating ring of curved cards around the orb at horizon height, seen from slightly above.
  The front cards are large across the lower middle of the screen; the back of the ring shows as a thin
  edge behind the orb on both sides.

  How it's built (plain CSS 3D, no WebGL):
  - Each card is rotateY(angle) translateZ(radius) inside a "spinner" that rotates the whole ring, inside
    a "world" tilted with rotateX so we look at the ring from slightly above.
  - The orb is a flat element, so it can't hide the back of a 3D ring by itself. The ring is drawn twice:
    one copy BEHIND the orb and one IN FRONT of it. Every frame, each card is shown in the front copy only
    while it is on the near side of the ring, and in the back copy while it is on the far side.
    Result: back cards disappear behind the orb, front cards pass in front of it.

  Animation (notes): plays once when the orb reaches full size (not scrubbed):
  1. A faint, tilted ring of ghostly cards (see-through, colourless, slightly blurred) fades in, back first.
  2. It spins and grows toward the camera while the tilt flattens; cards gain colour and sharpness.
  3. It eases into its final position, then keeps rotating slowly forever. It never reverses.
  Scrolling back above that point folds the ring away again (the orb is shrinking), and scrolling
  down replays the entry from wherever the ring had spun to.
*/

type Props = { projects: Project[]; active: boolean; layer: "back" | "front"; state: RingState };

export type RingState = {
  spin: number; // degrees, rotation of the whole ring
  tilt: number; // degrees, rotateX of the ring (negative = seen from above)
  scale: number;
  ghost: number; // 1 = ghostly (grey, blurred, see-through), 0 = full colour
  alpha: number; // overall opacity
};

export const RING_START: RingState = { spin: -150, tilt: -38, scale: 0.32, ghost: 1, alpha: 0 };
export const RING_END: RingState = { spin: 0, tilt: -12, scale: 1, ghost: 0, alpha: 1 };

/* the arc (as cos of the card's angle) over which a card fades from the back copy to the front copy */
const FADE_FROM = -0.02;
const FADE_TO = 0.3;

/* One copy of the ring (back or front). Rendering is driven by useRingDriver below. */
export function RingLayer({ projects, layer }: Omit<Props, "active" | "state">) {
  const step = 360 / projects.length;
  return (
    <div data-ring-layer={layer} className="ring-scene pointer-events-none absolute inset-0" aria-hidden={layer === "back"}>
      <div data-ring-world className="ring-world">
        <div data-ring-spinner className="ring-spinner">
          {projects.map((p, i) => (
            <figure
              key={p.slug}
              data-ring-card
              data-angle={i * step}
              className="ring-card"
              style={{ transform: `rotateY(${i * step}deg) translateZ(var(--ring-r))` }}
            >
              <div className="ring-card-face">
                <Image src={p.image} alt={layer === "front" ? `${p.client} – ${p.title}` : ""} fill sizes="(max-width: 767px) 45vw, 32vw" className="object-cover" />
              </div>
              <div className="ring-card-back" />
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}

/*
  Drives both layers from one shared state object: applies transforms, swaps cards between the
  back and front copies, and runs the one-time entry + the endless slow spin.
*/
export function useRingDriver(active: boolean, stageRef: React.RefObject<HTMLElement | null>) {
  const state = useRef<RingState>({ ...RING_START });
  const played = useRef(false);

  // render loop: only while the stage is on screen
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const worlds = stage.querySelectorAll<HTMLElement>("[data-ring-world]");
    const spinners = stage.querySelectorAll<HTMLElement>("[data-ring-spinner]");
    const back = Array.from(stage.querySelectorAll<HTMLElement>('[data-ring-layer="back"] [data-ring-card]'));
    const front = Array.from(stage.querySelectorAll<HTMLElement>('[data-ring-layer="front"] [data-ring-card]'));
    const layers = stage.querySelectorAll<HTMLElement>("[data-ring-layer]");
    const angles = back.map((c) => Number(c.dataset.angle));
    const lastMix: number[] = [];
    let lastGhost = -1;

    let last = "";
    const render = () => {
      const s = state.current;
      // nothing moved since the last frame -> no DOM writes at all
      const key = `${s.spin.toFixed(3)}|${s.tilt}|${s.scale}|${s.alpha}|${s.ghost}`;
      if (key === last) return;
      last = key;
      // while the ring is fully transparent, take it out of rendering completely (3D layers cost
      // compositing work even at opacity 0, which made the orb's scroll growth stutter)
      const shown = s.alpha > 0.001;
      layers.forEach((l) => {
        l.style.visibility = shown ? "visible" : "hidden";
        if (!shown) l.style.opacity = "0";
      });
      if (!shown) return;
      const worldT = `rotateX(${s.tilt}deg) scale3d(${s.scale}, ${s.scale}, ${s.scale})`;
      const spinT = `rotateY(${s.spin}deg)`;
      worlds.forEach((w) => (w.style.transform = worldT));
      spinners.forEach((sp) => (sp.style.transform = spinT));
      layers.forEach((l) => (l.style.opacity = String(s.alpha)));

      // Near or far side? The orb is flat and the ring passes over it, so a hard swap between the
      // back copy (behind the orb) and the front copy (in front of it) made each card pop through
      // the orb as it turned side-on. Instead the front copy fades in over a short arc while the
      // card comes round, so it emerges from the orb rather than jumping over it.
      const base = 1 - s.ghost * 0.65;
      angles.forEach((a, i) => {
        const z = Math.cos(((a + s.spin) * Math.PI) / 180); // > 0 = facing us (near side)
        const t = Math.min(1, Math.max(0, (z - FADE_FROM) / (FADE_TO - FADE_FROM)));
        const k = Math.round(t * t * (3 - 2 * t) * 100) / 100; // smoothstep, rounded so unchanged frames skip the DOM
        const key = k * 1000 + base;
        if (lastMix[i] === key) return;
        lastMix[i] = key;
        // "inherit", not "visible": a child set to visible would stay on screen when its layer is hidden
        front[i].style.visibility = k > 0 ? "inherit" : "hidden";
        front[i].style.opacity = String(base * k);
        back[i].style.visibility = k < 1 ? "inherit" : "hidden";
        back[i].style.opacity = String(base);
      });

      // ghostly -> full colour (only touch the filter while it changes)
      if (s.ghost !== lastGhost) {
        const g = s.ghost;
        const f = g > 0.001 ? `grayscale(${g}) blur(${(g * 4).toFixed(2)}px)` : "none";
        [...back, ...front].forEach((c) => (c.style.filter = f));
        lastGhost = g;
      }
    };

    render();
    let running = false;
    const start = () => {
      if (!running) {
        gsap.ticker.add(render);
        running = true;
      }
    };
    const stop = () => {
      if (running) {
        gsap.ticker.remove(render);
        running = false;
      }
    };
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(stage);
    return () => {
      io.disconnect();
      stop();
    };
  }, [stageRef]);

  // entry when the orb reaches full size; exit when you scroll back above that point, so the ring
  // never floats over the hero once the orb has shrunk again. Each entry starts from where the ring
  // has spun to, so it never jumps or turns backwards.
  const entry = useRef<gsap.core.Timeline | null>(null);
  const spin = useRef<gsap.core.Tween | null>(null);
  useEffect(() => {
    const s = state.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!active) {
      if (!played.current) return;
      entry.current?.kill();
      spin.current?.kill();
      if (reduce) return void Object.assign(s, { alpha: 0 });
      // fold back into the orb: fade, shrink and tilt away together, quickly
      entry.current = gsap.timeline().to(s, { alpha: 0, scale: 0.6, tilt: -30, ghost: 0.6, duration: 0.45, ease: "power2.in" });
      return;
    }

    played.current = true;
    entry.current?.kill();
    spin.current?.kill();
    if (reduce) return void Object.assign(s, { ...RING_END, spin: s.spin });

    // a fresh entry starts from the ghostly, tilted start; a re-entry while still fading out picks up
    // from there. Either way the spin only moves forward from where it is now (no jumps).
    const fresh = s.alpha < 0.01;
    if (fresh) Object.assign(s, { ...RING_START, spin: s.spin });
    const end = s.spin + (fresh ? -RING_START.spin : 40);
    entry.current = gsap
      .timeline()
      .to(s, { alpha: 1, duration: 0.6, ease: "power1.out" }, 0)
      .to(s, { spin: end, scale: 1, tilt: RING_END.tilt, duration: 2.6, ease: "power3.out" }, 0.15)
      .to(s, { ghost: 0, duration: 1.6, ease: "power2.inOut" }, 0.7)
      // then keep rotating slowly and continuously
      .add(() => {
        spin.current = gsap.to(s, { spin: "+=360", duration: 80, ease: "none", repeat: -1 });
      });
  }, [active]);

  useEffect(
    () => () => {
      entry.current?.kill();
      spin.current?.kill();
    },
    [],
  );
}
