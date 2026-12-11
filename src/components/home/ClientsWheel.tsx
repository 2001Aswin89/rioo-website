"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { scrollToY } from "@/lib/lenis";
import type { Client } from "@/lib/types";

/*
  CLIENTS (Figma frame "CLIENTS" + notes)
  Layout: "Clients" label on the left; the client names sit like spokes on a big curve that bulges to the
  right. The selected name sits at the apex (vertical centre), straight and fully bright; names get dimmer
  and more angled the further they are from it, and fade out at the top and bottom. The selected client's
  logo sits in the centre, and one short paragraph about it on the right.

  How it works:
  - The section is taller than the screen and its content is sticky, so scrolling through it turns the
    wheel (one client per STEP of scroll). This keeps the page scroll as the single source of truth:
    mouse wheel, trackpad, touch, drag and keyboard all just move the page.
  - Each name is placed with rotate(angle) translateX(radius) from a circle centre left of the screen,
    so its left edge sits on the curve and the text points outward along the radius.
  - Snap: when scrolling stops inside the wheel, the page eases to the nearest client.
  - Drag (mouse/pen): dragging up/down over the wheel scrolls the page; a flick carries on with momentum
    and settles on the nearest client. On touch screens a normal swipe already scrolls the page.
  - Tap a name: the page scrolls until that name reaches the apex.
  - When a new name lands at the apex, the old logo + paragraph fade out and the new ones fade in.
*/

const STEP_DEG = 10; // angle between two names on the curve
const STEP_SCROLL = 0.14; // scroll distance per client, in screen heights

