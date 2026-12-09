"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { lockScroll, unlockScroll } from "@/lib/lenis";

/*
  PRELOADER (Figma notes)
  1. INTRO: play RIOO's intro video full-screen on black. Muted, autoplay, playsinline, no controls,
     no loop. Logo, nav and page stay hidden and scroll is locked while it plays.
  2. HANDOFF: on the last frame, place the RIOO logo SVG exactly over the logo in the video
     (same position, size, colour), fade it in quickly so the switch is invisible, hide the video,
     hold the centred logo briefly.
  3. LOGO TO TOP LEFT: the logo shrinks and moves to the header's top-left spot in one smooth
     diagonal (slow -> fast -> soft landing), scaling from its top-left corner. Only one logo on screen.
  4. NAV FADES IN: nav items fade in and drop into place left -> right. Then unlock scroll.

  Extras: plays once per browser session, "Skip intro" button + Esc key, skipped for reduced motion,
  and falls back straight to the logo if the video can't autoplay.
*/

const SEEN_KEY = "rioo-intro-seen";
const VIDEO = { w: 1280, h: 720 }; // intro video size
// Where the logo sits in the video's last frame (measured from the frame, in video pixels)
const LOGO_IN_VIDEO = { cx: 676, cy: 370.5, w: 872 };
const LOGO_RATIO = 135.5 / 368; // height / width of rioo-logo.svg

export default function Preloader() {
  const [active, setActive] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const logo = useRef<HTMLImageElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const started = useRef(false);

  function finish() {
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    document.documentElement.dataset.intro = "done";
    unlockScroll();
    setActive(false);
  }

  function handoff(early = false) {
    if (started.current || !root.current || !video.current || !logo.current) return;
    started.current = true;
    const v = video.current;
    const l = logo.current;
    const overlay = root.current;
    v.pause();

    // Where the video's logo is on screen (the video uses object-fit: contain)
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const s = Math.min(vw / VIDEO.w, vh / VIDEO.h);
    const ox = (vw - VIDEO.w * s) / 2;
    const oy = (vh - VIDEO.h * s) / 2;
    const w = LOGO_IN_VIDEO.w * s;
    const h = w * LOGO_RATIO;
    const left = ox + LOGO_IN_VIDEO.cx * s - w / 2;
    const top = oy + LOGO_IN_VIDEO.cy * s - h / 2;

    // Landing spot: the header logo
    const headerLogo = document.querySelector<HTMLElement>("[data-header-logo]");
    const target = headerLogo?.getBoundingClientRect();
    const navItems = document.querySelectorAll("[data-nav-item], [data-menu-button]");

    gsap.set(l, { left, top, width: w, height: h, x: 0, y: 0, scale: 1, transformOrigin: "0 0" });

    const tl = gsap.timeline({ onComplete: finish });
    tl.to(skip.current, { autoAlpha: 0, duration: 0.2 }, 0)
      // 2. invisible swap: SVG logo fades in over the video's logo, then the video is hidden
      .to(l, { autoAlpha: 1, duration: early ? 0.4 : 0.15, ease: "none" }, 0)
      .to(v, { autoAlpha: 0, duration: early ? 0.4 : 0.01 }, early ? 0 : ">")
      .to({}, { duration: 0.5 }) // hold the centred logo
      // the page starts revealing (Hero runs its entry animation)
      .add(() => window.dispatchEvent(new Event("rioo:preloader-done")))
      .to(overlay, { backgroundColor: "rgba(0,0,0,0)", duration: 1.3, ease: "power2.inOut" }, "<");

    // 3. logo flies to the header (scales from its top-left corner)
    if (target) {
      tl.to(l, { x: target.left - left, y: target.top - top, scale: target.width / w, duration: 1.3, ease: "power3.inOut" }, "<")
        .set(headerLogo, { autoAlpha: 1 })
        .set(l, { autoAlpha: 0 });
    }
    // 4. nav items fade in and drop into place, left -> right
    tl.fromTo(navItems, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "expo.out" });
  }

  useLayoutEffect(() => {
    const html = document.documentElement;
    let seen = false;
    try {
      // add ?intro to the URL to replay it (handy while testing)
      seen = sessionStorage.getItem(SEEN_KEY) === "1" && !new URLSearchParams(location.search).has("intro");
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (seen || reduce) {
      html.dataset.intro = "done";
      setActive(false);
      return;
    }

    html.dataset.intro = "playing";
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    lockScroll();

    const v = video.current!;
    v.muted = true; // required for autoplay on iOS
    v.src = window.innerWidth < 768 ? "/videos/rioo-intro-480.mp4" : "/videos/rioo-intro-720.mp4";
    v.play().catch(() => handoff(true)); // autoplay blocked (e.g. low-power mode) -> go straight to the logo

    // If the video hasn't started after 4s (slow network), don't keep people waiting
    const fallback = window.setTimeout(() => {
      if (v.paused || v.readyState < 2) handoff(true);
    }, 4000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handoff(true);
    };
    window.addEventListener("keydown", onKey);
    gsap.fromTo(skip.current, { autoAlpha: 0 }, { autoAlpha: 1, delay: 1.5, duration: 0.6 });

    return () => {
      window.clearTimeout(fallback);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!active) return null;

  return (
    <div ref={root} data-preloader className="fixed inset-0 z-[100] bg-black" aria-label="Intro animation">
      <video
        ref={video}
        className="absolute inset-0 h-full w-full object-contain"
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        aria-hidden="true"
        onEnded={() => handoff(false)}
        onError={() => handoff(true)}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- needs to be a plain element GSAP can move freely */}
      <img ref={logo} src="/images/rioo-logo.svg" alt="" aria-hidden="true" className="invisible fixed left-0 top-0 opacity-0" />
      <button
        ref={skip}
        type="button"
        onClick={() => handoff(true)}
        className="invisible absolute bottom-6 right-6 text-[13px] tracking-wide text-white/60 opacity-0 transition-colors hover:text-white"
      >
        Skip intro
      </button>
    </div>
  );
}
