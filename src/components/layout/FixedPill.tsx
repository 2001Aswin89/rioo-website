"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { lockScroll, unlockScroll } from "@/lib/lenis";

/*
  The glossy pill fixed at the bottom center of the Home page:
  "We create across industries^ in every form^"

  Centering uses inset-x-0 + mx-auto + w-fit (no CSS transform), so GSAP can animate the pill's
  transform freely and the pill always grows evenly from its center.
  Why <span role="button"> instead of <button>: a <button> is laid out as its own box, so the browser
  snapped it to the pixel grid separately from the text around it and the words moved unevenly on hover.

  INDUSTRIES / FORMS PANEL (Figma frame 9 + notes)
  - Click "industries^": the word turns bold and the ^ flips. The headline fades and drifts up, the
    page dims, and the panel grows out of the pill: a thin strip the width of the pill expands upward
    and outward (slow - fast - soft landing). The horizon light gathers into a warm spotlight under the
    panel. The chips rise in row by row, then the thumbnail of the selected industry settles in.
  - Click a chip: it fills white, the thumbnail crossfades (new image settles from slightly larger) and a
    "View work" link opens the Work page filtered to it. Arrow keys move between chips, Enter selects.
  - "form^" opens the same panel with RIOO's formats. Clicking the other word while open swaps the
    chips and thumbnail in place. Esc, the close button, clicking outside or the same word closes it.
  - Page scroll is locked while the panel is open.
*/

export type PanelItem = { value: string; label: string; image: string; href: string };
type Mode = "industries" | "forms";

function PillLink({
  label,
  expanded,
  onToggle,
  children,
  ...data
}: {
  label: string;
  expanded: boolean;
  onToggle: (e: { currentTarget: EventTarget | null }) => void;
  children: ReactNode;
  [key: `data-${string}`]: boolean;
}) {
  const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onToggle(e);
    }
  };
  return (
    <span
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      aria-controls="pill-panel"
      aria-label={label}
      className="pill-link"
      onClick={onToggle}
      onKeyDown={onKeyDown}
      {...data}
    >
      {children}
      <span className="caret" aria-hidden="true">
        ^
      </span>
    </span>
  );
}

