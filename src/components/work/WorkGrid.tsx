"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, Flip } from "@/lib/gsap";
import { scrollToY } from "@/lib/lenis";
import { CATEGORIES, categoryLabel, industryLabel } from "@/lib/categories";
import type { Project } from "@/lib/types";
import { FLIP_KEY } from "@/lib/flip";

/*
  WORK PAGE GRID (Figma "WORK SECTION" + notes)
  - "Sort By" bar at the top of the left column; a three-column masonry grid of rounded cards below it
    (two columns on tablet, one on phones).
  - Load: the bar fades and rises in; cards come in column by column, top to bottom (fade, rise, settle
    from slightly smaller). Cards below the fold wait until they scroll into view. Once only.
  - Sort By dropdown: arrow turns down, the panel unfolds from the top (clip-path), options rise in one
    after another; Esc / outside click / choosing closes it in reverse. The bar then reads
    "Sort By: <choice>". The panel floats over the grid.
  - Filtering: non-matching cards fade out and shrink slightly, the remaining cards slide to their new
    places with FLIP (slow - fast - soft landing), new matches fade in and rise one after another. The
    page scrolls back to the grid if it's out of view. The choice is kept in the URL (?category=...).
  - Middle column moves slightly slower than the outer two (parallax, desktop only).
  - Hover (desktop): the image slowly pushes in (our stand-in for a video preview: there are no
    preview videos in the assets), a dark gradient rises with the project name and client, and the
    other cards dim slightly.
*/

type Filter = { category: string; industry: string | null };

// Figma's cards have a few different heights, so each column gets its own rhythm.
// Height / width ratios measured from the Work frame, assigned in a repeating pattern.
const RATIOS = [1.45, 0.68, 1.0, 0.68, 1.68, 0.92, 0.68, 1.3];
const ratioOf = (p: Project) => RATIOS[p.sort_order % RATIOS.length];

// Shortest-column-first masonry: each card goes into the column that is currently the shortest.
function toColumns(list: Project[], count: number) {
  const cols: Project[][] = Array.from({ length: count }, () => []);
  const heights = new Array(count).fill(0);
  for (const p of list) {
    const i = heights.indexOf(Math.min(...heights));
    cols[i].push(p);
    heights[i] += ratioOf(p) + 0.06; // + gap
  }
  return cols;
}

const matches = (p: Project, f: Filter) =>
  (f.category === "all" || p.category === f.category) && (!f.industry || p.industry === f.industry);

