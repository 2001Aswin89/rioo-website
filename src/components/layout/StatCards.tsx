"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/*
  Services page stat cards (Figma SERVICES "Impact" row): dark grey cards with a thin border, a large
  number top-left and a label + one line at the bottom. They fade in and rise one after another; each
  number counts up from zero, slowing as it lands, when its card appears.
  The numbers are counted from the site's own data (no invented metrics).
*/
type Stat = { value: number; suffix?: string; label: string; line: string };

export default function StatCards({ stats }: { stats: Stat[] }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-stat]", root.current);
        gsap.fromTo(
          cards,
          { autoAlpha: 0, y: 30 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            stagger: 0.1,
            ease: "expo.out",
            scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
          },
        );
        cards.forEach((card, i) => {
          const num = card.querySelector<HTMLElement>("[data-num]")!;
          const counter = { v: 0 };
          gsap.to(counter, {
            v: stats[i].value,
            duration: 1.8,
            delay: i * 0.1,
            ease: "power3.out", // slows down as it lands
            scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
            onUpdate: () => (num.textContent = String(Math.round(counter.v))),
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="stats">
      {stats.map((s) => (
        <div key={s.label} data-stat className="stat">
          <p className="stat-num">
            <span data-num>{s.value}</span>
            {s.suffix}
          </p>
          <div>
            <p className="stat-label">{s.label}</p>
            <p className="stat-line">{s.line}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