export default function FixedPill({ panels }: { panels?: Record<Mode, PanelItem[]> }) {
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode | null>(null); // which panel is open (null = closed)
  const [shown, setShown] = useState<Mode>("industries"); // which list the panel shows (kept while closing)
  const [selected, setSelected] = useState<Record<Mode, string>>({
    industries: panels?.industries[0]?.value ?? "",
    forms: panels?.forms[0]?.value ?? "",
  });
  const tl = useRef<gsap.core.Timeline | null>(null);
  const swapping = useRef(false);
  const opener = useRef<HTMLElement | null>(null);

  const items = panels?.[shown] ?? [];
  const current = items.find((i) => i.value === selected[shown]) ?? items[0];

  // ---------- open / close ----------
  const buildOpen = () => {
    const el = root.current!;
    const panel = el.querySelector<HTMLElement>("[data-panel]")!;
    const pill = el.querySelector<HTMLElement>("[data-pill]")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // the panel ends just above the pill
    const pr = pill.getBoundingClientRect();
    panel.style.setProperty("--panel-bottom", `${window.innerHeight - pr.top + Math.max(12, window.innerWidth * 0.012)}px`);
    const r = panel.getBoundingClientRect();
    // start: a thin strip as wide as the pill, at the panel's bottom edge
    const side = Math.max(0, (r.width - pr.width) / 2);
    const from = `inset(${r.height - 6}px ${side}px 0px ${side}px round 999px)`;
    const to = `inset(0px 0px 0px 0px round ${Math.min(28, window.innerWidth * 0.0126)}px)`;
    const headline = document.querySelectorAll("[data-hero] h1 > span");

    gsap.set(panel, { visibility: "visible" }); // now (not on the first tick), so focus can move into it
    const t = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
    t.to("[data-panel-backdrop]", { autoAlpha: 1, duration: 0.5, ease: "power1.out" }, 0)
      .to(headline, { autoAlpha: 0, y: -24, duration: 0.6, stagger: 0.05, ease: "power2.out" }, 0)
      .fromTo(panel, { clipPath: from }, { clipPath: to, duration: reduce ? 0.01 : 1, ease: "power2.inOut" }, 0.08)
      .fromTo("[data-spotlight]", { autoAlpha: 0, scaleX: 3.2 }, { autoAlpha: 1, scaleX: 1, duration: 1.1, ease: "power3.out" }, 0.15)
      .fromTo("[data-chip]", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.03 }, 0.7)
      // move keyboard focus to the selected chip once it's visible (hidden elements can't take focus)
      .call(() => {
        if (t.reversed()) return;
        el.querySelector<HTMLElement>("[data-chip][aria-checked='true']")?.focus({ preventScroll: true });
      }, undefined, 0.72)
      .fromTo("[data-panel-media]", { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.9 }, 0.95);
    return t;
  };

  const open = (m: Mode, from: HTMLElement | null) => {
    opener.current = from;
    lockScroll();
    setShown(m);
    setMode(m);
    // build after React has rendered the right chips
    requestAnimationFrame(() => {
      tl.current?.kill();
      tl.current = buildOpen();
      tl.current.play(0);
    });
  };

  const close = () => {
    setMode(null);
    const t = tl.current;
    const done = () => {
      gsap.set("[data-panel]", { visibility: "hidden" });
      unlockScroll();
    };
    if (t) {
      t.eventCallback("onReverseComplete", done);
      t.timeScale(1.7).reverse();
    } else done();
    opener.current?.focus({ preventScroll: true });
  };

  // the other word while open: swap the chips and thumbnail in place
  const swap = (m: Mode) => {
    swapping.current = true;
    setMode(m);
    gsap.to(["[data-chip]", "[data-panel-media]"], {
      autoAlpha: 0,
      y: -8,
      duration: 0.2,
      ease: "power1.in",
      onComplete: () => setShown(m),
    });
  };

  const toggle = (m: Mode, e: { currentTarget: EventTarget | null }) => {
    if (!panels) return;
    if (mode === m) close();
    else if (mode) swap(m);
    else open(m, e.currentTarget as HTMLElement | null);
  };

  // after a swap re-render: bring the new chips + thumbnail in
  useGSAP(
    () => {
      if (!swapping.current) return;
      swapping.current = false;
      gsap.fromTo("[data-chip]", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.025, ease: "expo.out" });
      gsap.fromTo("[data-panel-media]", { autoAlpha: 0, y: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: "expo.out", delay: 0.15 });
    },
    { scope: root, dependencies: [shown] },
  );

  // Leaving the page (a nav link) while the panel is open: undo everything it changed outside itself,
  // or the next page would stay scroll-locked and the headline would come back hidden.
  const openRef = useRef(false);
  useEffect(() => {
    openRef.current = mode !== null;
  }, [mode]);
  useEffect(() => {
    // React may keep this page alive in the background and show it again on Back/Forward:
    // always come back with the panel closed
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting UI state after the page is shown again
    setMode(null);
    return () => {
      tl.current?.kill();
      tl.current = null;
      if (openRef.current) unlockScroll();
      gsap.set("[data-panel]", { visibility: "hidden", clearProps: "clipPath" });
      gsap.set("[data-panel-backdrop]", { autoAlpha: 0 });
      gsap.set("[data-hero] h1 > span", { clearProps: "opacity,visibility,transform" });
    };
  }, []);

  // Esc closes; Tab stays inside the panel while it's open
  useEffect(() => {
    if (!mode) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const panel = root.current!.querySelector<HTMLElement>("[data-panel]")!;
        const focusables = Array.from(panel.querySelectorAll<HTMLElement>("button[tabindex='0'], a[href], [data-close]"));
        const pillWords = Array.from(root.current!.querySelectorAll<HTMLElement>(".pill-link"));
        const ring = [...focusables, ...pillWords];
        const i = ring.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        ring[(i + (e.shiftKey ? -1 : 1) + ring.length) % ring.length]?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]); // close() only uses refs and state setters

  // chips: arrow keys move focus (roving tabindex), Enter / Space / click selects
  const onChipKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const chips = Array.from(root.current!.querySelectorAll<HTMLElement>("[data-chip]"));
    chips[(index + keys[e.key] + chips.length) % chips.length]?.focus();
  };
  const select = (value: string) => setSelected((s) => ({ ...s, [shown]: value }));

  return (
    <div ref={root}>
      {/* page dim + warm spotlight on the floor under the panel */}
      <div data-panel-backdrop className="panel-backdrop" onClick={() => mode && close()} aria-hidden="true">
        <span data-spotlight className="panel-spotlight" />
      </div>

      {panels && (
        <div
          id="pill-panel"
          data-panel
          className="pill-panel"
          role="dialog"
          aria-modal="true"
          aria-label={shown === "industries" ? "Industries we work across" : "Forms we work in"}
          aria-hidden={!mode}
        >
          <button type="button" data-close className="panel-close" onClick={close} tabIndex={mode ? 0 : -1}>
            <span className="sr-only">Close</span>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </button>

          <div data-panel-media className="panel-media">
            <div className="panel-thumb">
              {items.map((it) => (
                <Image
                  key={`${shown}-${it.value}`}
                  src={it.image}
                  alt=""
                  fill
                  sizes="(max-width: 767px) 86vw, 34vw"
                  data-on={it.value === current?.value ? "" : undefined}
                />
              ))}
            </div>
            {current && (
              <Link key={current.value} href={current.href} className="panel-view" tabIndex={mode ? 0 : -1}>
                View {current.label} work <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>

          <div role="radiogroup" aria-label={shown === "industries" ? "Industries" : "Forms"} className="panel-chips">
            {items.map((it, i) => {
              const on = it.value === current?.value;
              return (
                <button
                  key={`${shown}-${it.value}`}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  data-chip
                  tabIndex={mode && on ? 0 : -1}
                  className="panel-chip"
                  onClick={() => select(it.value)}
                  onKeyDown={(e) => onChipKey(e, i)}
                >
                  {it.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div
        data-pill
        className="pill fixed inset-x-0 bottom-[clamp(20px,4.1vw,72px)] z-40 mx-auto flex w-fit items-center whitespace-nowrap rounded-full px-[clamp(18px,1.9vw,36px)] py-[clamp(12px,1.05vw,20px)] text-pill max-md:w-[calc(100vw-32px)] max-md:justify-center max-md:whitespace-normal max-md:text-center max-md:text-[13.5px]"
      >
        <span data-pill-sheen className="pill-sheen" aria-hidden="true" />
        <p className="relative">
          We create across{" "}
          <PillLink label="Industries" expanded={mode === "industries"} onToggle={(e) => toggle("industries", e)} data-pill-industries>
            industries
          </PillLink>{" "}
          in every{" "}
          <PillLink label="Forms" expanded={mode === "forms"} onToggle={(e) => toggle("forms", e)} data-pill-forms>
            form
          </PillLink>
        </p>
      </div>
    </div>
  );
}
