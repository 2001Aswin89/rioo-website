"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export const NAV_LINKS = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Careers", href: "/careers" },
];

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // close the mobile menu whenever the route changes
  // (React's "adjust state during render" pattern: cheaper than an effect, no extra paint)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  // inner pages: the header hides on scroll down and slides back on scroll up
  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-header]");
    if (!header) return;
    header.removeAttribute("data-hidden");
    if (pathname === "/") return; // Home keeps the header in place (its scenes are pinned)
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 6) return;
      const hide = y > lastY && y > 120 && document.documentElement.dataset.menu !== "open";
      header.toggleAttribute("data-hidden", hide);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // tell the rest of the page the menu is open (CSS hides the pill; Lenis stops scrolling behind it)
  useEffect(() => {
    document.documentElement.dataset.menu = menuOpen ? "open" : "closed";
  }, [menuOpen]);

  return (
    <header
      data-header
      className="fixed inset-x-0 top-[18px] z-50 flex h-[clamp(56px,4.17vw,80px)] items-center bg-black/10 px-[clamp(16px,2.66vw,56px)] backdrop-blur-[22px]"
    >
      {/* Logo (top left). data-header-logo is the landing spot for the preloader logo. */}
      <Link href="/" aria-label="RIOO home" data-header-logo className="relative block aspect-[368/135.5] w-[clamp(64px,4.4vw,84px)]">
        <Image src="/images/rioo-logo.svg" alt="RIOO" fill priority unoptimized className="object-contain" />
      </Link>

      {/* Desktop nav: centered */}
      <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 md:block" data-header-nav>
        <ul className="nav-list flex gap-[clamp(28px,3.7vw,72px)] text-nav">
          {NAV_LINKS.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <li key={link.href} data-nav-item>
                <Link prefetch={false}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`nav-link ${active ? "font-medium" : "font-light"}`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Mobile menu button */}
      <button
        type="button"
        data-menu-button
        className="ml-auto text-nav md:hidden"
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? "Close" : "Menu"}
      </button>

      {/* Mobile full-screen menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 top-[calc(100%+0px)] -z-10 h-svh bg-black transition-opacity duration-500 md:hidden ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <ul className="flex flex-col gap-6 px-6 pt-24 text-[clamp(32px,9vw,48px)] font-light tracking-[-0.04em]">
          {NAV_LINKS.map((link, i) => (
            <li
              key={link.href}
              className="transition-all duration-500"
              style={{
                transitionDelay: menuOpen ? `${80 + i * 60}ms` : "0ms",
                opacity: menuOpen ? 1 : 0,
                transform: menuOpen ? "translateY(0)" : "translateY(16px)",
              }}
            >
              <Link prefetch={false} href={link.href}>{link.label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