export default function ClientsWheel({ clients }: { clients: Client[] }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const n = clients.length;

  useGSAP(
    () => {
      const section = root.current!;
      const items = Array.from(section.querySelectorAll<HTMLElement>("[data-wheel-item]"));
      const wheel = section.querySelector<HTMLElement>("[data-wheel]")!;
      let pos = 0; // current wheel position, in clients (0 = first client at the apex)
      let current = -1;
      // "appear" (Figma: Wheel Carousel setting): when the section comes into view the names swing up
      // along the curve into place and fade in. 0 = not yet, 1 = in place.
      const appear = { k: 0 };

      const render = () => {
        const swing = (1 - appear.k) * 3; // names start 3 places further down the curve
        items.forEach((el, i) => {
          const d = i - pos + swing; // distance from the apex, in clients
          const ad = Math.abs(d);
          if (ad > 7.5) {
            el.style.visibility = "hidden";
            return;
          }
          el.style.visibility = "visible";
          el.style.transform = `rotate(${(d * STEP_DEG).toFixed(3)}deg) translate(var(--wheel-r), -50%)`;
          el.style.opacity = String((Math.max(0, 1 - ad * 0.14) * appear.k).toFixed(3));
        });
        const idx = Math.round(pos);
        if (idx !== current) {
          current = idx;
          items.forEach((el, i) => el.toggleAttribute("data-active", i === idx));
          setActive(idx);
        }
      };

      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          pos = self.progress * (n - 1);
          render();
        },
      });
      render();

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        appear.k = 1;
        render();
      } else {
        ScrollTrigger.create({
          trigger: section,
          start: "top 70%",
          once: true,
          onEnter: () => gsap.to(appear, { k: 1, duration: 1.4, ease: "expo.out", onUpdate: render }),
        });
      }

      const scrollFor = (i: number) => st.start + (i / (n - 1)) * (st.end - st.start);
      const nearest = (y: number) => gsap.utils.clamp(0, n - 1, Math.round(((y - st.start) / (st.end - st.start)) * (n - 1)));

      // snap to the nearest client once scrolling stops inside the wheel
      let dragging = false;
      let suppressClick = false; // the click that ends a drag shouldn't count as "tap a name"
      const onScrollEnd = () => {
        if (dragging) return;
        const y = window.scrollY;
        if (y <= st.start + 2 || y >= st.end - 2) return; // outside (or at the ends of) the wheel
        const target = scrollFor(nearest(y));
        if (Math.abs(target - y) > 2) scrollToY(target, { duration: 0.6 });
      };
      ScrollTrigger.addEventListener("scrollEnd", onScrollEnd);

      // tap / keyboard on a name: bring it to the apex
      const onClick = (e: Event) => {
        if (suppressClick) {
          suppressClick = false;
          return;
        }
        const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-wheel-item]");
        if (!btn) return;
        scrollToY(scrollFor(Number(btn.dataset.index)), { duration: 1.2 });
      };
      wheel.addEventListener("click", onClick);

      // drag with momentum (mouse / pen only; on touch a normal swipe already scrolls the page).
      // Written with plain pointer events rather than Draggable: Draggable measures the pointer in page
      // coordinates, which shift while we scroll the page under it, so it fed back into itself.
      const measurePx = () => {
        const r = parseFloat(getComputedStyle(section).getPropertyValue("--wheel-r")) * (window.innerWidth / 100);
        return Math.max(40, r * Math.sin((STEP_DEG * Math.PI) / 180)); // on-screen gap between two names
      };
      let startY = 0;
      let startScroll = 0;
      let k = 1; // page scroll per dragged pixel
      let pressed = false;
      let samples: { y: number; t: number }[] = [];

      const onDown = (e: PointerEvent) => {
        if (e.button !== 0 || e.pointerType === "touch") return;
        pressed = true;
        startY = e.clientY;
        startScroll = window.scrollY;
        k = (STEP_SCROLL * window.innerHeight) / measurePx();
        samples = [{ y: e.clientY, t: e.timeStamp }];
        suppressClick = false;
      };
      const onMove = (e: PointerEvent) => {
        if (!pressed) return;
        const dy = e.clientY - startY;
        if (!dragging && Math.abs(dy) < 6) return;
        if (!dragging) {
          dragging = true;
          suppressClick = true;
          section.dataset.dragging = "";
          wheel.setPointerCapture(e.pointerId);
        }
        samples.push({ y: e.clientY, t: e.timeStamp });
        if (samples.length > 6) samples.shift();
        scrollToY(gsap.utils.clamp(st.start, st.end, startScroll - dy * k), { immediate: true });
      };
      const onUp = (e: PointerEvent) => {
        if (!pressed) return;
        pressed = false;
        if (!dragging) return;
        delete section.dataset.dragging;
        if (wheel.hasPointerCapture(e.pointerId)) wheel.releasePointerCapture(e.pointerId);
        // momentum: carry on in the flick direction, then settle on a client (at most 3 names further)
        const first = samples[0];
        const last = samples[samples.length - 1];
        const v = last.t > first.t ? (last.y - first.y) / (last.t - first.t) : 0; // px per ms
        const here = nearest(window.scrollY);
        const projected = window.scrollY - v * 220 * k;
        const idx = gsap.utils.clamp(here - 3, here + 3, nearest(projected));
        scrollToY(scrollFor(idx), { duration: 0.9 });
        // keep "dragging" until the settle has started, so the scrollEnd snap doesn't fight it
        gsap.delayedCall(0.95, () => (dragging = false));
      };
      wheel.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);

      return () => {
        ScrollTrigger.removeEventListener("scrollEnd", onScrollEnd);
        wheel.removeEventListener("click", onClick);
        wheel.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
      };
    },
    { scope: root, dependencies: [n] },
  );

  return (
    <section
      ref={root}
      aria-label="Clients"
      className="clients relative"
      style={{ height: `calc(100svh + ${(n - 1) * STEP_SCROLL * 100}svh)` }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* film grain, like the Figma noise texture */}
        <div aria-hidden="true" className="noise pointer-events-none absolute inset-0" />
        <h2 className="clients-label">Clients</h2>

        {/* the wheel of names */}
        <div data-wheel className="clients-wheel" aria-label="Client list">
          {clients.map((c, i) => (
            <button
              key={c.slug}
              type="button"
              data-wheel-item
              data-index={i}
              className="clients-name"
              aria-current={i === active ? "true" : undefined}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* selected client: logo (centre) + paragraph (right). All are rendered; CSS crossfades them. */}
        <div className="clients-logo" aria-hidden="true">
          {clients.map((c, i) => (
            <Image
              key={c.slug}
              src={c.logo}
              alt=""
              width={c.logo_width}
              height={c.logo_height}
              data-on={i === active ? "" : undefined}
              sizes="(max-width: 767px) 40vw, 12vw"
            />
          ))}
        </div>
        <div className="clients-copy" aria-live="polite">
          {clients.map((c, i) => (
            <p key={c.slug} data-on={i === active ? "" : undefined} aria-hidden={i !== active}>
              {c.url ? (
                <a href={c.url} target="_blank" rel="noopener noreferrer" tabIndex={i === active ? 0 : -1}>
                  {c.name}
                </a>
              ) : (
                <span className="underline underline-offset-[0.15em]">{c.name}</span>
              )}{" "}
              {c.description}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
