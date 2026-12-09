"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/*
  FOOTER BAR (inner pages, Figma Work/Services frames)
  A thin line across the bottom of the screen with Ask a Question, Share a Brief, the page links,
  Social ^ and Legal ^ in muted grey. Links turn white on hover; Social and Legal open small menus upward.
  On the Work page it fades in once you reach the end of the grid (`revealAt` = a CSS selector);
  without `revealAt` it is shown from the start.
*/
const LINKS = [
  { label: "Ask a Question", href: "/contact?topic=question" },
  { label: "Share a Brief", href: "/contact?topic=brief" },
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Careers", href: "/careers" },
];
const MENUS = {
  Social: [
    { label: "Instagram", href: "https://www.instagram.com/rioo.inc/" }, // handle from RIOO's company profile
    { label: "rioo.co.in", href: "https://www.rioo.co.in" },
  ],
  Legal: [
    { label: "Privacy", href: "/legal#privacy" },
    { label: "Terms", href: "/legal#terms" },
  ],
} as const;

export default function FooterBar({ revealAt }: { revealAt?: string }) {
  const [shown, setShown] = useState(!revealAt);
  const [menu, setMenu] = useState<keyof typeof MENUS | null>(null);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!revealAt) return;
    const target = document.querySelector(revealAt);
    if (!target) return;
    const io = new IntersectionObserver(([e]) => setShown(e.isIntersecting || e.boundingClientRect.top < 0), {
      rootMargin: "0px 0px 10% 0px",
    });
    io.observe(target);
    return () => io.disconnect();
  }, [revealAt]);

  // close the little menus on Esc / outside click
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    const onDown = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && setMenu(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [menu]);

  return (
    <footer ref={bar} className="footer-bar" data-shown={shown ? "" : undefined} aria-hidden={!shown}>
      <ul>
        {LINKS.map((l) => (
          <li key={l.label}>
            <Link prefetch={false} href={l.href} tabIndex={shown ? undefined : -1}>
              {l.label}
            </Link>
          </li>
        ))}
        {(Object.keys(MENUS) as (keyof typeof MENUS)[]).map((name) => (
          <li
            key={name}
            className="relative"
            onMouseEnter={() => setMenu(name)}
            onMouseLeave={() => setMenu((m) => (m === name ? null : m))}
          >
            <button
              type="button"
              aria-expanded={menu === name}
              tabIndex={shown ? undefined : -1}
              onClick={() => setMenu((m) => (m === name ? null : name))}
            >
              {name} ^
            </button>
            <div className="dropup" data-open={menu === name ? "" : undefined}>
              {MENUS[name].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  tabIndex={menu === name ? 0 : -1}
                  {...(item.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </footer>
  );
}
