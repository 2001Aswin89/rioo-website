"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/*
  Left column of the case-study pages (sticky).
  - Title "For <category>", then a stack of project cards: square thumbnail, brand name, two-line
    description. Two thinner cards peek out under the last one like a deck (CSS).
  - The selected card gets a thin white border and a slightly lighter background.
  - Clicking another card changes the right column without a page reload: the old content fades out and
    moves up slightly, then the new page (same layout, so this column stays put) animates in.
  - First load: the column slides in from the left, its cards come in top to bottom.
  - If the list is taller than the screen it scrolls on its own (data-lenis-prevent lets the wheel
    scroll it instead of the page).
*/
type Item = { slug: string; client: string; title: string; description: string; image: string };

export default function CaseSidebar({ category, title, items }: { category: string; title: string; items: Item[] }) {
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const active = pathname.split("/")[3];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .fromTo(root.current, { x: -40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 1 })
          .fromTo("[data-side-card]", { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.05 }, 0.15);
      });
    },
    { scope: root },
  );

  const go = (e: React.MouseEvent, href: string, slug: string) => {
    if (slug === active || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const content = document.querySelector("[data-case-content]");
    if (!content || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(href);
      return;
    }
    gsap.to(content, { autoAlpha: 0, y: -20, duration: 0.3, ease: "power2.in", onComplete: () => router.push(href) });
  };

  return (
    <aside ref={root} className="case-side" aria-label={`${title}: projects`} data-lenis-prevent>
      <h2 className="case-side-title">{title}</h2>
      <ul className="case-side-list">
        <li data-side-card>
          <Link href={`/work?category=${category}`} className="case-side-card case-side-all">
            <span className="case-side-thumb case-side-thumb-all" aria-hidden="true">
              ↗
            </span>
            <span>
              <span className="case-side-name">View All</span>
              <span className="case-side-desc">Every project in this category on the Work page</span>
            </span>
          </Link>
        </li>
        {items.map((it) => {
          const href = `/work/${category}/${it.slug}`;
          const on = it.slug === active;
          return (
            <li key={it.slug} data-side-card>
              <Link
                href={href}
                className="case-side-card"
                aria-current={on ? "page" : undefined}
                data-on={on ? "" : undefined}
                onClick={(e) => go(e, href, it.slug)}
              >
                <span className="case-side-thumb">
                  <Image src={it.image} alt="" fill sizes="64px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="case-side-name">{it.client}</span>
                  <span className="case-side-desc">
                    {it.title}. {it.description}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="case-side-deck" aria-hidden="true">
        <span />
        <span />
      </div>
    </aside>
  );
}
