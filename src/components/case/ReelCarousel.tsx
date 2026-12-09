"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import type { Project } from "@/lib/types";

/*
  REEL CAROUSEL (Figma SMM notes)
  - A row of tall, phone-shaped cards: three fit in view and the fourth is cut off at the right edge,
    a hint that it scrolls.
  - Drag (mouse) or swipe (touch) sideways; trackpads scroll it horizontally. A flick carries on with
    momentum and every move settles on the nearest card (CSS scroll-snap for touch/trackpad, a GSAP
    tween for mouse drags).
  - Two small arrows at the right end fade in when the row is hovered; each click moves one card.
  - The cut-off card fades in fully as it scrolls into view.
  Built on native horizontal scrolling, so it stays smooth on phones and works with the keyboard.
*/
export default function ReelCarousel({ items, hrefFor }: { items: Project[]; hrefFor: (p: Project) => string | undefined }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current!;
    const cards = Array.from(el.children) as HTMLElement[];

    // cards fade with how much of them is visible
    const fade = () => {
      const box = el.getBoundingClientRect();
      for (const c of cards) {
        const r = c.getBoundingClientRect();
        const visible = Math.max(0, Math.min(r.right, box.right) - Math.max(r.left, box.left)) / r.width;
        c.style.opacity = String(0.35 + 0.65 * Math.min(1, visible * 1.1));
      }
    };
    fade();
    el.addEventListener("scroll", fade, { passive: true });

    // mouse drag with momentum + snap
    const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : el.clientWidth / 3);
    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    let samples: { x: number; t: number }[] = [];
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
      samples = [{ x: e.clientX, t: e.timeStamp }];
      gsap.killTweensOf(el);
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 5) return;
      if (!moved) {
        moved = true;
        el.dataset.dragging = "";
        el.setPointerCapture(e.pointerId);
      }
      samples.push({ x: e.clientX, t: e.timeStamp });
      if (samples.length > 6) samples.shift();
      el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      if (!moved) return;
      const a = samples[0];
      const b = samples[samples.length - 1];
      const v = b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0; // px per ms
      const s = step();
      const target = Math.round((el.scrollLeft - v * 260) / s) * s;
      gsap.to(el, {
        scrollLeft: gsap.utils.clamp(0, el.scrollWidth - el.clientWidth, target),
        duration: 0.8,
        ease: "expo.out",
        onComplete: () => delete el.dataset.dragging,
      });
    };
    // a drag shouldn't also count as a click on the card underneath
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("scroll", fade);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
      gsap.killTweensOf(el);
    };
  }, []);

  const nudge = (dir: 1 | -1) => {
    const el = track.current!;
    const cards = el.children as HTMLCollectionOf<HTMLElement>;
    const s = cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : el.clientWidth / 3;
    const target = Math.round(el.scrollLeft / s + dir) * s;
    el.dataset.dragging = ""; // CSS snap off while we animate, or it fights the tween
    gsap.to(el, {
      scrollLeft: gsap.utils.clamp(0, el.scrollWidth - el.clientWidth, target),
      duration: 0.7,
      ease: "expo.out",
      onComplete: () => delete el.dataset.dragging,
    });
  };

  return (
    <div className="reel">
      <div ref={track} className="reel-track" data-lenis-prevent tabIndex={0} aria-label="Reels, scroll sideways">
        {items.map((p) => {
          const href = hrefFor(p);
          const inner = (
            <>
              <Image src={p.image} alt={`${p.client}: ${p.title}`} fill sizes="(max-width: 767px) 60vw, 20vw" className="object-cover" draggable={false} />
              <span className="reel-cap">{p.client}</span>
            </>
          );
          return href ? (
            <Link key={p.slug} href={href} className="reel-card" draggable={false}>
              {inner}
            </Link>
          ) : (
            <div key={p.slug} className="reel-card">
              {inner}
            </div>
          );
        })}
      </div>
      <div className="reel-arrows">
        <button type="button" onClick={() => nudge(-1)} aria-label="Previous">
          ←
        </button>
        <button type="button" onClick={() => nudge(1)} aria-label="Next">
          →
        </button>
      </div>
    </div>
  );
}