export default function WorkGrid({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>({ category: "all", industry: null });
  const [open, setOpen] = useState(false);
  const flipState = useRef<Flip.FlipState | null>(null);
  const revealed = useRef(new Set<string>());
  const busy = useRef(false);
  const router = useRouter();

  // open a case study: remember where the card was (the case page FLIPs its main media from there),
  // quickly fade the rest of the grid out, then navigate
  const openCase = (e: React.MouseEvent<HTMLAnchorElement>, p: Project) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const card = e.currentTarget.closest<HTMLElement>("[data-card]")!;
    const r = card.getBoundingClientRect();
    try {
      sessionStorage.setItem(FLIP_KEY, JSON.stringify({ slug: p.slug, rect: { x: r.left, y: r.top, w: r.width, h: r.height } }));
    } catch {}
    const href = `/work/${p.category}/${p.slug}`;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return router.push(href);
    const others = gsap.utils.toArray<HTMLElement>("[data-card], [data-sortbar]", root.current).filter((c) => c !== card);
    gsap.killTweensOf(others); // stop any reveal still running, or it would fade them back in
    gsap.to(others, { autoAlpha: 0, duration: 0.3, ease: "power1.out" });
    gsap.to(card, { autoAlpha: 0, duration: 0.25, delay: 0.1, onComplete: () => router.push(href) });
  };

  const visible = useMemo(() => projects.filter((p) => matches(p, filter)), [projects, filter]);
  const columns = useMemo(() => toColumns(visible, 3), [visible]);

  // read ?category= / ?industry= once on load (kept client-side so the page itself stays static)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const category = params.get("category");
    const industry = params.get("industry");
    const valid = CATEGORIES.some((c) => c.value === category);
    if (valid || industry) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL only exists in the browser
      setFilter({ category: valid ? category! : "all", industry });
    }
  }, []);

  // ---------- reveal + FLIP: runs after every filter change ----------
  useGSAP(
    () => {
      const el = root.current!;
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", el);
      const state = flipState.current;
      flipState.current = null;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!state || reduce) busy.current = false;
      const mark = (els: Element[]) => els.forEach((c) => revealed.current.add((c as HTMLElement).dataset.slug!));

      if (reduce) {
        gsap.set(cards, { autoAlpha: 1 });
        mark(cards);
        return;
      }

      // cards already seen stay visible (React re-creates a card when it moves to another column)
      const unseen: HTMLElement[] = [];
      cards.forEach((c) => (revealed.current.has(c.dataset.slug!) ? gsap.set(c, { autoAlpha: 1 }) : unseen.push(c)));

      let entering: HTMLElement[] = [];
      if (state) {
        const before = new Set(state.elementStates.map((s) => s.id));
        entering = unseen.filter((c) => !before.has(c.dataset.flipId!));
        Flip.from(state, {
          targets: cards,
          duration: 0.9,
          ease: "power2.inOut", // starts slow, speeds up through the middle, lands softly
          onComplete: () => {
            busy.current = false;
            ScrollTrigger.refresh();
          },
        });
        gsap.fromTo(
          entering.filter((c) => c.getBoundingClientRect().top < window.innerHeight),
          { autoAlpha: 0, y: 40 },
          { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.06, delay: 0.45 },
        );
        // entering cards below the fold reveal on scroll like the rest
        entering = entering.filter((c) => c.getBoundingClientRect().top < window.innerHeight);
        mark(entering);
      }

      // first load / anything not yet seen: column by column (DOM order), as it scrolls into view
      const watch = unseen.filter((c) => !entering.includes(c));
      ScrollTrigger.batch(watch, {
        once: true,
        start: "top 94%",
        interval: 0.08,
        onEnter: (batch) => {
          mark(batch);
          gsap.fromTo(
            batch,
            { autoAlpha: 0, y: 48, scale: 0.96 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 1.1, ease: "expo.out", stagger: 0.09, delay: state ? 0 : 0.25 },
          );
        },
      });
    },
    { scope: root, dependencies: [filter], revertOnUpdate: true },
  );

  // ---------- one-time: sort bar entry + middle-column parallax ----------
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo("[data-sortbar]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: "expo.out", delay: 0.1 });
      });
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px)", () => {
        gsap.fromTo(
          "[data-col='1']",
          { y: 0 },
          {
            y: () => window.innerHeight * 0.12, // drifts down a little = moves slower than its neighbours
            ease: "none",
            scrollTrigger: { trigger: "[data-grid]", start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
          },
        );
      });
      mm.add("(prefers-reduced-motion: reduce)", () => gsap.set("[data-sortbar]", { autoAlpha: 1 }));
    },
    { scope: root },
  );

  // ---------- dropdown open / close (event handlers, so plain functions) ----------
  const menuTl = useRef<gsap.core.Timeline | null>(null);

  const openMenu = () => {
    setOpen(true);
    menuTl.current?.kill();
    menuTl.current = gsap
      .timeline()
      .set("[data-sort-panel]", { visibility: "visible" })
      .fromTo("[data-sort-panel]", { clipPath: "inset(0 0 100% 0 round 8px)" }, { clipPath: "inset(0 0 0% 0 round 8px)", duration: 0.55, ease: "expo.out" })
      .fromTo("[data-sort-option]", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "expo.out", stagger: 0.035 }, 0.08);
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[data-sort-option][aria-pressed='true']")?.focus());
  };
  const closeMenu = (refocus = false) => {
    setOpen(false);
    if (!menuTl.current) return;
    menuTl.current.timeScale(1.8).reverse();
    menuTl.current.eventCallback("onReverseComplete", () => gsap.set("[data-sort-panel]", { visibility: "hidden" }));
    if (refocus) root.current?.querySelector<HTMLElement>("[data-sortbar] button")?.focus();
  };

  // Esc + click outside
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMenu(true);
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-sort]")) closeMenu();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]); // closeMenu only touches refs/state, so it needs no re-subscribe

  // ---------- filtering ----------
  const applyFilter = (next: Filter) => {
    if (busy.current || (next.category === filter.category && next.industry === filter.industry)) return;
    busy.current = true;

    // keep the choice in the URL so it can be shared (and so the industries panel can link here)
    const url = new URL(window.location.href);
    url.searchParams.delete("category");
    url.searchParams.delete("industry");
    if (next.category !== "all") url.searchParams.set("category", next.category);
    if (next.industry) url.searchParams.set("industry", next.industry);
    window.history.replaceState(null, "", url);

    // scroll back to the grid if it's out of view
    const grid = root.current!.querySelector<HTMLElement>("[data-grid]")!;
    if (grid.getBoundingClientRect().top < 0) scrollToY(window.scrollY + grid.getBoundingClientRect().top - 140, { duration: 1 });

    const cards = gsap.utils.toArray<HTMLElement>("[data-card]", root.current);
    const leaving = cards.filter((c) => !matches(projects.find((p) => p.slug === c.dataset.slug)!, next));
    const staying = cards.filter((c) => !leaving.includes(c));

    const commit = () => {
      flipState.current = Flip.getState(staying);
      setFilter(next);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !leaving.length) {
      commit();
      return;
    }
    gsap.to(leaving, { autoAlpha: 0, scale: 0.94, duration: 0.35, ease: "power2.in", stagger: 0.01, onComplete: commit });
  };

  const choose = (category: string) => {
    closeMenu(true);
    applyFilter({ category, industry: filter.industry });
  };

  const options = [{ value: "all", label: "All" }, ...CATEGORIES];
  const barLabel = filter.category === "all" ? "Sort By" : `Sort By: ${categoryLabel(filter.category)}`;

  return (
    <div ref={root} className="work">
      {/* ---------- Sort By ---------- */}
      <div className="work-toolbar">
        <div data-sort className="relative">
          <div data-sortbar className="work-sortbar">
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={open}
              aria-controls="sort-panel"
              onClick={() => (open ? closeMenu() : openMenu())}
            >
              <span>{barLabel}</span>
              <svg data-open={open ? "" : undefined} className="work-sort-arrow" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </button>
          </div>

          <div id="sort-panel" data-sort-panel className="work-sort-panel" role="group" aria-label="Filter by category">
            <ul>
              {options.map((o) => (
                <li key={o.value}>
                  <button
                    type="button"
                    data-sort-option
                    aria-pressed={filter.category === o.value}
                    tabIndex={open ? 0 : -1}
                    onClick={() => choose(o.value)}
                  >
                    {o.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {filter.industry && (
          <button type="button" className="work-chip" onClick={() => applyFilter({ category: filter.category, industry: null })}>
            Industry: {industryLabel(filter.industry)} <span aria-hidden="true">×</span>
            <span className="sr-only">(clear)</span>
          </button>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {visible.length} projects shown
      </p>

      {/* ---------- Grid ---------- */}
      <div data-grid className="work-grid">
        {columns.map((col, ci) => (
          <div key={ci} data-col={ci} className="work-col">
            {col.map((p, ri) => (
              <article
                key={p.slug}
                data-card
                data-slug={p.slug}
                data-flip-id={p.slug}
                className="work-card"
                style={{ "--r": ratioOf(p) } as React.CSSProperties}
              >
                <Link href={`/work/${p.category}/${p.slug}`} className="work-card-link" onClick={(e) => openCase(e, p)} prefetch={false}>
                  <span className="sr-only">
                    {p.client}: {p.title}
                  </span>
                </Link>
                <Image
                  src={p.image}
                  alt={`${p.client}: ${p.title}`}
                  fill
                  sizes="(max-width: 767px) 92vw, (max-width: 1023px) 48vw, 31vw"
                  loading={ri === 0 ? "eager" : "lazy"}
                  fetchPriority={ri === 0 && ci === 0 ? "high" : undefined}
                  className="work-card-img"
                />
                <div className="work-card-info">
                  <h2>{p.title}</h2>
                  <p>
                    {p.client} · {categoryLabel(p.category)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ))}
      </div>
      {visible.length === 0 && <p className="work-empty">No projects here yet.</p>}
      <div data-grid-end aria-hidden="true" />
    </div>
  );
}
